import mongoose from 'mongoose';
import Offer from '../models/Offer.js';
import Drive from '../models/Drive.js';
import StudentProfile from '../models/StudentProfile.js';
import User from '../models/User.js';
import Notification from '../models/Notification.js';
import AuditLog from '../models/AuditLog.js';
import { ConflictError, ForbiddenError, NotFoundError } from '../errors.js';

export async function getMyProfile(req, res, next) {
  try {
    const profile = await StudentProfile.findOne({ userId: req.user.id })
      .select('rollNumber branch cgpa backlogs isDebarred debarReason placementStatus');
    if (!profile) throw new NotFoundError('Student profile not found');

    res.status(200).json({ success: true, data: profile });
  } catch (err) {
    next(err);
  }
}

export async function getMyOffers(req, res, next) {
  try {
    const offers = await Offer.find({ studentId: req.user.id })
      .populate('driveId', 'companyName roleTitle ctc driveType status deadline')
      .sort({ createdAt: -1 });

    res.status(200).json({ success: true, count: offers.length, data: offers });
  } catch (err) {
    next(err);
  }
}

export async function acceptOffer(req, res, next) {
  let session = null;
  try {
    session = await mongoose.startSession();
    session.startTransaction();
  } catch {
    session = null;
  }

  const sessionOpt = session ? { session } : {};

  try {
    const { offerId } = req.params;
    const offer = await Offer.findById(offerId);

    if (!offer) {
      throw new NotFoundError('Job offer not found');
    }

    // Ownership check
    if (offer.studentId.toString() !== req.user.id) {
      throw new ForbiddenError('You can only accept job offers issued to you');
    }

    if (offer.status === 'Accepted') {
      throw new ConflictError('This offer has already been accepted');
    }

    if (offer.status === 'Declined') {
      throw new ConflictError('Cannot accept an offer that has already been declined');
    }

    // Conditional atomic update
    const updatedOffer = await Offer.findOneAndUpdate(
      { _id: offerId, studentId: req.user.id, status: 'Pending' },
      { status: 'Accepted', respondedAt: new Date() },
      { new: true, ...sessionOpt }
    );

    if (!updatedOffer) {
      throw new ConflictError('Offer status changed concurrently. Please refresh.');
    }

    // Update StudentProfile to Placed
    await StudentProfile.findOneAndUpdate(
      { userId: req.user.id },
      { placementStatus: 'Placed', acceptedOfferId: updatedOffer._id },
      sessionOpt
    );

    // Fetch drive & coordinators for notifications
    const drive = await Drive.findById(offer.driveId);
    const coordinators = await User.find({ role: 'coordinator', isActive: true });

    // Notify Recruiter
    if (drive) {
      await Notification.create(
        [
          {
            userId: drive.recruiterId,
            title: 'Offer Accepted',
            message: `A candidate has accepted the job offer for ${drive.roleTitle}.`,
            relatedEntityType: 'Offer',
            relatedEntityId: updatedOffer._id,
          },
        ],
        sessionOpt
      );
    }

    // Notify all Coordinators
    for (const coord of coordinators) {
      await Notification.create(
        [
          {
            userId: coord._id,
            title: 'Offer Accepted: Placement Locked',
            message: `Candidate has accepted offer for ${drive?.companyName || 'placement drive'}. Status set to Placed.`,
            relatedEntityType: 'Offer',
            relatedEntityId: updatedOffer._id,
          },
        ],
        sessionOpt
      );
    }

    // Write AuditLogs individually to avoid Mongoose session multi-doc ordered requirement
    await AuditLog.create(
      [
        {
          actorId: req.user.id,
          actorRole: req.user.role,
          action: 'OFFER_ACCEPTED',
          entityType: 'Offer',
          entityId: updatedOffer._id,
          metadata: { driveId: offer.driveId },
        },
      ],
      sessionOpt
    );

    await AuditLog.create(
      [
        {
          actorId: req.user.id,
          actorRole: req.user.role,
          action: 'PLACEMENT_STATUS_PLACED',
          entityType: 'StudentProfile',
          entityId: req.user.id,
          metadata: { acceptedOfferId: updatedOffer._id },
        },
      ],
      sessionOpt
    );

    if (session) {
      await session.commitTransaction();
    }

    res.status(200).json({
      success: true,
      message: 'Offer accepted successfully. Institutional placement status updated to Placed.',
      data: updatedOffer,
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

export async function declineOffer(req, res, next) {
  let session = null;
  try {
    session = await mongoose.startSession();
    session.startTransaction();
  } catch {
    session = null;
  }

  const sessionOpt = session ? { session } : {};

  try {
    const { offerId } = req.params;
    const offer = await Offer.findById(offerId);

    if (!offer) {
      throw new NotFoundError('Job offer not found');
    }

    if (offer.studentId.toString() !== req.user.id) {
      throw new ForbiddenError('You can only decline job offers issued to you');
    }

    if (offer.status === 'Declined') {
      throw new ConflictError('This offer has already been declined');
    }

    // Conditional atomic update
    const updatedOffer = await Offer.findOneAndUpdate(
      { _id: offerId, studentId: req.user.id, status: { $in: ['Pending', 'Accepted'] } },
      { status: 'Declined', respondedAt: new Date() },
      { new: true, ...sessionOpt }
    );

    if (!updatedOffer) {
      throw new ConflictError('Offer status changed concurrently. Please refresh.');
    }

    // Check if any remaining Accepted offers exist for this student
    const remainingAccepted = await Offer.findOne({
      studentId: req.user.id,
      status: 'Accepted',
    }).session(session || undefined);

    let revertedToUnplaced = false;

    if (!remainingAccepted) {
      // Revert StudentProfile to Unplaced and clear acceptedOfferId
      await StudentProfile.findOneAndUpdate(
        { userId: req.user.id },
        { placementStatus: 'Unplaced', acceptedOfferId: null },
        sessionOpt
      );
      revertedToUnplaced = true;

      await AuditLog.create(
        [
          {
            actorId: req.user.id,
            actorRole: req.user.role,
            action: 'PLACEMENT_STATUS_REVERTED_UNPLACED',
            entityType: 'StudentProfile',
            entityId: req.user.id,
            metadata: { declinedOfferId: updatedOffer._id },
          },
        ],
        sessionOpt
      );
    }

    // Fetch drive & coordinators for notifications
    const drive = await Drive.findById(offer.driveId);
    const coordinators = await User.find({ role: 'coordinator', isActive: true });

    if (drive) {
      await Notification.create(
        [
          {
            userId: drive.recruiterId,
            title: 'Offer Declined',
            message: `A candidate has declined the job offer for ${drive.roleTitle}.`,
            relatedEntityType: 'Offer',
            relatedEntityId: updatedOffer._id,
          },
        ],
        sessionOpt
      );
    }

    for (const coord of coordinators) {
      await Notification.create(
        [
          {
            userId: coord._id,
            title: 'Offer Declined',
            message: `Candidate has declined an offer. ${revertedToUnplaced ? 'Reverted to Unplaced.' : 'Still holds another accepted offer.'}`,
            relatedEntityType: 'Offer',
            relatedEntityId: updatedOffer._id,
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
          action: 'OFFER_DECLINED',
          entityType: 'Offer',
          entityId: updatedOffer._id,
          metadata: { driveId: offer.driveId, revertedToUnplaced },
        },
      ],
      sessionOpt
    );

    if (session) {
      await session.commitTransaction();
    }

    res.status(200).json({
      success: true,
      message: `Offer declined successfully.${revertedToUnplaced ? ' Placement status restored to Unplaced.' : ''}`,
      data: { offer: updatedOffer, placementStatus: revertedToUnplaced ? 'Unplaced' : 'Placed' },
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
