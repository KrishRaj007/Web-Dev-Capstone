import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import StudentProfile from '../models/StudentProfile.js';
import RecruiterProfile from '../models/RecruiterProfile.js';
import AuditLog from '../models/AuditLog.js';
import { ConflictError, UnauthorizedError, ValidationError } from '../errors.js';

export async function register(req, res, next) {
  let session = null;
  const topologyType = mongoose.connection.client?.topology?.description?.type;
  const supportsTransactions = ['ReplicaSetWithPrimary', 'Sharded'].includes(topologyType);

  if (supportsTransactions) {
    try {
      session = await mongoose.startSession();
      session.startTransaction();
    } catch {
      session = null;
    }
  }

  const sessionOpt = session ? { session } : {};

  try {
    const { name, email, password, role, rollNumber, branch, cgpa, backlogs, companyName, designation } = req.body;

    if (!['student', 'recruiter'].includes(role)) {
      throw new ValidationError('Registration is only allowed for student or recruiter roles');
    }

    const existing = await (session ? User.findOne({ email }).session(session) : User.findOne({ email }));
    if (existing) throw new ConflictError('An account with this email already exists');

    const passwordHash = await bcrypt.hash(password, 10);
    const [user] = await User.create([{ name, email, passwordHash, role }], sessionOpt);

    if (role === 'student') {
      await StudentProfile.create([{ userId: user._id, rollNumber, branch, cgpa: Number(cgpa), backlogs: Number(backlogs) || 0 }], sessionOpt);
    } else {
      await RecruiterProfile.create([{ userId: user._id, companyName, designation }], sessionOpt);
    }

    await AuditLog.create([{ actorId: user._id, actorRole: role, action: 'REGISTER', entityType: 'User', entityId: user._id, metadata: { email, role } }], sessionOpt);

    if (session) {
      await session.commitTransaction();
    }

    const token = jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || '7d' });
    res.status(201).json({ success: true, message: 'Account created successfully', data: { token, user: { id: user._id, name: user.name, email: user.email, role: user.role } } });
  } catch (err) {
    if (session?.inTransaction()) {
      try {
        await session.abortTransaction();
      } catch {
        // Keep the original registration error if aborting also fails.
      }
    }
    next(err);
  } finally {
    if (session) {
      session.endSession();
    }
  }
}

export async function login(req, res, next) {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    if (!user || !user.isActive) throw new UnauthorizedError('Invalid credentials or account is inactive');

    const isValid = await bcrypt.compare(password, user.passwordHash);
    if (!isValid) throw new UnauthorizedError('Invalid credentials');

    const token = jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || '7d' });
    res.status(200).json({ success: true, data: { token, user: { id: user._id, name: user.name, email: user.email, role: user.role } } });
  } catch (err) {
    next(err);
  }
}

export async function logout(req, res) {
  res.status(200).json({ success: true, message: 'Logged out successfully' });
}

export async function getMe(req, res, next) {
  try {
    const user = await User.findById(req.user.id).select('-passwordHash');
    if (!user) throw new UnauthorizedError('User not found');
    res.status(200).json({ success: true, data: { user } });
  } catch (err) {
    next(err);
  }
}

