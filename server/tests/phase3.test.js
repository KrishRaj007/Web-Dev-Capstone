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
import AuditLog from '../src/models/AuditLog.js';
import { evaluateEligibility } from '../src/services/eligibilityService.js';

let mongoServer;
let recruiterToken, recruiterUser, studentNormalToken, studentNormalUser, studentPlacedToken, studentDebarredToken;
let criteriaDrive, openDrive;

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
  recruiterUser = await User.create({
    name: 'Tech Recruiter',
    email: 'recruiter@tech.com',
    passwordHash: 'hash',
    role: 'recruiter',
  });
  await RecruiterProfile.create({
    userId: recruiterUser._id,
    companyName: 'Tech Innovations',
    designation: 'HR Lead',
    approvalStatus: 'Approved',
  });
  recruiterToken = jwt.sign({ id: recruiterUser._id, role: 'recruiter' }, process.env.JWT_SECRET);

  // 2. Drives (Criteria & Open)
  const futureDate = new Date();
  futureDate.setDate(futureDate.getDate() + 10);

  criteriaDrive = await Drive.create({
    recruiterId: recruiterUser._id,
    companyName: 'Tech Innovations',
    roleTitle: 'Criteria Drive Role',
    ctc: 12.0,
    driveType: 'Criteria',
    minCgpa: 8.0,
    maxBacklogs: 0,
    allowedBranches: ['CSE', 'IT'],
    deadline: futureDate,
    status: 'Open',
  });

  openDrive = await Drive.create({
    recruiterId: recruiterUser._id,
    companyName: 'Tech Innovations',
    roleTitle: 'Open Drive Role',
    ctc: 18.0,
    driveType: 'Open',
    minCgpa: 7.0,
    maxBacklogs: 1,
    allowedBranches: ['CSE', 'ECE'],
    deadline: futureDate,
    status: 'Open',
  });

  // 3. Normal Student (Unplaced, eligible)
  studentNormalUser = await User.create({
    name: 'Normal Candidate',
    email: 'normal@college.edu',
    passwordHash: 'hash',
    role: 'student',
  });
  await StudentProfile.create({
    userId: studentNormalUser._id,
    rollNumber: 'CS2024050',
    branch: 'CSE',
    cgpa: 8.5,
    backlogs: 0,
    isDebarred: false,
    placementStatus: 'Unplaced',
  });
  studentNormalToken = jwt.sign({ id: studentNormalUser._id, role: 'student' }, process.env.JWT_SECRET);

  // 4. Placed Student
  const studentPlacedUser = await User.create({
    name: 'Placed Candidate',
    email: 'placed@college.edu',
    passwordHash: 'hash',
    role: 'student',
  });
  await StudentProfile.create({
    userId: studentPlacedUser._id,
    rollNumber: 'CS2024051',
    branch: 'CSE',
    cgpa: 8.5,
    backlogs: 0,
    isDebarred: false,
    placementStatus: 'Placed',
  });
  studentPlacedToken = jwt.sign({ id: studentPlacedUser._id, role: 'student' }, process.env.JWT_SECRET);

  // 5. Debarred Student
  const studentDebarredUser = await User.create({
    name: 'Debarred Candidate',
    email: 'debarred@college.edu',
    passwordHash: 'hash',
    role: 'student',
  });
  await StudentProfile.create({
    userId: studentDebarredUser._id,
    rollNumber: 'CS2024052',
    branch: 'CSE',
    cgpa: 9.0,
    backlogs: 0,
    isDebarred: true,
    debarReason: 'Disciplinary violation in campus lab',
    placementStatus: 'Placed', // both debarred AND placed
  });
  studentDebarredToken = jwt.sign({ id: studentDebarredUser._id, role: 'student' }, process.env.JWT_SECRET);
});

describe('Phase 3 Test Suite: Eligibility Engine & Application Submission', () => {
  describe('Strict Sequential Check Order in Eligibility Engine', () => {
    it('fails on debarment first when student is both debarred and placed', () => {
      const debarredPlacedStudent = {
        isDebarred: true,
        debarReason: 'Disciplinary code breach',
        placementStatus: 'Placed',
        cgpa: 9.5,
        backlogs: 0,
        branch: 'CSE',
      };

      const result = evaluateEligibility(debarredPlacedStudent, criteriaDrive);
      expect(result.eligible).toBe(false);
      expect(result.reason).toContain('debarred from placement participation');
      expect(result.reason).toContain('Disciplinary code breach');
      // Must NOT fail on placed lock first
      expect(result.reason).not.toContain('single-offer policy');
    });

    it('fails on placed lock before CGPA check for Criteria drive', () => {
      const placedLowCgpaStudent = {
        isDebarred: false,
        placementStatus: 'Placed',
        cgpa: 6.0, // lower than minCgpa (8.0)
        backlogs: 0,
        branch: 'CSE',
      };

      const result = evaluateEligibility(placedLowCgpaStudent, criteriaDrive);
      expect(result.eligible).toBe(false);
      expect(result.reason).toContain('single-offer policy');
      // Must NOT report CGPA failure because placed lock fails earlier
      expect(result.reason).not.toContain('CGPA');
    });

    it('passes placed lock on Open drive and evaluates company CGPA criteria next', () => {
      const placedLowCgpaStudent = {
        isDebarred: false,
        placementStatus: 'Placed',
        cgpa: 6.5, // lower than openDrive minCgpa (7.0)
        backlogs: 0,
        branch: 'CSE',
      };

      const result = evaluateEligibility(placedLowCgpaStudent, openDrive);
      expect(result.eligible).toBe(false);
      // Placed lock is bypassed on Open drives, so it proceeds to check 4 (CGPA)
      expect(result.reason).toContain('CGPA requirement not met');
    });
  });

  describe('Eligibility Check Endpoint (GET /api/drives/:driveId/eligibility)', () => {
    it('returns eligible: true for qualified student', async () => {
      const res = await request(app)
        .get(`/api/drives/${criteriaDrive._id}/eligibility`)
        .set('Authorization', `Bearer ${studentNormalToken}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.eligible).toBe(true);
    });

    it('returns eligible: false with refusal reason for placed student on Criteria drive', async () => {
      const res = await request(app)
        .get(`/api/drives/${criteriaDrive._id}/eligibility`)
        .set('Authorization', `Bearer ${studentPlacedToken}`);

      expect(res.status).toBe(200);
      expect(res.body.data.eligible).toBe(false);
      expect(res.body.data.reason).toContain('single-offer policy');
    });
  });

  describe('Application Submission (POST /api/drives/:driveId/apply)', () => {
    it('blocks placed student from applying to Criteria drive (403 Forbidden)', async () => {
      const res = await request(app)
        .post(`/api/drives/${criteriaDrive._id}/apply`)
        .set('Authorization', `Bearer ${studentPlacedToken}`);

      expect(res.status).toBe(403);
      expect(res.body.message).toContain('single-offer policy');
    });

    it('allows placed student to apply to Open drive and sets wasAlreadyPlacedAtApply snapshot', async () => {
      const res = await request(app)
        .post(`/api/drives/${openDrive._id}/apply`)
        .set('Authorization', `Bearer ${studentPlacedToken}`);

      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.data.status).toBe('Applied');
      expect(res.body.data.wasAlreadyPlacedAtApply).toBe(true);

      // Verify AuditLog record
      const audit = await AuditLog.findOne({
        entityType: 'Application',
        action: 'APPLICATION_SUBMITTED',
      });
      expect(audit).not.toBeNull();
      expect(audit.metadata.wasAlreadyPlacedAtApply).toBe(true);
    });

    it('submits application for normal unplaced student (wasAlreadyPlacedAtApply: false)', async () => {
      const res = await request(app)
        .post(`/api/drives/${criteriaDrive._id}/apply`)
        .set('Authorization', `Bearer ${studentNormalToken}`);

      expect(res.status).toBe(201);
      expect(res.body.data.wasAlreadyPlacedAtApply).toBe(false);
    });

    it('rejects duplicate application with 409 Conflict', async () => {
      // First application succeeds
      await request(app)
        .post(`/api/drives/${criteriaDrive._id}/apply`)
        .set('Authorization', `Bearer ${studentNormalToken}`);

      // Second application fails
      const res2 = await request(app)
        .post(`/api/drives/${criteriaDrive._id}/apply`)
        .set('Authorization', `Bearer ${studentNormalToken}`);

      expect(res2.status).toBe(409);
      expect(res2.body.message).toContain('already applied');
    });

    it('rejects non-student role from applying (403 Forbidden)', async () => {
      const res = await request(app)
        .post(`/api/drives/${criteriaDrive._id}/apply`)
        .set('Authorization', `Bearer ${recruiterToken}`);

      expect(res.status).toBe(403);
    });
  });

  describe('Drive Applicants Roster with "Already Placed" Flag', () => {
    it('marks placed student with alreadyPlaced: true in recruiter applicant list', async () => {
      // Placed student applies to Open drive
      await request(app)
        .post(`/api/drives/${openDrive._id}/apply`)
        .set('Authorization', `Bearer ${studentPlacedToken}`);

      // Normal student applies to Open drive
      await request(app)
        .post(`/api/drives/${openDrive._id}/apply`)
        .set('Authorization', `Bearer ${studentNormalToken}`);

      // Recruiter checks applicant roster
      const res = await request(app)
        .get(`/api/drives/${openDrive._id}/applications`)
        .set('Authorization', `Bearer ${recruiterToken}`);

      expect(res.status).toBe(200);
      expect(res.body.count).toBe(2);

      const placedApplicant = res.body.data.find((a) => a.student.name === 'Placed Candidate');
      const normalApplicant = res.body.data.find((a) => a.student.name === 'Normal Candidate');

      expect(placedApplicant.alreadyPlaced).toBe(true);
      expect(normalApplicant.alreadyPlaced).toBe(false);
    });
  });
});
