import mongoose from 'mongoose';
import Drive from '../models/Drive.js';
import Application from '../models/Application.js';
import Offer from '../models/Offer.js';
import Notification from '../models/Notification.js';
import AuditLog from '../models/AuditLog.js';
import RecruiterProfile from '../models/RecruiterProfile.js';
import CorrectionRequest from '../models/CorrectionRequest.js';
import { ConflictError, ForbiddenError, NotFoundError } from '../errors.js';

export async function getMyRecruiterProfile(req, res, next) {
  try {
    const profile = await RecruiterProfile.findOne({ userId: req.user.id })
      .select('companyName designation approvalStatus');
    if (!profile) throw new NotFoundError('Recruiter profile not found');
    res.status(200).json({ success: true, data: profile });
  } catch (err) {
    next(err);
  }
}

export async function listMyUnlockedCorrections(req, res, next) {
  try {
    const drives = await Drive.find({ recruiterId: req.user.id }).select('_id');
    const requests = await CorrectionRequest.find({
      status: 'Unlocked',
      driveId: { $in: drives.map((drive) => drive._id) },
    })
      .populate('driveId', 'companyName roleTitle')
      .populate({
        path: 'applicationId',
        select: 'status isLocked studentId',
        populate: { path: 'studentId', select: 'name email' },
      })
      .sort({ updatedAt: -1 });
    res.status(200).json({ success: true, count: requests.length, data: requests });
  } catch (err) {
    next(err);
  }
}

export async function updateApplicationStatus(req, res, next) {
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
    const { status } = req.body;

    const drive = await Drive.findById(driveId);
    if (!drive) {
      throw new NotFoundError('Placement drive not found');
    }

    // Strictly enforce owning recruiter
    if (drive.recruiterId.toString() !== req.user.id) {
      throw new ForbiddenError('You can only update candidate statuses for your own placement drives');
    }

    // Hard-lock: cannot alter status once drive is Published
    if (drive.status === 'Published') {
      throw new ConflictError('Cannot modify candidate status once drive results have been published');
    }

    // Conditional update: application must not be locked
    const query = { _id: applicationId, driveId, isLocked: false };
    const update = { status };

    const application = await Application.findOneAndUpdate(query, update, {
      new: true,
      ...sessionOpt,
    }).populate('studentId', 'name email');

    if (!application) {
      const existingApp = await Application.findById(applicationId);
      if (!existingApp) {
        throw new NotFoundError('Application not found');
      }
      if (existingApp.isLocked) {
        throw new ConflictError('Cannot modify status of a locked application');
      }
      throw new NotFoundError('Application does not belong to this drive');
    }

    await AuditLog.create(
      [
        {
          actorId: req.user.id,
          actorRole: req.user.role,
          action: 'APPLICATION_STATUS_UPDATED',
          entityType: 'Application',
          entityId: application._id,
          metadata: { driveId, newStatus: status, studentUserId: application.studentId?._id },
        },
      ],
      sessionOpt
    );

    if (session) {
      await session.commitTransaction();
    }

    res.status(200).json({
      success: true,
      message: `Candidate status updated to ${status}`,
      data: application,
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

export async function publishResults(req, res, next) {
  let session = null;
  try {
    session = await mongoose.startSession();
    session.startTransaction();
  } catch {
    session = null;
  }

  const sessionOpt = session ? { session } : {};

  try {
    const { driveId } = req.params;

    // Step 0: Verify drive exists and ownership
    const drive = await Drive.findById(driveId);
    if (!drive) {
      throw new NotFoundError('Placement drive not found');
    }

    if (drive.recruiterId.toString() !== req.user.id) {
      throw new ForbiddenError('Only the owning recruiter can publish results for this drive');
    }

    // Step 1: Conditionally update Drive status to Published inside transaction
    // Concurrency guard: status must be in ['Open', 'Closed']
    const driveQuery = {
      _id: driveId,
      recruiterId: req.user.id,
      status: { $in: ['Open', 'Closed'] },
    };

    const publishedDrive = await Drive.findOneAndUpdate(
      driveQuery,
      { status: 'Published' },
      { new: true, ...sessionOpt }
    );

    if (!publishedDrive) {
      throw new ConflictError(
        `Drive cannot be published because its current status is '${drive.status}' (already published or not eligible)`
      );
    }

    // Step 2: Lock every Application and resolve decisions
    const applications = await Application.find({ driveId }).session(session || undefined);

    let selectedCount = 0;
    let rejectedCount = 0;

    for (const app of applications) {
      let finalStatus = app.status;
      if (['Applied', 'Shortlisted'].includes(app.status)) {
        finalStatus = 'Rejected';
      }

      if (finalStatus === 'Selected') {
        selectedCount++;
      } else {
        rejectedCount++;
      }

      app.status = finalStatus;
      app.isLocked = true;
      await app.save(sessionOpt);

      // Step 3: Create Offer document for Selected candidates
      if (finalStatus === 'Selected') {
        // Prevent duplicate offers if any
        const existingOffer = await Offer.findOne({ applicationId: app._id }).session(session || undefined);
        if (!existingOffer) {
          await Offer.create(
            [
              {
                driveId: drive._id,
                applicationId: app._id,
                studentId: app.studentId,
                status: 'Pending',
              },
            ],
            sessionOpt
          );
        }
      }

      // Step 4: Create Notification for each applicant
      await Notification.create(
        [
          {
            userId: app.studentId,
            title: `Placement Results: ${drive.companyName}`,
            message: `Official results for ${drive.companyName} (${drive.roleTitle}) have been published. Your outcome: ${finalStatus}.`,
            relatedEntityType: 'Drive',
            relatedEntityId: drive._id,
          },
        ],
        sessionOpt
      );
    }

    // Step 5: Write master AuditLog entry for publishing results
    await AuditLog.create(
      [
        {
          actorId: req.user.id,
          actorRole: req.user.role,
          action: 'PUBLISH_RESULTS',
          entityType: 'Drive',
          entityId: drive._id,
          metadata: {
            driveId,
            companyName: drive.companyName,
            roleTitle: drive.roleTitle,
            totalApplicants: applications.length,
            selectedCount,
            rejectedCount,
          },
        },
      ],
      sessionOpt
    );

    if (session) {
      await session.commitTransaction();
    }

    res.status(200).json({
      success: true,
      message: 'Drive results published successfully',
      data: {
        driveId,
        status: 'Published',
        totalApplicants: applications.length,
        selectedCount,
        rejectedCount,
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

export { correctOutcome } from './correctionController.js';

