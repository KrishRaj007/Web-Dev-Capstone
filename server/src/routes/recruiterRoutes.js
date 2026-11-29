import express from 'express';
import { authenticate, authorizeRoles } from '../middleware/auth.js';
import { getMyRecruiterProfile } from '../controllers/recruiterController.js';

const router = express.Router();

router.use(authenticate, authorizeRoles('recruiter'));
router.get('/profile', getMyRecruiterProfile);

export default router;
