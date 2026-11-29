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
let recruiterAToken, recruiterBToken, coordinatorToken;
let driveDoc, appSelected, appRejected, appPending;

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

  // 1. Recruiter A (Owner)
  const recruiterA = await User.create({
    name: 'Primary Recruiter',
    email: 'primary@corp.com',
    passwordHash: 'hash',
    role: 'recruiter',
  });
  await RecruiterProfile.create({
    userId: recruiterA._id,
    companyName: 'Primary Tech',
    designation: 'Director HR',
    approvalStatus: 'Approved',
  });
  recruiterAToken = jwt.sign({ id: recruiterA._id, role: 'recruiter' }, process.env.JWT_SECRET);

  // 2. Recruiter B (Different Recruiter)
  const recruiterB = await User.create({
    name: 'Secondary Recruiter',
    email: 'other@corp.com',
    passwordHash: 'hash',
    role: 'recruiter',
  });
  await RecruiterProfile.create({
    userId: recruiterB._id,
    companyName: 'Other Corp',
    designation: 'HR Lead',
    approvalStatus: 'Approved',
  });
  recruiterBToken = jwt.sign({ id: recruiterB._id, role: 'recruiter' }, process.env.JWT_SECRET);

  // 3. Coordinator
  const coordUser = await User.create({
    name: 'Dept Coordinator',
    email: 'coordinator@college.edu',
    passwordHash: 'hash',
    role: 'coordinator',
  });
  coordinatorToken = jwt.sign({ id: coordUser._id, role: 'coordinator' }, process.env.JWT_SECRET);

  // 4. Drive owned by Recruiter A
  const futureDate = new Date();
  futureDate.setDate(futureDate.getDate() + 5);

  driveDoc = await Drive.create({
    recruiterId: recruiterA._id,
    companyName: 'Primary Tech',
    roleTitle: 'Systems Architect',
    ctc: 24.0,
    driveType: 'Criteria',
    minCgpa: 8.0,
    maxBacklogs: 0,
    allowedBranches: ['CSE'],
    deadline: futureDate,
    status: 'Open',
  });

  // 5. Students & Applications
  const s1 = await User.create({ name: 'Candidate One', email: 'c1@test.com', passwordHash: 'hash', role: 'student' });
  const s2 = await User.create({ name: 'Candidate Two', email: 'c2@test.com', passwordHash: 'hash', role: 'student' });
  const s3 = await User.create({ name: 'Candidate Three', email: 'c3@test.com', passwordHash: 'hash', role: 'student' });

  appSelected = await Application.create({
    driveId: driveDoc._id,
    studentId: s1._id,
    status: 'Applied',
    isLocked: false,
  });

  appRejected = await Application.create({
    driveId: driveDoc._id,
    studentId: s2._id,
    status: 'Applied',
    isLocked: false,
  });

  appPending = await Application.create({
    driveId: driveDoc._id,
    studentId: s3._id,
    status: 'Applied', // will remain Applied and auto-become Rejected on publish
    isLocked: false,
  });
});

describe('Phase 5 Test Suite: Shortlisting, Results Publishing & Hard Locking', () => {
  describe('Candidate Status Progression by Owning Recruiter', () => {
    it('allows owning recruiter to update candidate status with AuditLog', async () => {
      const res = await request(app)
        .patch(`/api/drives/${driveDoc._id}/applications/${appSelected._id}/status`)
        .set('Authorization', `Bearer ${recruiterAToken}`)
        .send({ status: 'Shortlisted' });

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.status).toBe('Shortlisted');

      // Update to Selected
      const res2 = await request(app)
        .patch(`/api/drives/${driveDoc._id}/applications/${appSelected._id}/status`)
        .set('Authorization', `Bearer ${recruiterAToken}`)
        .send({ status: 'Selected' });

      expect(res2.status).toBe(200);
      expect(res2.body.data.status).toBe('Selected');

      // Verify AuditLog
      const audit = await AuditLog.findOne({
        entityType: 'Application',
        action: 'APPLICATION_STATUS_UPDATED',
        'metadata.newStatus': 'Selected',
      });
      expect(audit).not.toBeNull();
    });

    it('blocks non-owning recruiter from updating candidate status (403 Forbidden)', async () => {
      const res = await request(app)
        .patch(`/api/drives/${driveDoc._id}/applications/${appSelected._id}/status`)
        .set('Authorization', `Bearer ${recruiterBToken}`)
        .send({ status: 'Shortlisted' });

      expect(res.status).toBe(403);
      expect(res.body.message).toContain('only update candidate statuses for your own placement drives');
    });

    it('blocks Coordinator from updating candidate status (403 Forbidden)', async () => {
      const res = await request(app)
        .patch(`/api/drives/${driveDoc._id}/applications/${appSelected._id}/status`)
        .set('Authorization', `Bearer ${coordinatorToken}`)
        .send({ status: 'Selected' });

      expect(res.status).toBe(403);
    });
  });

  describe('Atomic Result Publishing & Hard Locking', () => {
    beforeEach(async () => {
      // Mark candidate 1 as Selected and candidate 2 as Rejected
      await request(app)
        .patch(`/api/drives/${driveDoc._id}/applications/${appSelected._id}/status`)
        .set('Authorization', `Bearer ${recruiterAToken}`)
        .send({ status: 'Selected' });

      await request(app)
        .patch(`/api/drives/${driveDoc._id}/applications/${appRejected._id}/status`)
        .set('Authorization', `Bearer ${recruiterAToken}`)
        .send({ status: 'Rejected' });
    });

    it('publishes drive results, locks all applications, creates offers, and logs audit', async () => {
      const res = await request(app)
        .post(`/api/drives/${driveDoc._id}/publish-results`)
        .set('Authorization', `Bearer ${recruiterAToken}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.status).toBe('Published');
      expect(res.body.data.selectedCount).toBe(1);
      expect(res.body.data.rejectedCount).toBe(2); // Candidate 2 + un-evaluated Candidate 3

      // Verify Drive in DB is Published
      const freshDrive = await Drive.findById(driveDoc._id);
      expect(freshDrive.status).toBe('Published');

      // Verify all applications are locked
      const allApps = await Application.find({ driveId: driveDoc._id });
      expect(allApps.every((a) => a.isLocked === true)).toBe(true);

      // Verify pending candidate auto-rejected
      const pendingApp = allApps.find((a) => a._id.toString() === appPending._id.toString());
      expect(pendingApp.status).toBe('Rejected');

      // Verify Offer document created for Selected candidate
      const offer = await Offer.findOne({ driveId: driveDoc._id, applicationId: appSelected._id });
      expect(offer).not.toBeNull();
      expect(offer.status).toBe('Pending');
      expect(offer.studentId.toString()).toBe(appSelected.studentId.toString());

      // Verify Notifications created for all 3 applicants
      const notifications = await Notification.find({ relatedEntityId: driveDoc._id });
      expect(notifications.length).toBe(3);

      // Verify master AuditLog entry
      const audit = await AuditLog.findOne({
        entityType: 'Drive',
        action: 'PUBLISH_RESULTS',
      });
      expect(audit).not.toBeNull();
      expect(audit.metadata.selectedCount).toBe(1);
      expect(audit.metadata.rejectedCount).toBe(2);
    });

    it('rejects post-publish outcome modification with 409 Conflict', async () => {
      // Publish results first
      await request(app)
        .post(`/api/drives/${driveDoc._id}/publish-results`)
        .set('Authorization', `Bearer ${recruiterAToken}`);

      // Attempt to modify status on published drive / locked application
      const res = await request(app)
        .patch(`/api/drives/${driveDoc._id}/applications/${appSelected._id}/status`)
        .set('Authorization', `Bearer ${recruiterAToken}`)
        .send({ status: 'Rejected' });

      expect(res.status).toBe(409);
      expect(res.body.message).toContain('published');
    });

    it('rejects duplicate second publish request with 409 Conflict', async () => {
      // First publish succeeds
      const res1 = await request(app)
        .post(`/api/drives/${driveDoc._id}/publish-results`)
        .set('Authorization', `Bearer ${recruiterAToken}`);
      expect(res1.status).toBe(200);

      // Second publish fails
      const res2 = await request(app)
        .post(`/api/drives/${driveDoc._id}/publish-results`)
        .set('Authorization', `Bearer ${recruiterAToken}`);
      expect(res2.status).toBe(409);
      expect(res2.body.message).toContain('already published');
    });

    it('blocks non-owning recruiter from publishing results (403 Forbidden)', async () => {
      const res = await request(app)
        .post(`/api/drives/${driveDoc._id}/publish-results`)
        .set('Authorization', `Bearer ${recruiterBToken}`);

      expect(res.status).toBe(403);
      expect(res.body.message).toContain('Only the owning recruiter');
    });
  });
});
