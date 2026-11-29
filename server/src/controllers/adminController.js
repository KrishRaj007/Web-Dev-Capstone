import mongoose from 'mongoose';
import RecruiterProfile from '../models/RecruiterProfile.js';
import AuditLog from '../models/AuditLog.js';
import { ConflictError, NotFoundError } from '../errors.js';
import StudentProfile from '../models/StudentProfile.js';
import AuditLog from '../models/AuditLog.js';

export async function listAuditLogs(req, res, next) {
  try {
    const logs = await AuditLog.find()
      .populate('actorId', 'name email')
      .sort({ createdAt: -1 })
      .limit(200)
      .lean();
    res.status(200).json({ success: true, count: logs.length, data: logs });
  } catch (err) {
    next(err);
  }
}

export async function searchStudents(req, res, next) {
  try {
    const query = String(req.query.rollNumber || '').trim();
    if (!query) return res.status(200).json({ success: true, count: 0, data: [] });
    const escaped = query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const students = await StudentProfile.find({ rollNumber: { $regex: escaped, $options: 'i' } })
      .populate('userId', 'name email')
      .sort({ rollNumber: 1 })
      .limit(50);
    res.status(200).json({ success: true, count: students.length, data: students });
  } catch (err) {
    next(err);
  }
}

export async function updateStudentDebarment(req, res, next) {
  try {
    const { studentProfileId } = req.params;
    const { isDebarred, reason } = req.body;
    const profile = await StudentProfile.findById(studentProfileId);
    if (!profile) throw new NotFoundError('Student profile not found');

    const previousStatus = profile.isDebarred;
    profile.isDebarred = isDebarred;
    profile.debarReason = isDebarred ? reason.trim() : '';
    await profile.save();
    await profile.populate('userId', 'name email');

    await AuditLog.create({
      actorId: req.user.id,
      actorRole: req.user.role,
      action: isDebarred ? 'STUDENT_DEBARRED' : 'STUDENT_DEBARMENT_REMOVED',
      entityType: 'StudentProfile',
      entityId: profile._id,
      metadata: { rollNumber: profile.rollNumber, previousStatus, isDebarred, reason: reason.trim() },
    });

    res.status(200).json({ success: true, message: 'Student debarment status updated.', data: profile });
  } catch (err) {
    next(err);
  }
}

export async function listRecruiters(req, res, next) {
  try {
    const { approvalStatus } = req.query;
    const filter = {};
    if (approvalStatus) {
      filter.approvalStatus = approvalStatus;
    }

    const recruiters = await RecruiterProfile.find(filter)
      .populate('userId', 'name email isActive')
      .populate('reviewedBy', 'name email')
      .sort({ createdAt: -1 });

    res.status(200).json({ success: true, count: recruiters.length, data: recruiters });
  } catch (err) {
    next(err);
  }
}

export async function reviewRecruiter(req, res, next) {
  let session = null;
  try {
    session = await mongoose.startSession();
    session.startTransaction();
  } catch {
    session = null;
  }

  const sessionOpt = session ? { session } : {};

  try {
    const { recruiterProfileId } = req.params;
    const { decision } = req.body;

    // Conditional update pattern ensures atomic transition and prevents concurrent review collisions
    const query = { _id: recruiterProfileId, approvalStatus: 'Pending' };
    const update = {
      approvalStatus: decision,
      reviewedBy: req.user.id,
      reviewedAt: new Date(),
    };

    const updatedProfile = await RecruiterProfile.findOneAndUpdate(query, update, {
      new: true,
      ...sessionOpt,
    }).populate('userId', 'name email');

    if (!updatedProfile) {
      // Check if profile doesn't exist vs already reviewed
      const existing = await RecruiterProfile.findById(recruiterProfileId);
      if (!existing) {
        throw new NotFoundError('Recruiter profile not found');
      }
      throw new ConflictError(`Recruiter profile is no longer pending review (current status: ${existing.approvalStatus})`);
    }

    // Write audit log entry in the same transaction
    await AuditLog.create(
      [
        {
          actorId: req.user.id,
          actorRole: req.user.role,
          action: `RECRUITER_${decision.toUpperCase()}`,
          entityType: 'RecruiterProfile',
          entityId: updatedProfile._id,
          metadata: {
            recruiterUserId: updatedProfile.userId?._id || updatedProfile.userId,
            companyName: updatedProfile.companyName,
            decision,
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
      message: `Recruiter profile ${decision.toLowerCase()} successfully`,
      data: updatedProfile,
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

export { listCorrectionRequests, reviewCorrectionRequest } from './correctionController.js';

