import express from 'express';
import { listRecruiters, reviewRecruiter } from '../controllers/adminController.js';
import { authenticate, authorizeRoles } from '../middleware/auth.js';
import { validateBody, validateParams } from '../middleware/validate.js';
import { reviewRecruiterSchema } from '../validators/adminValidator.js';
import { z } from 'zod';

const router = express.Router();

// Strict Admin-only access enforcement
router.use(authenticate, authorizeRoles('admin'));

const recruiterIdParamSchema = z.object({
  recruiterProfileId: z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid recruiter profile ID format'),
});

router.get('/recruiters', listRecruiters);
router.patch(
  '/recruiters/:recruiterProfileId/review',
  validateParams(recruiterIdParamSchema),
  validateBody(reviewRecruiterSchema),
  reviewRecruiter
);

export default router;
