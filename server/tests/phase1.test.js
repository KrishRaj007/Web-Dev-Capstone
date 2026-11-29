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
import AuditLog from '../src/models/AuditLog.js';

let mongoServer;

beforeAll(async () => {
  mongoServer = await MongoMemoryReplSet.create({ replSet: { count: 1 } });
  const uri = mongoServer.getUri();
  await mongoose.connect(uri);

  // Ensure all collections and indexes are fully created to avoid WriteConflict during transactions
  await Promise.all([
    User.init(),
    StudentProfile.init(),
    RecruiterProfile.init(),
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
});

describe('Phase 1 Test Suite', () => {
  describe('User Registration', () => {
    it('successfully registers a student and creates StudentProfile in transaction', async () => {
      const payload = {
        name: 'Arjun Sharma',
        email: 'arjun@college.edu',
        password: 'Password123!',
        role: 'student',
        rollNumber: 'CS2024001',
        branch: 'Computer Science',
        cgpa: 8.75,
        backlogs: 0,
      };

      const res = await request(app).post('/api/auth/register').send(payload);

      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.data.token).toBeDefined();
      expect(res.body.data.user.email).toBe(payload.email);
      expect(res.body.data.user.role).toBe('student');

      // Verify StudentProfile created
      const profile = await StudentProfile.findOne({ rollNumber: 'CS2024001' });
      expect(profile).not.toBeNull();
      expect(profile.branch).toBe('Computer Science');
      expect(profile.cgpa).toBe(8.75);
      expect(profile.placementStatus).toBe('Unplaced');

      // Verify AuditLog record
      const audit = await AuditLog.findOne({ entityType: 'User', action: 'REGISTER' });
      expect(audit).not.toBeNull();
      expect(audit.actorRole).toBe('student');
    });

    it('successfully registers a recruiter and creates RecruiterProfile in transaction', async () => {
      const payload = {
        name: 'Priya Mehta',
        email: 'priya@techcorp.com',
        password: 'Password123!',
        role: 'recruiter',
        companyName: 'TechCorp Solutions',
        designation: 'Lead Technical Recruiter',
      };

      const res = await request(app).post('/api/auth/register').send(payload);

      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.data.user.role).toBe('recruiter');

      // Verify RecruiterProfile created with Pending status
      const profile = await RecruiterProfile.findOne({ companyName: 'TechCorp Solutions' });
      expect(profile).not.toBeNull();
      expect(profile.approvalStatus).toBe('Pending');
      expect(profile.designation).toBe('Lead Technical Recruiter');
    });

    it('rejects registration with invalid Zod payload (400)', async () => {
      const invalidPayload = {
        name: 'A', // too short (<2 chars)
        email: 'not-an-email',
        password: '123', // too short (<8 chars)
        role: 'hacker', // invalid role enum
      };

      const res = await request(app).post('/api/auth/register').send(invalidPayload);

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
      expect(res.body.message).toBeDefined();
    });

    it('rejects duplicate email registration with 409 Conflict', async () => {
      const payload = {
        name: 'Ravi Kumar',
        email: 'duplicate@test.com',
        password: 'Password123!',
        role: 'student',
        rollNumber: 'CS2024002',
        branch: 'IT',
        cgpa: 7.5,
      };

      await request(app).post('/api/auth/register').send(payload);
      const res2 = await request(app).post('/api/auth/register').send(payload);

      expect(res2.status).toBe(409);
      expect(res2.body.success).toBe(false);
    });
  });

  describe('User Login & Authentication', () => {
    beforeEach(async () => {
      await request(app).post('/api/auth/register').send({
        name: 'Test Student',
        email: 'student@test.com',
        password: 'SecurePassword123!',
        role: 'student',
        rollNumber: 'CS2024999',
        branch: 'CSE',
        cgpa: 9.0,
      });
    });

    it('successfully logs in with valid credentials', async () => {
      const res = await request(app).post('/api/auth/login').send({
        email: 'student@test.com',
        password: 'SecurePassword123!',
      });

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.token).toBeDefined();
      expect(res.body.data.user.email).toBe('student@test.com');
    });

    it('rejects login with invalid password (401)', async () => {
      const res = await request(app).post('/api/auth/login').send({
        email: 'student@test.com',
        password: 'WrongPassword!',
      });

      expect(res.status).toBe(401);
      expect(res.body.success).toBe(false);
    });

    it('accesses /api/auth/me with valid Bearer token', async () => {
      const loginRes = await request(app).post('/api/auth/login').send({
        email: 'student@test.com',
        password: 'SecurePassword123!',
      });

      const token = loginRes.body.data.token;

      const meRes = await request(app)
        .get('/api/auth/me')
        .set('Authorization', `Bearer ${token}`);

      expect(meRes.status).toBe(200);
      expect(meRes.body.data.user.email).toBe('student@test.com');
      expect(meRes.body.data.user.passwordHash).toBeUndefined(); // ensure password hash not leaked
    });

    it('blocks access to /api/auth/me without token (401)', async () => {
      const res = await request(app).get('/api/auth/me');
      expect(res.status).toBe(401);
      expect(res.body.success).toBe(false);
    });
  });

  describe('Role-Based Access Control (RBAC)', () => {
    it('blocks student from accessing admin-only endpoint (403)', async () => {
      const reg = await request(app).post('/api/auth/register').send({
        name: 'Normal Student',
        email: 'normal@test.com',
        password: 'Password123!',
        role: 'student',
        rollNumber: 'CS2024100',
        branch: 'ECE',
        cgpa: 8.0,
      });

      const token = reg.body.data.token;

      const res = await request(app)
        .get('/api/test/admin-only')
        .set('Authorization', `Bearer ${token}`);

      expect(res.status).toBe(403);
      expect(res.body.success).toBe(false);
      expect(res.body.message).toContain('Access restricted');
    });
  });

  describe('Error Handling & Information Leak Prevention', () => {
    it('suppresses internal database details and stack traces on 500 error', async () => {
      const res = await request(app).get('/api/test/error-throw');

      expect(res.status).toBe(500);
      expect(res.body.success).toBe(false);
      expect(res.body.message).toBe('Internal server error');
      expect(res.body.stack).toBeUndefined();
      expect(res.text).not.toContain('Simulated database crash');
    });
  });

  describe('AuditLog Immutability Enforcement', () => {
    it('rejects updateOne, findOneAndUpdate, and deleteOne on AuditLog', async () => {
      const user = await User.create({
        name: 'Audit Actor',
        email: 'audit@test.com',
        passwordHash: 'hash',
        role: 'admin',
      });

      const log = await AuditLog.create({
        actorId: user._id,
        actorRole: 'admin',
        action: 'TEST_ACTION',
        entityType: 'User',
        entityId: user._id,
        metadata: { info: 'immutable test' },
      });

      // Attempt updateOne
      await expect(
        AuditLog.updateOne({ _id: log._id }, { action: 'MUTATED_ACTION' })
      ).rejects.toThrow(/AuditLog is immutable/);

      // Attempt findOneAndUpdate
      await expect(
        AuditLog.findOneAndUpdate({ _id: log._id }, { action: 'MUTATED_ACTION' })
      ).rejects.toThrow(/AuditLog is immutable/);

      // Attempt deleteOne
      await expect(
        AuditLog.deleteOne({ _id: log._id })
      ).rejects.toThrow(/AuditLog is immutable/);

      // Verify the log was NOT modified
      const freshLog = await AuditLog.findById(log._id);
      expect(freshLog.action).toBe('TEST_ACTION');
    });
  });
});
