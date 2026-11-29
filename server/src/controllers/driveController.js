import Drive from '../models/Drive.js';
import AuditLog from '../models/AuditLog.js';
import { ConflictError, ForbiddenError, NotFoundError, ValidationError } from '../errors.js';

// Valid status transitions state machine
const ALLOWED_TRANSITIONS = {
  Draft: ['Open'],
  Open: ['Closed'],
  Closed: ['Published'], // Result publishing (Phase 5)
  Published: [],
};

export async function createDrive(req, res, next) {
  try {
    const { roleTitle, ctc, driveType, minCgpa, maxBacklogs, allowedBranches, deadline, logistics } = req.body;

    const drive = await Drive.create({
      recruiterId: req.user.id,
      companyName: req.recruiterProfile.companyName,
      roleTitle,
      ctc,
      driveType,
      minCgpa: minCgpa ?? 0,
      maxBacklogs: maxBacklogs ?? 0,
      allowedBranches,
      deadline: new Date(deadline),
      logistics: logistics || { venue: '', scheduleNotes: '' },
      status: 'Draft',
    });

    await AuditLog.create({
      actorId: req.user.id,
      actorRole: req.user.role,
      action: 'DRIVE_CREATED',
      entityType: 'Drive',
      entityId: drive._id,
      metadata: { roleTitle, companyName: drive.companyName, driveType, ctc },
    });

    res.status(201).json({ success: true, message: 'Drive created in Draft status', data: drive });
  } catch (err) {
    next(err);
  }
}

export async function getDrives(req, res, next) {
  try {
    const { role, id } = req.user;
    let query = {};

    if (role === 'recruiter') {
      // Recruiters see only their own drives
      query.recruiterId = id;
    } else if (role === 'student') {
      // Students see only active open or published drives
      query.status = { $in: ['Open', 'Published'] };
    }
    // Coordinators and Admins see all drives

    const drives = await Drive.find(query)
      .populate('recruiterId', 'name email')
      .sort({ createdAt: -1 });

    res.status(200).json({ success: true, count: drives.length, data: drives });
  } catch (err) {
    next(err);
  }
}

export async function getDriveById(req, res, next) {
  try {
    const { driveId } = req.params;
    const drive = await Drive.findById(driveId).populate('recruiterId', 'name email');
    if (!drive) {
      throw new NotFoundError('Placement drive not found');
    }

    // Role-based visibility check
    if (req.user.role === 'recruiter' && drive.recruiterId._id.toString() !== req.user.id) {
      throw new ForbiddenError('You do not have permission to view this drive');
    }

    if (req.user.role === 'student' && !['Open', 'Published'].includes(drive.status)) {
      throw new NotFoundError('Placement drive not found or not currently active');
    }

    res.status(200).json({ success: true, data: drive });
  } catch (err) {
    next(err);
  }
}

export async function updateDrive(req, res, next) {
  try {
    const { driveId } = req.params;
    const drive = await Drive.findById(driveId);

    if (!drive) {
      throw new NotFoundError('Placement drive not found');
    }

    // Verify ownership
    if (drive.recruiterId.toString() !== req.user.id) {
      throw new ForbiddenError('You can only update drives that you own');
    }

    const { status: targetStatus, ...updateFields } = req.body;

    // Handle status transition if requested
    if (targetStatus && targetStatus !== drive.status) {
      const allowedNext = ALLOWED_TRANSITIONS[drive.status] || [];
      if (!allowedNext.includes(targetStatus)) {
        throw new ConflictError(
          `Invalid status transition from '${drive.status}' to '${targetStatus}'. Allowed: ${allowedNext.join(', ') || 'None'}`
        );
      }

      // If transitioning to Open, ensure deadline is in the future
      if (targetStatus === 'Open') {
        const deadlineToCheck = updateFields.deadline ? new Date(updateFields.deadline) : drive.deadline;
        if (new Date(deadlineToCheck) <= new Date()) {
          throw new ValidationError('Cannot open a drive whose deadline is in the past');
        }
      }

      drive.status = targetStatus;

      await AuditLog.create({
        actorId: req.user.id,
        actorRole: req.user.role,
        action: `DRIVE_STATUS_${targetStatus.toUpperCase()}`,
        entityType: 'Drive',
        entityId: drive._id,
        metadata: { from: drive.status, to: targetStatus },
      });
    }

    // If drive is Closed or Published, prevent updating core eligibility criteria
    if (['Closed', 'Published'].includes(drive.status) && Object.keys(updateFields).length > 0) {
      // Allow updating only schedule notes if not published
      if (drive.status === 'Closed' && Object.keys(updateFields).every((k) => k === 'logistics')) {
        // allowed
      } else {
        throw new ConflictError(`Cannot edit drive content while drive is ${drive.status}`);
      }
    }

    // Apply remaining updates
    Object.assign(drive, updateFields);
    await drive.save();

    res.status(200).json({ success: true, message: 'Drive updated successfully', data: drive });
  } catch (err) {
    next(err);
  }
}
