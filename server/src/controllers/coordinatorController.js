import mongoose from 'mongoose';
import Drive from '../models/Drive.js';
import Application from '../models/Application.js';
import AuditLog from '../models/AuditLog.js';
import { ConflictError, NotFoundError } from '../errors.js';

export async function updateDriveLogistics(req, res, next) {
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
    const { venue, scheduleNotes } = req.body;

    const drive = await Drive.findById(driveId).session(session || undefined);
    if (!drive) {
      throw new NotFoundError('Placement drive not found');
    }

    if (drive.status === 'Published') {
      throw new ConflictError('Cannot modify logistics on a published drive');
    }

    drive.logistics = { venue, scheduleNotes };
    await drive.save(sessionOpt);

    await AuditLog.create(
      [
        {
          actorId: req.user.id,
          actorRole: req.user.role,
          action: 'DRIVE_LOGISTICS_UPDATED',
          entityType: 'Drive',
          entityId: drive._id,
          metadata: { venue, scheduleNotes },
        },
      ],
      sessionOpt
    );

    if (session) {
      await session.commitTransaction();
    }

    res.status(200).json({
      success: true,
      message: 'Drive logistics updated successfully',
      data: drive,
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

export async function markAttendance(req, res, next) {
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
    const { attendance } = req.body;

    // Check drive status: published drives cannot have attendance changed
    const drive = await Drive.findById(driveId);
    if (!drive) {
      throw new NotFoundError('Placement drive not found');
    }

    if (drive.status === 'Published') {
      throw new ConflictError('Cannot alter candidate attendance on a published drive');
    }

    // Conditional update: only unlocked applications can have attendance marked
    const query = { _id: applicationId, driveId, isLocked: false };
    const update = { attendance };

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
        throw new ConflictError('Cannot mark attendance on a locked application');
      }
      throw new NotFoundError('Application not found for this placement drive');
    }

    await AuditLog.create(
      [
        {
          actorId: req.user.id,
          actorRole: req.user.role,
          action: 'ATTENDANCE_MARKED',
          entityType: 'Application',
          entityId: application._id,
          metadata: { driveId, attendance, studentUserId: application.studentId?._id },
        },
      ],
      sessionOpt
    );

    if (session) {
      await session.commitTransaction();
    }

    res.status(200).json({
      success: true,
      message: `Candidate attendance marked as ${attendance}`,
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
