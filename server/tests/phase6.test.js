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
import Notification from '../src/models/Notification.js';
import AuditLog from '../src/models/AuditLog.js';

let mongoServer;
let studentToken, otherStudentToken, recruiterToken, coordinatorToken;
let studentUser, otherStudentUser;
let drive1, drive2, criteriaDriveFuture;
let offer1, offer2;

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

  // 1. Recruiter
  const recruiterUser = await User.create({
    name: 'Tech Recruiter',
    email: 'recruiter@tech.com',
    passwordHash: 'hash',
    role: 'recruiter',
  });
  await RecruiterProfile.create({
    userId: recruiterUser._id,
    companyName: 'Apex Systems',
    designation: 'Staffing Lead',
    approvalStatus: 'Approved',
  });
  recruiterToken = jwt.sign({ id: recruiterUser._id, role: 'recruiter' }, process.env.JWT_SECRET);

  // 2. Coordinator
  const coordUser = await User.create({
    name: 'Dept Coordinator',
    email: 'coord@college.edu',
    passwordHash: 'hash',
    role: 'coordinator',
  });
  coordinatorToken = jwt.sign({ id: coordUser._id, role: 'coordinator' }, process.env.JWT_SECRET);

  // 3. Student
  studentUser = await User.create({
    name: 'Candidate Rohan',
    email: 'rohan@college.edu',
    passwordHash: 'hash',
    role: 'student',
  });
  await StudentProfile.create({
    userId: studentUser._id,
    rollNumber: 'CS2024200',
    branch: 'CSE',
    cgpa: 8.8,
    backlogs: 0,
    isDebarred: false,
    placementStatus: 'Unplaced',
  });
  studentToken = jwt.sign({ id: studentUser._id, role: 'student' }, process.env.JWT_SECRET);

  // 4. Other Student
  otherStudentUser = await User.create({
    name: 'Other Candidate',
    email: 'other@college.edu',
    passwordHash: 'hash',
    role: 'student',
  });
  await StudentProfile.create({
    userId: otherStudentUser._id,
    rollNumber: 'CS2024201',
    branch: 'CSE',
    cgpa: 8.2,
    backlogs: 0,
    isDebarred: false,
    placementStatus: 'Unplaced',
  });
  otherStudentToken = jwt.sign({ id: otherStudentUser._id, role: 'student' }, process.env.JWT_SECRET);

  // 5. Drives
  const futureDate = new Date();
  futureDate.setDate(futureDate.getDate() + 10);

  drive1 = await Drive.create({
    recruiterId: recruiterUser._id,
    companyName: 'Apex Systems',
    roleTitle: 'Software Engineer',
    ctc: 12.0,
    driveType: 'Open',
    minCgpa: 7.0,
    maxBacklogs: 0,
    allowedBranches: ['CSE'],
    deadline: futureDate,
    status: 'Published',
  });

  drive2 = await Drive.create({
    recruiterId: recruiterUser._id,
    companyName: 'Apex Systems',
    roleTitle: 'Cloud Architect',
    ctc: 18.0,
    driveType: 'Open',
    minCgpa: 8.0,
    maxBacklogs: 0,
    allowedBranches: ['CSE'],
    deadline: futureDate,
    status: 'Published',
  });

  criteriaDriveFuture = await Drive.create({
    recruiterId: recruiterUser._id,
    companyName: 'Apex Systems',
    roleTitle: 'Criteria Dream Job',
    ctc: 25.0,
    driveType: 'Criteria',
    minCgpa: 8.0,
    maxBacklogs: 0,
    allowedBranches: ['CSE'],
    deadline: futureDate,
    status: 'Open',
  });

  // 6. Applications & Offers for Rohan
  const app1 = await Application.create({
    driveId: drive1._id,
    studentId: studentUser._id,
    status: 'Selected',
    isLocked: true,
  });

  const app2 = await Application.create({
    driveId: drive2._id,
    studentId: studentUser._id,
    status: 'Selected',
    isLocked: true,
  });

  offer1 = await Offer.create({
    driveId: drive1._id,
    applicationId: app1._id,
    studentId: studentUser._id,
    status: 'Pending',
  });

  offer2 = await Offer.create({
    driveId: drive2._id,
    applicationId: app2._id,
    studentId: studentUser._id,
    status: 'Pending',
  });
});

describe('Phase 6 Test Suite: Student Offer Management & Placement Status Reconciliation', () => {
  describe('Listing Offers (GET /api/student/offers)', () => {
    it('returns all offers populated with drive details for the student', async () => {
      const res = await request(app)
        .get('/api/student/offers')
        .set('Authorization', `Bearer ${studentToken}`);

      expect(res.status).toBe(200);
      expect(res.body.count).toBe(2);
      expect(res.body.data[0].driveId.companyName).toBe('Apex Systems');
    });

    it('blocks non-student roles from accessing student offers (403 Forbidden)', async () => {
      const res = await request(app)
        .get('/api/student/offers')
        .set('Authorization', `Bearer ${recruiterToken}`);

      expect(res.status).toBe(403);
    });
  });

  describe('Accepting Offers (POST /api/student/offers/:offerId/accept)', () => {
    it('allows student to accept offer -> updates profile to Placed, notifies stakeholders, writes AuditLog', async () => {
      const res = await request(app)
        .post(`/api/student/offers/${offer1._id}/accept`)
        .set('Authorization', `Bearer ${studentToken}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.status).toBe('Accepted');

      // Verify StudentProfile updated to Placed
      const profile = await StudentProfile.findOne({ userId: studentUser._id });
      expect(profile.placementStatus).toBe('Placed');
      expect(profile.acceptedOfferId.toString()).toBe(offer1._id.toString());

      // Verify notifications sent to recruiter & coordinator
      const recruiterNotif = await Notification.findOne({ title: 'Offer Accepted' });
      expect(recruiterNotif).not.toBeNull();

      const coordNotif = await Notification.findOne({ title: /Placement Locked/ });
      expect(coordNotif).not.toBeNull();

      // Verify AuditLogs
      const offerAudit = await AuditLog.findOne({ action: 'OFFER_ACCEPTED' });
      const statusAudit = await AuditLog.findOne({ action: 'PLACEMENT_STATUS_PLACED' });
      expect(offerAudit).not.toBeNull();
      expect(statusAudit).not.toBeNull();

      // Verify student is now blocked from applying to Criteria drives
      const applyRes = await request(app)
        .post(`/api/drives/${criteriaDriveFuture._id}/apply`)
        .set('Authorization', `Bearer ${studentToken}`);
      expect(applyRes.status).toBe(403);
      expect(applyRes.body.message).toContain('single-offer policy');
    });

    it('blocks student from accepting another student offer (403 Forbidden)', async () => {
      const res = await request(app)
        .post(`/api/student/offers/${offer1._id}/accept`)
        .set('Authorization', `Bearer ${otherStudentToken}`);

      expect(res.status).toBe(403);
      expect(res.body.message).toContain('only accept job offers issued to you');
    });

    it('rejects accepting an already accepted offer (409 Conflict)', async () => {
      await request(app)
        .post(`/api/student/offers/${offer1._id}/accept`)
        .set('Authorization', `Bearer ${studentToken}`);

      const res2 = await request(app)
        .post(`/api/student/offers/${offer1._id}/accept`)
        .set('Authorization', `Bearer ${studentToken}`);

      expect(res2.status).toBe(409);
      expect(res2.body.message).toContain('already been accepted');
    });
  });

  describe('Declining Offers & Placement Status Reversion', () => {
    it('declining an offer with another active accepted offer keeps status as Placed', async () => {
      // Accept offer 1 -> Placed
      await request(app)
        .post(`/api/student/offers/${offer1._id}/accept`)
        .set('Authorization', `Bearer ${studentToken}`);

      // Decline offer 2 -> Still Placed because offer 1 is Accepted
      const res = await request(app)
        .post(`/api/student/offers/${offer2._id}/decline`)
        .set('Authorization', `Bearer ${studentToken}`);

      expect(res.status).toBe(200);
      expect(res.body.data.placementStatus).toBe('Placed');

      const profile = await StudentProfile.findOne({ userId: studentUser._id });
      expect(profile.placementStatus).toBe('Placed');
    });

    it('declining the only accepted offer reverts status to Unplaced and restores Criteria eligibility', async () => {
      // 1. Accept offer 1 -> becomes Placed
      await request(app)
        .post(`/api/student/offers/${offer1._id}/accept`)
        .set('Authorization', `Bearer ${studentToken}`);

      let profile = await StudentProfile.findOne({ userId: studentUser._id });
      expect(profile.placementStatus).toBe('Placed');

      // Verify ineligible on Criteria drive
      const ineligRes = await request(app)
        .get(`/api/drives/${criteriaDriveFuture._id}/eligibility`)
        .set('Authorization', `Bearer ${studentToken}`);
      expect(ineligRes.body.data.eligible).toBe(false);

      // 2. Decline offer 1 -> Reverts to Unplaced
      const declineRes = await request(app)
        .post(`/api/student/offers/${offer1._id}/decline`)
        .set('Authorization', `Bearer ${studentToken}`);

      expect(declineRes.status).toBe(200);
      expect(declineRes.body.data.placementStatus).toBe('Unplaced');

      profile = await StudentProfile.findOne({ userId: studentUser._id });
      expect(profile.placementStatus).toBe('Unplaced');
      expect(profile.acceptedOfferId).toBeNull();

      // Verify AuditLog for status reversion
      const revAudit = await AuditLog.findOne({ action: 'PLACEMENT_STATUS_REVERTED_UNPLACED' });
      expect(revAudit).not.toBeNull();

      // 3. Immediately passes eligibility on Criteria drive again!
      const eligRes = await request(app)
        .get(`/api/drives/${criteriaDriveFuture._id}/eligibility`)
        .set('Authorization', `Bearer ${studentToken}`);
      expect(eligRes.body.data.eligible).toBe(true);

      // 4. Can apply to Criteria drive now!
      const applyRes = await request(app)
        .post(`/api/drives/${criteriaDriveFuture._id}/apply`)
        .set('Authorization', `Bearer ${studentToken}`);
      expect(applyRes.status).toBe(201);
    });

    it('rejects declining an already declined offer with 409 Conflict', async () => {
      await request(app)
        .post(`/api/student/offers/${offer1._id}/decline`)
        .set('Authorization', `Bearer ${studentToken}`);

      const res2 = await request(app)
        .post(`/api/student/offers/${offer1._id}/decline`)
        .set('Authorization', `Bearer ${studentToken}`);

      expect(res2.status).toBe(409);
      expect(res2.body.message).toContain('already been declined');
    });

    it('rejects accepting an already declined offer with 409 Conflict', async () => {
      await request(app)
        .post(`/api/student/offers/${offer1._id}/decline`)
        .set('Authorization', `Bearer ${studentToken}`);

      const res2 = await request(app)
        .post(`/api/student/offers/${offer1._id}/accept`)
        .set('Authorization', `Bearer ${studentToken}`);

      expect(res2.status).toBe(409);
      expect(res2.body.message).toContain('Cannot accept an offer that has already been declined');
    });
  });
});
