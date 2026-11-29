import express from 'express';
import {
  listRecruiters,
  reviewRecruiter,
  listCorrectionRequests,
  reviewCorrectionRequest,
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

router.get('/recruiters', listRecruiters);
router.patch(
  '/recruiters/:recruiterProfileId/review',
  validateParams(recruiterIdParamSchema),
  validateBody(reviewRecruiterSchema),
  reviewRecruiter
);

router.get('/corrections', listCorrectionRequests);
router.patch(
  '/corrections/:correctionId/review',
  validateParams(correctionIdParamSchema),
  validateBody(reviewCorrectionSchema),
  reviewCorrectionRequest
);

export default router;
