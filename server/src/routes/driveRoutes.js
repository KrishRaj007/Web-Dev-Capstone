import express from 'express';
import { createDrive, getDrives, getDriveById, updateDrive } from '../controllers/driveController.js';
import { checkEligibility, applyToDrive, getDriveApplicants } from '../controllers/applicationController.js';
import { updateDriveLogistics, markAttendance } from '../controllers/coordinatorController.js';
import { updateApplicationStatus, publishResults, correctOutcome } from '../controllers/recruiterController.js';
import { authenticate, authorizeRoles } from '../middleware/auth.js';
import { requireApprovedRecruiter } from '../middleware/recruiterApprovalGuard.js';
import { validateBody, validateParams } from '../middleware/validate.js';
import { createDriveSchema, updateDriveSchema } from '../validators/driveValidator.js';
import { updateLogisticsSchema, markAttendanceSchema } from '../validators/coordinatorValidator.js';
import { updateApplicationStatusSchema, correctOutcomeSchema } from '../validators/recruiterValidator.js';
import { z } from 'zod';

const router = express.Router();

router.use(authenticate);

const driveIdParamSchema = z.object({
  driveId: z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid drive ID format'),
});

const attendanceParamSchema = z.object({
  driveId: z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid drive ID format'),
  applicationId: z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid application ID format'),
});

// GET /api/drives (Scoped by role)
router.get('/', getDrives);

// GET /api/drives/:driveId/eligibility (Student only)
router.get(
  '/:driveId/eligibility',
  authorizeRoles('student'),
  validateParams(driveIdParamSchema),
  checkEligibility
);

// POST /api/drives/:driveId/apply (Student only)
router.post(
  '/:driveId/apply',
  authorizeRoles('student'),
  validateParams(driveIdParamSchema),
  applyToDrive
);

// GET /api/drives/:driveId/applications (Owning recruiter, coordinator, admin)
router.get(
  '/:driveId/applications',
  authorizeRoles('recruiter', 'coordinator', 'admin'),
  validateParams(driveIdParamSchema),
  getDriveApplicants
);

// PATCH /api/drives/:driveId/applications/:applicationId/status (Owning recruiter only)
router.patch(
  '/:driveId/applications/:applicationId/status',
  authorizeRoles('recruiter'),
  validateParams(attendanceParamSchema),
  validateBody(updateApplicationStatusSchema),
  updateApplicationStatus
);

// POST /api/drives/:driveId/publish-results (Owning recruiter only)
router.post(
  '/:driveId/publish-results',
  authorizeRoles('recruiter'),
  validateParams(driveIdParamSchema),
  publishResults
);

// PATCH /api/drives/:driveId/applications/:applicationId/correct-outcome (Owning recruiter only)
router.patch(
  '/:driveId/applications/:applicationId/correct-outcome',
  authorizeRoles('recruiter'),
  validateParams(attendanceParamSchema),
  validateBody(correctOutcomeSchema),
  correctOutcome
);

// PATCH /api/drives/:driveId/logistics (Coordinator only)
router.patch(
  '/:driveId/logistics',
  authorizeRoles('coordinator'),
  validateParams(driveIdParamSchema),
  validateBody(updateLogisticsSchema),
  updateDriveLogistics
);

// PATCH /api/drives/:driveId/applications/:applicationId/attendance (Coordinator only)
router.patch(
  '/:driveId/applications/:applicationId/attendance',
  authorizeRoles('coordinator'),
  validateParams(attendanceParamSchema),
  validateBody(markAttendanceSchema),
  markAttendance
);

// GET /api/drives/:driveId
router.get('/:driveId', validateParams(driveIdParamSchema), getDriveById);

// POST /api/drives (Recruiter only + Must be Approved)
router.post(
  '/',
  authorizeRoles('recruiter'),
  requireApprovedRecruiter,
  validateBody(createDriveSchema),
  createDrive
);

// PATCH /api/drives/:driveId (Owning recruiter only)
router.patch(
  '/:driveId',
  authorizeRoles('recruiter'),
  validateParams(driveIdParamSchema),
  validateBody(updateDriveSchema),
  updateDrive
);

export default router;
