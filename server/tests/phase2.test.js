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
import AuditLog from '../src/models/AuditLog.js';

let mongoServer;
let adminToken, coordinatorToken, recruiterAToken, recruiterBToken, studentToken;
let recruiterAProfile, recruiterBProfile;

beforeAll(async () => {
  mongoServer = await MongoMemoryReplSet.create({ replSet: { count: 1 } });
  const uri = mongoServer.getUri();
  await mongoose.connect(uri);

  await Promise.all([
    User.init(),
    StudentProfile.init(),
    RecruiterProfile.init(),
    Drive.init(),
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

  // Setup seeded roles
  // 1. Admin
  const adminRes = await User.create({
    name: 'Placement Admin',
    email: 'admin@college.edu',
    passwordHash: 'hash',
    role: 'admin',
  });
  const jwt = (await import('jsonwebtoken')).default;
  adminToken = jwt.sign({ id: adminRes._id, role: 'admin' }, process.env.JWT_SECRET);

  // 2. Coordinator
  const coordRes = await User.create({
    name: 'Dept Coordinator',
    email: 'coord@college.edu',
    passwordHash: 'hash',
    role: 'coordinator',
  });
  coordinatorToken = jwt.sign({ id: coordRes._id, role: 'coordinator' }, process.env.JWT_SECRET);

  // 3. Recruiter A (Pending initially)
  const regARes = await request(app).post('/api/auth/register').send({
    name: 'Recruiter Alpha',
    email: 'alpha@company.com',
    password: 'Password123!',
    role: 'recruiter',
    companyName: 'Alpha Corp',
    designation: 'Hiring Lead',
  });
  recruiterAToken = regARes.body.data.token;
  recruiterAProfile = await RecruiterProfile.findOne({ companyName: 'Alpha Corp' });

  // 4. Recruiter B (Approved)
  const regBRes = await request(app).post('/api/auth/register').send({
    name: 'Recruiter Beta',
    email: 'beta@company.com',
    password: 'Password123!',
    role: 'recruiter',
    companyName: 'Beta Corp',
    designation: 'Tech HR',
  });
  recruiterBToken = regBRes.body.data.token;
  recruiterBProfile = await RecruiterProfile.findOne({ companyName: 'Beta Corp' });

  // 5. Student
  const studentRes = await request(app).post('/api/auth/register').send({
    name: 'Student One',
    email: 'student@college.edu',
    password: 'Password123!',
    role: 'student',
    rollNumber: 'CS2024010',
    branch: 'CSE',
    cgpa: 8.5,
  });
  studentToken = studentRes.body.data.token;
});

describe('Phase 2 Test Suite: Recruiter Onboarding & Drive Lifecycle', () => {
  describe('Admin Recruiter Onboarding Review', () => {
    it('allows Admin to approve a pending recruiter and writes AuditLog', async () => {
      const res = await request(app)
        .patch(`/api/admin/recruiters/${recruiterAProfile._id}/review`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ decision: 'Approved' });

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.approvalStatus).toBe('Approved');

      // Verify DB update
      const updated = await RecruiterProfile.findById(recruiterAProfile._id);
      expect(updated.approvalStatus).toBe('Approved');
      expect(updated.reviewedAt).not.toBeNull();

      // Verify AuditLog
      const audit = await AuditLog.findOne({
        entityType: 'RecruiterProfile',
        action: 'RECRUITER_APPROVED',
      });
      expect(audit).not.toBeNull();
      expect(audit.actorRole).toBe('admin');
    });

    it('blocks Coordinator from reviewing recruiter onboarding (403 Forbidden)', async () => {
      const res = await request(app)
        .patch(`/api/admin/recruiters/${recruiterAProfile._id}/review`)
        .set('Authorization', `Bearer ${coordinatorToken}`)
        .send({ decision: 'Approved' });

      expect(res.status).toBe(403);
      expect(res.body.success).toBe(false);
    });

    it('rejects concurrent review of already reviewed recruiter (409 Conflict)', async () => {
      // First review succeeds
      await request(app)
        .patch(`/api/admin/recruiters/${recruiterAProfile._id}/review`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ decision: 'Approved' });

      // Second review attempts to change decision on non-pending profile
      const res2 = await request(app)
        .patch(`/api/admin/recruiters/${recruiterAProfile._id}/review`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ decision: 'Rejected' });

      expect(res2.status).toBe(409);
      expect(res2.body.message).toContain('no longer pending review');
    });
  });

  describe('Drive Creation Gates', () => {
    it('blocks Pending recruiter from creating a drive (403 Forbidden)', async () => {
      const futureDate = new Date();
      futureDate.setDate(futureDate.getDate() + 10);

      const res = await request(app)
        .post('/api/drives')
        .set('Authorization', `Bearer ${recruiterAToken}`)
        .send({
          roleTitle: 'Software Engineer',
          ctc: 12.5,
          driveType: 'Criteria',
          minCgpa: 7.5,
          maxBacklogs: 0,
          allowedBranches: ['CSE', 'IT'],
          deadline: futureDate.toISOString(),
        });

      expect(res.status).toBe(403);
      expect(res.body.message).toContain('pending');
    });

    it('allows Approved recruiter to create a drive in Draft status with AuditLog', async () => {
      // Admin approves recruiter A first
      await request(app)
        .patch(`/api/admin/recruiters/${recruiterAProfile._id}/review`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ decision: 'Approved' });

      const futureDate = new Date();
      futureDate.setDate(futureDate.getDate() + 14);

      const res = await request(app)
        .post('/api/drives')
        .set('Authorization', `Bearer ${recruiterAToken}`)
        .send({
          roleTitle: 'Backend Developer',
          ctc: 14.0,
          driveType: 'Criteria',
          minCgpa: 8.0,
          maxBacklogs: 0,
          allowedBranches: ['CSE', 'ECE'],
          deadline: futureDate.toISOString(),
        });

      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.data.status).toBe('Draft');
      expect(res.body.data.companyName).toBe('Alpha Corp');

      const audit = await AuditLog.findOne({ entityType: 'Drive', action: 'DRIVE_CREATED' });
      expect(audit).not.toBeNull();
    });
  });

  describe('Drive Status Transitions & Ownership', () => {
    let driveId;

    beforeEach(async () => {
      // Approve recruiter A and create a draft drive
      await request(app)
        .patch(`/api/admin/recruiters/${recruiterAProfile._id}/review`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ decision: 'Approved' });

      const futureDate = new Date();
      futureDate.setDate(futureDate.getDate() + 7);

      const driveRes = await request(app)
        .post('/api/drives')
        .set('Authorization', `Bearer ${recruiterAToken}`)
        .send({
          roleTitle: 'Fullstack Engineer',
          ctc: 16.0,
          driveType: 'Criteria',
          minCgpa: 7.0,
          maxBacklogs: 1,
          allowedBranches: ['CSE'],
          deadline: futureDate.toISOString(),
        });

      driveId = driveRes.body.data._id;
    });

    it('blocks Recruiter B from modifying Recruiter A drive (403 Forbidden)', async () => {
      const res = await request(app)
        .patch(`/api/drives/${driveId}`)
        .set('Authorization', `Bearer ${recruiterBToken}`)
        .send({ roleTitle: 'Hijacked Role' });

      expect(res.status).toBe(403);
      expect(res.body.message).toContain('only update drives that you own');
    });

    it('transitions drive from Draft -> Open -> Closed with AuditLog', async () => {
      // Transition Draft -> Open
      const openRes = await request(app)
        .patch(`/api/drives/${driveId}`)
        .set('Authorization', `Bearer ${recruiterAToken}`)
        .send({ status: 'Open' });

      expect(openRes.status).toBe(200);
      expect(openRes.body.data.status).toBe('Open');

      // Transition Open -> Closed
      const closeRes = await request(app)
        .patch(`/api/drives/${driveId}`)
        .set('Authorization', `Bearer ${recruiterAToken}`)
        .send({ status: 'Closed' });

      expect(closeRes.status).toBe(200);
      expect(closeRes.body.data.status).toBe('Closed');

      // Verify AuditLogs
      const openAudit = await AuditLog.findOne({ action: 'DRIVE_STATUS_OPEN' });
      const closeAudit = await AuditLog.findOne({ action: 'DRIVE_STATUS_CLOSED' });
      expect(openAudit).not.toBeNull();
      expect(closeAudit).not.toBeNull();
    });

    it('rejects invalid backward status transition Closed -> Draft (409 Conflict)', async () => {
      // Move to Open then Closed
      await request(app)
        .patch(`/api/drives/${driveId}`)
        .set('Authorization', `Bearer ${recruiterAToken}`)
        .send({ status: 'Open' });

      await request(app)
        .patch(`/api/drives/${driveId}`)
        .set('Authorization', `Bearer ${recruiterAToken}`)
        .send({ status: 'Closed' });

      // Attempt invalid transition back to Draft
      const res = await request(app)
        .patch(`/api/drives/${driveId}`)
        .set('Authorization', `Bearer ${recruiterAToken}`)
        .send({ status: 'Draft' });

      expect(res.status).toBe(409);
      expect(res.body.message).toContain('Invalid status transition');
    });
  });

  describe('Scoped Drive Listing by Role', () => {
    beforeEach(async () => {
      // Approve both recruiters
      await request(app)
        .patch(`/api/admin/recruiters/${recruiterAProfile._id}/review`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ decision: 'Approved' });

      await request(app)
        .patch(`/api/admin/recruiters/${recruiterBProfile._id}/review`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ decision: 'Approved' });

      const futureDate = new Date();
      futureDate.setDate(futureDate.getDate() + 5);

      // Recruiter A creates a Draft drive and an Open drive
      const d1 = await request(app)
        .post('/api/drives')
        .set('Authorization', `Bearer ${recruiterAToken}`)
        .send({
          roleTitle: 'A Draft Drive',
          ctc: 10,
          driveType: 'Open',
          allowedBranches: ['CSE'],
          deadline: futureDate.toISOString(),
        });

      await request(app)
        .patch(`/api/drives/${d1.body.data._id}`)
        .set('Authorization', `Bearer ${recruiterAToken}`)
        .send({ status: 'Open' });

      await request(app)
        .post('/api/drives')
        .set('Authorization', `Bearer ${recruiterAToken}`)
        .send({
          roleTitle: 'A Second Draft',
          ctc: 12,
          driveType: 'Criteria',
          allowedBranches: ['IT'],
          deadline: futureDate.toISOString(),
        });

      // Recruiter B creates an Open drive
      const d3 = await request(app)
        .post('/api/drives')
        .set('Authorization', `Bearer ${recruiterBToken}`)
        .send({
          roleTitle: 'B Open Drive',
          ctc: 20,
          driveType: 'Criteria',
          allowedBranches: ['CSE'],
          deadline: futureDate.toISOString(),
        });

      await request(app)
        .patch(`/api/drives/${d3.body.data._id}`)
        .set('Authorization', `Bearer ${recruiterBToken}`)
        .send({ status: 'Open' });
    });

    it('recruiter sees only their own drives', async () => {
      const res = await request(app)
        .get('/api/drives')
        .set('Authorization', `Bearer ${recruiterAToken}`);

      expect(res.status).toBe(200);
      expect(res.body.count).toBe(2);
      expect(res.body.data.every((d) => d.companyName === 'Alpha Corp')).toBe(true);
    });

    it('student sees only active Open/Published drives', async () => {
      const res = await request(app)
        .get('/api/drives')
        .set('Authorization', `Bearer ${studentToken}`);

      expect(res.status).toBe(200);
      expect(res.body.count).toBe(2); // The 2 Open drives
      expect(res.body.data.every((d) => ['Open', 'Published'].includes(d.status))).toBe(true);
    });

    it('admin and coordinator see all drives', async () => {
      const adminRes = await request(app)
        .get('/api/drives')
        .set('Authorization', `Bearer ${adminToken}`);

      expect(adminRes.status).toBe(200);
      expect(adminRes.body.count).toBe(3); // All 3 drives

      const coordRes = await request(app)
        .get('/api/drives')
        .set('Authorization', `Bearer ${coordinatorToken}`);

      expect(coordRes.status).toBe(200);
      expect(coordRes.body.count).toBe(3);
    });
  });
});
