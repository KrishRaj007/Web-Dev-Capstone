import mongoose from 'mongoose';
import Application from '../models/Application.js';
import Drive from '../models/Drive.js';
import StudentProfile from '../models/StudentProfile.js';
import AuditLog from '../models/AuditLog.js';
import { evaluateEligibility } from '../services/eligibilityService.js';
import { ConflictError, ForbiddenError, NotFoundError } from '../errors.js';

export async function getMyApplications(req, res, next) {
  try {
    const applications = await Application.find({ studentId: req.user.id })
      .populate('driveId', 'companyName roleTitle')
      .sort({ createdAt: -1 });
    res.status(200).json({ success: true, count: applications.length, data: applications });
  } catch (err) {
    next(err);
  }
}

export async function checkEligibility(req, res, next) {
  try {
    const { driveId } = req.params;
    const drive = await Drive.findById(driveId);
    if (!drive) {
      throw new NotFoundError('Placement drive not found');
    }

    const profile = await StudentProfile.findOne({ userId: req.user.id });
    if (!profile) {
      throw new ForbiddenError('Student profile not found');
    }

    const result = evaluateEligibility(profile, drive);
    res.status(200).json({ success: true, data: result });
  } catch (err) {
    next(err);
  }
}

export async function applyToDrive(req, res, next) {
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
    const drive = await Drive.findById(driveId);
    if (!drive) {
      throw new NotFoundError('Placement drive not found');
    }

    const profile = await StudentProfile.findOne({ userId: req.user.id });
    if (!profile) {
      throw new ForbiddenError('Student profile not found');
    }

    // Step 1: Run strict eligibility check
    const eligibility = evaluateEligibility(profile, drive);
    if (!eligibility.eligible) {
      throw new ForbiddenError(eligibility.reason || 'You are not eligible for this drive');
    }

    // Step 2: Check for existing application
    const existing = await Application.findOne({ driveId, studentId: req.user.id });
    if (existing) {
      throw new ConflictError('You have already applied to this drive');
    }

    // Step 3: Record snapshot flag
    const wasAlreadyPlacedAtApply = profile.placementStatus === 'Placed';

    // Step 4: Create Application and AuditLog in transaction
    const [application] = await Application.create(
      [
        {
          driveId,
          studentId: req.user.id,
          status: 'Applied',
          attendance: 'Unmarked',
          wasAlreadyPlacedAtApply,
          isLocked: false,
        },
      ],
      sessionOpt
    );

    await AuditLog.create(
      [
        {
          actorId: req.user.id,
          actorRole: req.user.role,
          action: 'APPLICATION_SUBMITTED',
          entityType: 'Application',
          entityId: application._id,
          metadata: {
            driveId,
            companyName: drive.companyName,
            roleTitle: drive.roleTitle,
            wasAlreadyPlacedAtApply,
          },
        },
      ],
      sessionOpt
    );

    if (session) {
      await session.commitTransaction();
    }

    res.status(201).json({
      success: true,
      message: 'Application submitted successfully',
      data: application,
    });
  } catch (err) {
    if (session) {
      await session.abortTransaction();
    }
    // Handle unique compound index collision cleanly
    if (err.code === 11000) {
      return next(new ConflictError('You have already applied to this drive'));
    }
    next(err);
  } finally {
    if (session) {
      session.endSession();
    }
  }
}

export async function getDriveApplicants(req, res, next) {
  try {
    const { driveId } = req.params;
    const drive = await Drive.findById(driveId);
    if (!drive) {
      throw new NotFoundError('Placement drive not found');
    }

    // Restrict access: owning recruiter, coordinator, and admin only
    if (req.user.role === 'recruiter' && drive.recruiterId.toString() !== req.user.id) {
      throw new ForbiddenError('You can only view applicant rosters for your own placement drives');
    }

    const applications = await Application.find({ driveId })
      .populate('studentId', 'name email')
      .sort({ createdAt: 1 });

    // Fetch student profiles to determine live placement status and academic parameters
    const studentUserIds = applications.map((a) => a.studentId._id);
    const profiles = await StudentProfile.find({ userId: { $in: studentUserIds } });
    const profileMap = new Map(profiles.map((p) => [p.userId.toString(), p]));

    const enrichedApplicants = applications.map((app) => {
      const profile = profileMap.get(app.studentId._id.toString());
      const isCurrentlyPlaced = profile ? profile.placementStatus === 'Placed' : false;

      return {
        _id: app._id,
        driveId: app.driveId,
        student: {
          id: app.studentId._id,
          name: app.studentId.name,
          email: app.studentId.email,
          rollNumber: profile ? profile.rollNumber : 'N/A',
          branch: profile ? profile.branch : 'N/A',
          cgpa: profile ? profile.cgpa : 0,
          placementStatus: profile ? profile.placementStatus : 'Unplaced',
        },
        status: app.status,
        attendance: app.attendance,
        isLocked: app.isLocked,
        wasAlreadyPlacedAtApply: app.wasAlreadyPlacedAtApply,
        alreadyPlaced: app.wasAlreadyPlacedAtApply || isCurrentlyPlaced,
        createdAt: app.createdAt,
      };
    });

    res.status(200).json({
      success: true,
      count: enrichedApplicants.length,
      data: enrichedApplicants,
    });
  } catch (err) {
    next(err);
  }
}
