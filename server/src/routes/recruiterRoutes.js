import express from 'express';
import { authenticate, authorizeRoles } from '../middleware/auth.js';
import { getMyRecruiterProfile, listMyUnlockedCorrections } from '../controllers/recruiterController.js';

const router = express.Router();

router.use(authenticate, authorizeRoles('recruiter'));
router.get('/profile', getMyRecruiterProfile);
router.get('/corrections/unlocked', listMyUnlockedCorrections);

export default router;
