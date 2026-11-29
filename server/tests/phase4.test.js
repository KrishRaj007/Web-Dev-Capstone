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

let mongoServer;
let coordinatorToken, recruiterToken, studentToken;
let driveDoc, applicationDoc;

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

  // 1. Coordinator
  const coordUser = await User.create({
    name: 'Dept Coordinator',
    email: 'coordinator@college.edu',
    passwordHash: 'hash',
    role: 'coordinator',
  });
  coordinatorToken = jwt.sign({ id: coordUser._id, role: 'coordinator' }, process.env.JWT_SECRET);

  // 2. Recruiter
  const recruiterUser = await User.create({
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

  // 3. Student
  const studentUser = await User.create({
    name: 'Candidate Arjun',
    email: 'arjun@college.edu',
    passwordHash: 'hash',
    role: 'student',
  });
  await StudentProfile.create({
    userId: studentUser._id,
    rollNumber: 'CS2024099',
    branch: 'CSE',
    cgpa: 8.9,
    backlogs: 0,
    isDebarred: false,
    placementStatus: 'Unplaced',
  });
  studentToken = jwt.sign({ id: studentUser._id, role: 'student' }, process.env.JWT_SECRET);

  // 4. Drive
  const futureDate = new Date();
  futureDate.setDate(futureDate.getDate() + 7);

  driveDoc = await Drive.create({
    recruiterId: recruiterUser._id,
    companyName: 'Tech Innovations',
    roleTitle: 'Platform Engineer',
    ctc: 15.0,
    driveType: 'Open',
    minCgpa: 7.0,
    maxBacklogs: 0,
    allowedBranches: ['CSE'],
    deadline: futureDate,
    status: 'Open',
  });

  // 5. Application
  applicationDoc = await Application.create({
    driveId: driveDoc._id,
    studentId: studentUser._id,
    status: 'Applied',
    attendance: 'Unmarked',
    wasAlreadyPlacedAtApply: false,
    isLocked: false,
  });
});

describe('Phase 4 Test Suite: Coordinator Logistics & Live Attendance', () => {
  describe('Drive Logistics Management', () => {
    it('allows Coordinator to update venue and schedule notes with AuditLog', async () => {
      const res = await request(app)
        .patch(`/api/drives/${driveDoc._id}/logistics`)
        .set('Authorization', `Bearer ${coordinatorToken}`)
        .send({
          venue: 'Main Auditorium, Block C',
          scheduleNotes: 'Aptitude round starts at 10:00 AM sharp. Bring college ID.',
        });

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.logistics.venue).toBe('Main Auditorium, Block C');
      expect(res.body.data.logistics.scheduleNotes).toContain('Aptitude round starts');

      // Verify AuditLog
      const audit = await AuditLog.findOne({
        entityType: 'Drive',
        action: 'DRIVE_LOGISTICS_UPDATED',
      });
      expect(audit).not.toBeNull();
      expect(audit.actorRole).toBe('coordinator');
      expect(audit.metadata.venue).toBe('Main Auditorium, Block C');
    });

    it('blocks Recruiter and Student from updating drive logistics (403 Forbidden)', async () => {
      const recRes = await request(app)
        .patch(`/api/drives/${driveDoc._id}/logistics`)
        .set('Authorization', `Bearer ${recruiterToken}`)
        .send({ venue: 'Virtual Room 1', scheduleNotes: 'Notes' });

      expect(recRes.status).toBe(403);

      const stuRes = await request(app)
        .patch(`/api/drives/${driveDoc._id}/logistics`)
        .set('Authorization', `Bearer ${studentToken}`)
        .send({ venue: 'Virtual Room 1', scheduleNotes: 'Notes' });

      expect(stuRes.status).toBe(403);
    });

    it('rejects invalid logistics body missing required fields (400 Bad Request)', async () => {
      const res = await request(app)
        .patch(`/api/drives/${driveDoc._id}/logistics`)
        .set('Authorization', `Bearer ${coordinatorToken}`)
        .send({ venue: '' }); // missing scheduleNotes and empty venue

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
    });
  });

  describe('Live Candidate Attendance Marking', () => {
    it('allows Coordinator to mark attendance as Present or Absent with AuditLog', async () => {
      const res = await request(app)
        .patch(`/api/drives/${driveDoc._id}/applications/${applicationDoc._id}/attendance`)
        .set('Authorization', `Bearer ${coordinatorToken}`)
        .send({ attendance: 'Present' });

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.attendance).toBe('Present');

      // Verify AuditLog
      const audit = await AuditLog.findOne({
        entityType: 'Application',
        action: 'ATTENDANCE_MARKED',
      });
      expect(audit).not.toBeNull();
      expect(audit.actorRole).toBe('coordinator');
      expect(audit.metadata.attendance).toBe('Present');

      // Update to Absent
      const res2 = await request(app)
        .patch(`/api/drives/${driveDoc._id}/applications/${applicationDoc._id}/attendance`)
        .set('Authorization', `Bearer ${coordinatorToken}`)
        .send({ attendance: 'Absent' });

      expect(res2.status).toBe(200);
      expect(res2.body.data.attendance).toBe('Absent');
    });

    it('blocks Recruiter and Student from marking attendance (403 Forbidden)', async () => {
      const recRes = await request(app)
        .patch(`/api/drives/${driveDoc._id}/applications/${applicationDoc._id}/attendance`)
        .set('Authorization', `Bearer ${recruiterToken}`)
        .send({ attendance: 'Present' });

      expect(recRes.status).toBe(403);

      const stuRes = await request(app)
        .patch(`/api/drives/${driveDoc._id}/applications/${applicationDoc._id}/attendance`)
        .set('Authorization', `Bearer ${studentToken}`)
        .send({ attendance: 'Present' });

      expect(stuRes.status).toBe(403);
    });

    it('blocks marking attendance on a locked application (409 Conflict)', async () => {
      // Lock the application
      applicationDoc.isLocked = true;
      await applicationDoc.save();

      const res = await request(app)
        .patch(`/api/drives/${driveDoc._id}/applications/${applicationDoc._id}/attendance`)
        .set('Authorization', `Bearer ${coordinatorToken}`)
        .send({ attendance: 'Present' });

      expect(res.status).toBe(409);
      expect(res.body.message).toContain('locked application');
    });

    it('blocks marking attendance on a published drive (409 Conflict)', async () => {
      // Publish the drive
      driveDoc.status = 'Published';
      await driveDoc.save();

      const res = await request(app)
        .patch(`/api/drives/${driveDoc._id}/applications/${applicationDoc._id}/attendance`)
        .set('Authorization', `Bearer ${coordinatorToken}`)
        .send({ attendance: 'Present' });

      expect(res.status).toBe(409);
      expect(res.body.message).toContain('published drive');
    });
  });

  describe('Coordinator Boundary Guardrails', () => {
    it('strictly forbids Coordinator from creating drives or accessing recruiter drive edit routes (403)', async () => {
      const res = await request(app)
        .post('/api/drives')
        .set('Authorization', `Bearer ${coordinatorToken}`)
        .send({
          roleTitle: 'Illegal Coordinator Drive',
          ctc: 10,
          driveType: 'Open',
          allowedBranches: ['CSE'],
          deadline: new Date(Date.now() + 86400000).toISOString(),
        });

      expect(res.status).toBe(403);

      const editRes = await request(app)
        .patch(`/api/drives/${driveDoc._id}`)
        .set('Authorization', `Bearer ${coordinatorToken}`)
        .send({ status: 'Closed' });

      expect(editRes.status).toBe(403);
    });
  });
});
