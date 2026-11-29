import mongoose from 'mongoose';
import CorrectionRequest from '../models/CorrectionRequest.js';
import Application from '../models/Application.js';
import Drive from '../models/Drive.js';
import StudentProfile from '../models/StudentProfile.js';
import Offer from '../models/Offer.js';
import User from '../models/User.js';
import Notification from '../models/Notification.js';
import AuditLog from '../models/AuditLog.js';
import { ConflictError, ForbiddenError, NotFoundError } from '../errors.js';

export async function submitCorrectionRequest(req, res, next) {
  let session = null;
  try {
    session = await mongoose.startSession();
    session.startTransaction();
  } catch {
    session = null;
  }

  const sessionOpt = session ? { session } : {};

  try {
    const { applicationId, reason } = req.body;

    const application = await Application.findById(applicationId);
    if (!application) {
      throw new NotFoundError('Application not found');
    }

    if (!application.isLocked) {
      throw new ConflictError('Correction requests can only be submitted for locked applications');
    }

    const drive = await Drive.findById(application.driveId);
    if (!drive) {
      throw new NotFoundError('Placement drive not found');
    }

    // Role-based authorization: applicant student, drive recruiter, or any coordinator
    const isApplicant = req.user.role === 'student' && application.studentId.toString() === req.user.id;
    const isDriveRecruiter = req.user.role === 'recruiter' && drive.recruiterId.toString() === req.user.id;
    const isCoordinator = req.user.role === 'coordinator';

    if (!isApplicant && !isDriveRecruiter && !isCoordinator) {
      throw new ForbiddenError('You do not have permission to request a correction for this application');
    }

    // Guard against duplicate active (Pending or Unlocked) requests on the same application
    const existingActive = await CorrectionRequest.findOne({
      applicationId,
      status: { $in: ['Pending', 'Unlocked'] },
    });

    if (existingActive) {
      throw new ConflictError('An active correction request is already open for this application');
    }

    const [correction] = await CorrectionRequest.create(
      [
        {
          applicationId,
          driveId: drive._id,
          requestedBy: req.user.id,
          requesterRole: req.user.role,
          reason,
          status: 'Pending',
        },
      ],
      sessionOpt
    );

    await AuditLog.create(
      [
        {
          actorId: req.user.id,
          actorRole: req.user.role,
          action: 'CORRECTION_REQUESTED',
          entityType: 'CorrectionRequest',
          entityId: correction._id,
          metadata: { applicationId, driveId: drive._id, reason },
        },
      ],
      sessionOpt
    );

    if (session) {
      await session.commitTransaction();
    }

    res.status(201).json({
      success: true,
      message: 'Correction request submitted for administrative review',
      data: correction,
    });
  } catch (err) {
    if (session) {
      await session.abortTransaction();
    }
    next(err);
  } finally {
    if (session) {
      session.endSession();
    }
  }
}

export async function listCorrectionRequests(req, res, next) {
  try {
    const list = await CorrectionRequest.find()
      .populate({ path: 'applicationId', populate: { path: 'studentId', select: 'name email' } })
      .populate('driveId', 'companyName roleTitle')
      .populate('requestedBy', 'name email role')
      .populate('reviewedBy', 'name email')
      .sort({ createdAt: -1 });

    res.status(200).json({ success: true, count: list.length, data: list });
  } catch (err) {
    next(err);
  }
}

export async function reviewCorrectionRequest(req, res, next) {
  let session = null;
  try {
    session = await mongoose.startSession();
    session.startTransaction();
  } catch {
    session = null;
  }

  const sessionOpt = session ? { session } : {};

  try {
    const { correctionId } = req.params;
    const { decision } = req.body; // Strictly 'Unlocked' | 'Rejected'

    // Conditional update: only Pending requests can be reviewed
    const query = { _id: correctionId, status: 'Pending' };
    const update = {
      status: decision,
      reviewedBy: req.user.id,
      reviewedAt: new Date(),
    };

    const correction = await CorrectionRequest.findOneAndUpdate(query, update, {
      new: true,
      ...sessionOpt,
    });

    if (!correction) {
      const existing = await CorrectionRequest.findById(correctionId);
      if (!existing) {
        throw new NotFoundError('Correction request not found');
      }
      throw new ConflictError(`Correction request has already been ${existing.status.toLowerCase()}`);
    }

    // If Unlocked, unlock ONLY this specific single application
    if (decision === 'Unlocked') {
      await Application.findByIdAndUpdate(
        correction.applicationId,
        { isLocked: false },
        sessionOpt
      );
    }

    // Notify owning recruiter & requester
    const drive = await Drive.findById(correction.driveId);
    if (drive) {
      await Notification.create(
        [
          {
            userId: drive.recruiterId,
            title: `Correction Request ${decision}`,
            message: `Admin has reviewed a correction request for ${drive.companyName}: ${decision}.`,
            relatedEntityType: 'CorrectionRequest',
            relatedEntityId: correction._id,
          },
        ],
        sessionOpt
      );
    }

    await Notification.create(
      [
        {
          userId: correction.requestedBy,
          title: `Correction Request ${decision}`,
          message: `Your correction request has been ${decision.toLowerCase()} by the administrator.`,
          relatedEntityType: 'CorrectionRequest',
          relatedEntityId: correction._id,
        },
      ],
      sessionOpt
    );

    await AuditLog.create(
      [
        {
          actorId: req.user.id,
          actorRole: req.user.role,
          action: `CORRECTION_${decision.toUpperCase()}`,
          entityType: 'CorrectionRequest',
          entityId: correction._id,
          metadata: { decision, applicationId: correction.applicationId },
        },
      ],
      sessionOpt
    );

    if (session) {
      await session.commitTransaction();
    }

    res.status(200).json({
      success: true,
      message: `Correction request ${decision.toLowerCase()} successfully`,
      data: correction,
    });
  } catch (err) {
    if (session) {
      await session.abortTransaction();
    }
    next(err);
  } finally {
    if (session) {
      session.endSession();
    }
  }
}

export async function correctOutcome(req, res, next) {
  let session = null;
  try {
    session = await mongoose.startSession();
    session.startTransaction();
  } catch {
    session = null;
  }

  const sessionOpt = session ? { session } : {};

  try {
    const { driveId, applicationId } = req.params;
    const { outcome } = req.body; // 'Selected' | 'Rejected'

    const drive = await Drive.findById(driveId);
    if (!drive) {
      throw new NotFoundError('Placement drive not found');
    }

    if (drive.recruiterId.toString() !== req.user.id) {
      throw new ForbiddenError('Only the owning recruiter can correct candidate outcomes for this drive');
    }

    // Step 1: Verify an Unlocked correction request exists
    const openCorrection = await CorrectionRequest.findOne({
      applicationId,
      status: 'Unlocked',
    }).session(session || undefined);

    if (!openCorrection) {
      throw new ConflictError('No approved unlock request exists for this candidate application');
    }

    // Step 2: Verify application is currently unlocked
    const application = await Application.findById(applicationId).session(session || undefined);
    if (!application) {
      throw new NotFoundError('Candidate application not found');
    }

    if (application.isLocked) {
      throw new ConflictError('Application is currently locked');
    }

    const previousStatus = application.status;

    // Step 3: Update status and immediately re-lock
    application.status = outcome;
    application.isLocked = true;
    await application.save(sessionOpt);

    // Step 4: Mark correction request as Resolved
    openCorrection.status = 'Resolved';
    openCorrection.resolvedAt = new Date();
    await openCorrection.save(sessionOpt);

    // Step 5: Offer & Placement Status Reconciliation
    if (previousStatus !== outcome) {
      if (outcome === 'Selected') {
        // Changed Rejected -> Selected: create Pending Offer
        await Offer.findOneAndUpdate(
          { applicationId: application._id },
          { driveId: drive._id, studentId: application.studentId, status: 'Pending', respondedAt: null },
          { upsert: true, new: true, ...sessionOpt }
        );
      } else if (outcome === 'Rejected') {
        // Changed Selected -> Rejected: revoke/decline offer
        const existingOffer = await Offer.findOne({ applicationId: application._id }).session(session || undefined);
        if (existingOffer) {
          existingOffer.status = 'Declined';
          existingOffer.respondedAt = new Date();
          await existingOffer.save(sessionOpt);

          // If student held this as an Accepted offer, check if another active accepted offer remains
          const studentProfile = await StudentProfile.findOne({ userId: application.studentId }).session(session || undefined);
          if (studentProfile && studentProfile.acceptedOfferId?.toString() === existingOffer._id.toString()) {
            const otherAccepted = await Offer.findOne({
              studentId: application.studentId,
              status: 'Accepted',
              _id: { $ne: existingOffer._id },
            }).session(session || undefined);

            if (!otherAccepted) {
              studentProfile.placementStatus = 'Unplaced';
              studentProfile.acceptedOfferId = null;
              await studentProfile.save(sessionOpt);

              await AuditLog.create(
                [
                  {
                    actorId: req.user.id,
                    actorRole: req.user.role,
                    action: 'PLACEMENT_STATUS_REVERTED_UNPLACED',
                    entityType: 'StudentProfile',
                    entityId: application.studentId,
                    metadata: { reason: 'Outcome corrected from Selected to Rejected' },
                  },
                ],
                sessionOpt
              );
            }
          }
        }
      }
    }

    // Step 6: Notify Student, Coordinator & Admin
    await Notification.create(
      [
        {
          userId: application.studentId,
          title: 'Application Outcome Corrected',
          message: `Your final outcome for ${drive.companyName} (${drive.roleTitle}) has been revised to: ${outcome}.`,
          relatedEntityType: 'Application',
          relatedEntityId: application._id,
        },
      ],
      sessionOpt
    );

    const coordinators = await User.find({ role: 'coordinator', isActive: true });
    for (const coord of coordinators) {
      await Notification.create(
        [
          {
            userId: coord._id,
            title: 'Outcome Corrected & Re-Locked',
            message: `Outcome for ${drive.companyName} candidate corrected to ${outcome} and re-locked.`,
            relatedEntityType: 'Application',
            relatedEntityId: application._id,
          },
        ],
        sessionOpt
      );
    }

    await AuditLog.create(
      [
        {
          actorId: req.user.id,
          actorRole: req.user.role,
          action: 'OUTCOME_CORRECTED_AND_RELOCKED',
          entityType: 'Application',
          entityId: application._id,
          metadata: { driveId, previousStatus, newOutcome: outcome, correctionId: openCorrection._id },
        },
      ],
      sessionOpt
    );

    if (session) {
      await session.commitTransaction();
    }

    res.status(200).json({
      success: true,
      message: `Outcome corrected to ${outcome} and application re-locked successfully`,
      data: {
        applicationId: application._id,
        status: application.status,
        isLocked: application.isLocked,
        correctionStatus: 'Resolved',
      },
    });
  } catch (err) {
    if (session) {
      await session.abortTransaction();
    }
    next(err);
  } finally {
    if (session) {
      session.endSession();
    }
  }
}
