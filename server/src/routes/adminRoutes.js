import express from 'express';
import {
  listRecruiters,
  reviewRecruiter,
  listCorrectionRequests,
  reviewCorrectionRequest,
  searchStudents,
  updateStudentDebarment,
  listAuditLogs,
} from '../controllers/adminController.js';
import { authenticate, authorizeRoles } from '../middleware/auth.js';
import { validateBody, validateParams } from '../middleware/validate.js';
import { reviewRecruiterSchema, reviewCorrectionSchema } from '../validators/adminValidator.js';
import { z } from 'zod';

const router = express.Router();

// Strict Admin-only access enforcement
router.use(authenticate, authorizeRoles('admin'));

const recruiterIdParamSchema = z.object({
  recruiterProfileId: z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid recruiter profile ID format'),
});

const correctionIdParamSchema = z.object({
  correctionId: z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid correction ID format'),
});

const studentProfileIdParamSchema = z.object({
  studentProfileId: z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid student profile ID format'),
});

const updateStudentDebarmentSchema = z.object({
  isDebarred: z.boolean(),
  reason: z.string().trim().min(10, 'Provide a reason of at least 10 characters'),
}).strict();

router.get('/recruiters', listRecruiters);
router.patch(
  '/recruiters/:recruiterProfileId/review',
  validateParams(recruiterIdParamSchema),
  validateBody(reviewRecruiterSchema),
  reviewRecruiter
);

router.get('/students', searchStudents);
router.patch(
  '/students/:studentProfileId/debarment',
  validateParams(studentProfileIdParamSchema),
  validateBody(updateStudentDebarmentSchema),
  updateStudentDebarment
);

router.get('/audit-logs', listAuditLogs);

router.get('/corrections', listCorrectionRequests);
router.patch(
  '/corrections/:correctionId/review',
  validateParams(correctionIdParamSchema),
  validateBody(reviewCorrectionSchema),
  reviewCorrectionRequest
);

export default router;
