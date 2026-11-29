process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test_jwt_secret_key_12345';
process.env.JWT_EXPIRES_IN = '1d';

import { describe, it, expect, beforeAll, afterAll, beforeEach } from 'vitest';
import request from 'supertest';
import mongoose from 'mongoose';
import { MongoMemoryReplSet } from 'mongodb-memory-server';

import app from '../src/app.js';
import User from '../src/models/User.js';
import StudentProfile from '../src/models/StudentProfile.js';
import RecruiterProfile from '../src/models/RecruiterProfile.js';
import Drive from '../src/models/Drive.js';
import Application from '../src/models/Application.js';
import Offer from '../src/models/Offer.js';
import CorrectionRequest from '../src/models/CorrectionRequest.js';
import Notification from '../src/models/Notification.js';
import AuditLog from '../src/models/AuditLog.js';

let mongoServer;
let studentToken, recruiterToken, adminToken, coordinatorToken;
let studentUser, recruiterUser, adminUser;
let drive, lockedApplication, siblingLockedApp;

beforeAll(async () => {
  mongoServer = await MongoMemoryReplSet.create({ replSet: { count: 1 } });
  const uri = mongoServer.getUri();
  await mongoose.connect(uri);

  await Promise.all([
    User.init(),
    StudentProfile.init(),
    RecruiterProfile.init(),
    Drive.init(),
    Application.init(),
    Offer.init(),
    CorrectionRequest.init(),
    Notification.init(),
    AuditLog.init(),
  ]);
}, 180000);

afterAll(async () => {
  await mongoose.disconnect();
  if (mongoServer) {
    await mongoServer.stop();
  }
});

beforeEach(async () => {
  const collections = mongoose.connection.collections;
  for (const key in collections) {
    await collections[key].deleteMany({});
  }

  const jwt = (await import('jsonwebtoken')).default;
  const bcrypt = (await import('bcryptjs')).default;

  // Create Admin
  adminUser = await User.create({
    name: 'Admin User',
    email: 'admin@test.com',
    passwordHash: await bcrypt.hash('password123', 10),
    role: 'admin',
  });
  adminToken = jwt.sign({ id: adminUser._id, role: 'admin' }, process.env.JWT_SECRET, {
    expiresIn: '1d',
  });

  // Create Coordinator
  const coordinatorUser = await User.create({
    name: 'Coordinator User',
    email: 'coordinator@test.com',
    passwordHash: await bcrypt.hash('password123', 10),
    role: 'coordinator',
  });
  coordinatorToken = jwt.sign({ id: coordinatorUser._id, role: 'coordinator' }, process.env.JWT_SECRET, {
    expiresIn: '1d',
  });

  // Create Recruiter
  recruiterUser = await User.create({
    name: 'Recruiter User',
    email: 'recruiter@test.com',
    passwordHash: await bcrypt.hash('password123', 10),
    role: 'recruiter',
  });
  await RecruiterProfile.create({
    userId: recruiterUser._id,
    companyName: 'TechCorp',
    designation: 'HR Manager',
    approvalStatus: 'Approved',
  });
  recruiterToken = jwt.sign({ id: recruiterUser._id, role: 'recruiter' }, process.env.JWT_SECRET, {
    expiresIn: '1d',
  });

  // Create Student
  studentUser = await User.create({
    name: 'Student User',
    email: 'student@test.com',
    passwordHash: await bcrypt.hash('password123', 10),
    role: 'student',
  });
  await StudentProfile.create({
    userId: studentUser._id,
    rollNumber: 'CS001',
    branch: 'CSE',
    cgpa: 8.5,
    backlogs: 0,
    placementStatus: 'Unplaced',
  });
  studentToken = jwt.sign({ id: studentUser._id, role: 'student' }, process.env.JWT_SECRET, {
    expiresIn: '1d',
  });

  // Create a Closed/Published drive with locked applications
  drive = await Drive.create({
    recruiterId: recruiterUser._id,
    companyName: 'TechCorp',
    roleTitle: 'Software Engineer',
    ctc: 1200000,
    driveType: 'Criteria',
    minCgpa: 7.0,
    maxBacklogs: 1,
    allowedBranches: ['CSE', 'ECE'],
    deadline: new Date(Date.now() - 86400000), // past deadline
    status: 'Published',
  });

  // Create the primary locked application
  lockedApplication = await Application.create({
    driveId: drive._id,
    studentId: studentUser._id,
    status: 'Rejected',
    isLocked: true,
    attendance: 'Present',
  });

  // Create a sibling application from another student (also locked)
  const siblingStudent = await User.create({
    name: 'Sibling Student',
    email: 'sibling@test.com',
    passwordHash: await bcrypt.hash('password123', 10),
    role: 'student',
  });
  await StudentProfile.create({
    userId: siblingStudent._id,
    rollNumber: 'CS002',
    branch: 'CSE',
    cgpa: 8.0,
    backlogs: 0,
    placementStatus: 'Unplaced',
  });
  siblingLockedApp = await Application.create({
    driveId: drive._id,
    studentId: siblingStudent._id,
    status: 'Rejected',
    isLocked: true,
    attendance: 'Present',
  });
});

// ============================================================
// P7-01 & P7-02: Correction request submission validation
// ============================================================
describe('Phase 7 - Correction Request Submission', () => {
  it('P7-01: Rejects correction request with reason shorter than 10 characters (400)', async () => {
    const res = await request(app)
      .post('/api/corrections')
      .set('Authorization', `Bearer ${studentToken}`)
      .send({ applicationId: lockedApplication._id.toString(), reason: 'Short' });

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
  });

  it('P7-02: Student can submit a valid correction request for their locked application', async () => {
    const res = await request(app)
      .post('/api/corrections')
      .set('Authorization', `Bearer ${studentToken}`)
      .send({
        applicationId: lockedApplication._id.toString(),
        reason: 'I believe my outcome was incorrectly marked as rejected.',
      });

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.status).toBe('Pending');
  });

  it('P7-03: Returns 409 when a duplicate active correction request exists', async () => {
    // First request
    await request(app)
      .post('/api/corrections')
      .set('Authorization', `Bearer ${studentToken}`)
      .send({
        applicationId: lockedApplication._id.toString(),
        reason: 'I believe my outcome was incorrectly marked as rejected.',
      });

    // Duplicate request
    const res = await request(app)
      .post('/api/corrections')
      .set('Authorization', `Bearer ${studentToken}`)
      .send({
        applicationId: lockedApplication._id.toString(),
        reason: 'Another reason for the same application correction.',
      });

    expect(res.status).toBe(409);
    expect(res.body.success).toBe(false);
  });

  it('P7-02b: Returns 403 when admin tries to submit a correction request via /api/corrections', async () => {
    const res = await request(app)
      .post('/api/corrections')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        applicationId: lockedApplication._id.toString(),
        reason: 'Admin should not be able to submit corrections.',
      });

    expect(res.status).toBe(403);
  });
});

// ============================================================
// P7-04 & P7-05 & P7-06: Admin correction review gate
// ============================================================
describe('Phase 7 - Admin Correction Review Gate', () => {
  let correctionId;

  beforeEach(async () => {
    // Submit a correction request to test admin review
    const correction = await CorrectionRequest.create({
      applicationId: lockedApplication._id,
      driveId: drive._id,
      requestedBy: studentUser._id,
      requesterRole: 'student',
      reason: 'I believe my outcome was incorrectly recorded in the system.',
      status: 'Pending',
    });
    correctionId = correction._id.toString();
  });

  it('P7-04: Admin can list all correction requests', async () => {
    const res = await request(app)
      .get('/api/admin/corrections')
      .set('Authorization', `Bearer ${adminToken}`);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.length).toBeGreaterThan(0);
  });

  it('P7-05: Admin review rejects payload containing outcome field (strict schema)', async () => {
    const res = await request(app)
      .patch(`/api/admin/corrections/${correctionId}/review`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ decision: 'Unlocked', outcome: 'Selected' });

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
  });

  it('P7-05b: Admin review rejects payload containing status field (strict schema)', async () => {
    const res = await request(app)
      .patch(`/api/admin/corrections/${correctionId}/review`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ decision: 'Unlocked', status: 'Open' });

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
  });

  it('P7-06: Admin unlocks ONLY the target application; sibling stays locked', async () => {
    const res = await request(app)
      .patch(`/api/admin/corrections/${correctionId}/review`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ decision: 'Unlocked' });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);

    // Verify target application is now unlocked
    const targetApp = await Application.findById(lockedApplication._id);
    expect(targetApp.isLocked).toBe(false);

    // Verify sibling application remains locked
    const sibling = await Application.findById(siblingLockedApp._id);
    expect(sibling.isLocked).toBe(true);

    // Verify correction request status updated
    const correction = await CorrectionRequest.findById(correctionId);
    expect(correction.status).toBe('Unlocked');
  });

  it('P7-06b: Coordinator cannot access admin corrections endpoint (403)', async () => {
    const res = await request(app)
      .patch(`/api/admin/corrections/${correctionId}/review`)
      .set('Authorization', `Bearer ${coordinatorToken}`)
      .send({ decision: 'Unlocked' });

    expect(res.status).toBe(403);
  });

  it('P7-06c: Admin can reject a correction request', async () => {
    const res = await request(app)
      .patch(`/api/admin/corrections/${correctionId}/review`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ decision: 'Rejected' });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);

    const correction = await CorrectionRequest.findById(correctionId);
    expect(correction.status).toBe('Rejected');

    // Rejected correction should NOT unlock the application
    const targetApp = await Application.findById(lockedApplication._id);
    expect(targetApp.isLocked).toBe(true);
  });
});

// ============================================================
// P7-07 & P7-08: Recruiter re-outcome & automatic re-lock
// ============================================================
describe('Phase 7 - Recruiter Re-Outcome & Auto Re-Lock', () => {
  let unlockedApplication, openCorrection;

  beforeEach(async () => {
    // Unlock the application and create a correction in Unlocked status
    await Application.findByIdAndUpdate(lockedApplication._id, { isLocked: false });

    openCorrection = await CorrectionRequest.create({
      applicationId: lockedApplication._id,
      driveId: drive._id,
      requestedBy: studentUser._id,
      requesterRole: 'student',
      reason: 'I believe my outcome was incorrectly recorded in the system.',
      status: 'Unlocked',
      reviewedBy: adminUser._id,
      reviewedAt: new Date(),
    });
  });

  it('P7-08: Recruiter can correct outcome and application auto re-locks', async () => {
    const res = await request(app)
      .patch(`/api/drives/${drive._id}/applications/${lockedApplication._id}/correct-outcome`)
      .set('Authorization', `Bearer ${recruiterToken}`)
      .send({ outcome: 'Selected' });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.isLocked).toBe(true);
    expect(res.body.data.status).toBe('Selected');

    // Verify application is re-locked in DB
    const app_ = await Application.findById(lockedApplication._id);
    expect(app_.isLocked).toBe(true);
    expect(app_.status).toBe('Selected');

    // Verify correction marked Resolved
    const correction = await CorrectionRequest.findById(openCorrection._id);
    expect(correction.status).toBe('Resolved');
    expect(correction.resolvedAt).toBeTruthy();
  });

  it('P7-08b: Non-owning recruiter gets 403 on re-outcome', async () => {
    const otherRecruiter = await User.create({
      name: 'Other Recruiter',
      email: 'other.recruiter@test.com',
      passwordHash: 'hash',
      role: 'recruiter',
    });
    const otherToken = (await import('jsonwebtoken')).default.sign(
      { id: otherRecruiter._id, role: 'recruiter' },
      process.env.JWT_SECRET,
      { expiresIn: '1d' }
    );

    const res = await request(app)
      .patch(`/api/drives/${drive._id}/applications/${lockedApplication._id}/correct-outcome`)
      .set('Authorization', `Bearer ${otherToken}`)
      .send({ outcome: 'Selected' });

    expect(res.status).toBe(403);
  });
});

// ============================================================
// P7-09: Offer reconciliation on corrected outcome
// ============================================================
describe('Phase 7 - Offer Reconciliation on Corrected Outcome', () => {
  beforeEach(async () => {
    // Unlock the target application
    await Application.findByIdAndUpdate(lockedApplication._id, { isLocked: false });
    // Create an Unlocked correction request
    await CorrectionRequest.create({
      applicationId: lockedApplication._id,
      driveId: drive._id,
      requestedBy: studentUser._id,
      requesterRole: 'student',
      reason: 'I believe my outcome was incorrectly recorded in the system.',
      status: 'Unlocked',
      reviewedBy: adminUser._id,
      reviewedAt: new Date(),
    });
  });

  it('P7-09a: Rejected -> Selected creates a Pending Offer', async () => {
    const res = await request(app)
      .patch(`/api/drives/${drive._id}/applications/${lockedApplication._id}/correct-outcome`)
      .set('Authorization', `Bearer ${recruiterToken}`)
      .send({ outcome: 'Selected' });

    expect(res.status).toBe(200);

    const offer = await Offer.findOne({ applicationId: lockedApplication._id });
    expect(offer).toBeTruthy();
    expect(offer.status).toBe('Pending');
    expect(offer.studentId.toString()).toBe(studentUser._id.toString());
  });

  it('P7-09b: Selected -> Rejected revokes offer and reverts student placement to Unplaced', async () => {
    // Set up a 'Selected' locked application with an Accepted offer
    await Application.findByIdAndUpdate(lockedApplication._id, { status: 'Selected' });
    const existingOffer = await Offer.create({
      driveId: drive._id,
      applicationId: lockedApplication._id,
      studentId: studentUser._id,
      status: 'Accepted',
      respondedAt: new Date(),
    });
    await StudentProfile.findOneAndUpdate(
      { userId: studentUser._id },
      { placementStatus: 'Placed', acceptedOfferId: existingOffer._id }
    );

    const res = await request(app)
      .patch(`/api/drives/${drive._id}/applications/${lockedApplication._id}/correct-outcome`)
      .set('Authorization', `Bearer ${recruiterToken}`)
      .send({ outcome: 'Rejected' });

    expect(res.status).toBe(200);

    // Offer should now be Declined
    const offer = await Offer.findById(existingOffer._id);
    expect(offer.status).toBe('Declined');

    // Student should revert to Unplaced
    const profile = await StudentProfile.findOne({ userId: studentUser._id });
    expect(profile.placementStatus).toBe('Unplaced');
    expect(profile.acceptedOfferId).toBeNull();
  });
});
