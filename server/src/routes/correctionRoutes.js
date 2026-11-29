import express from 'express';
import { submitCorrectionRequest } from '../controllers/correctionController.js';
import { authenticate, authorizeRoles } from '../middleware/auth.js';
import { validateBody } from '../middleware/validate.js';
import { createCorrectionSchema } from '../validators/correctionValidator.js';

const router = express.Router();

router.use(authenticate);

// POST /api/corrections (Authorized student, recruiter, or coordinator)
router.post(
  '/',
  authorizeRoles('student', 'recruiter', 'coordinator'),
  validateBody(createCorrectionSchema),
  submitCorrectionRequest
);

export default router;
