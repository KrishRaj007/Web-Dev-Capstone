import express from 'express';
import { getMyOffers, acceptOffer, declineOffer, getMyProfile } from '../controllers/studentController.js';
import { authenticate, authorizeRoles } from '../middleware/auth.js';
import { validateParams } from '../middleware/validate.js';
import { z } from 'zod';
import { getMyApplications } from '../controllers/applicationController.js';

const router = express.Router();

router.use(authenticate, authorizeRoles('student'));

const offerIdParamSchema = z.object({
  offerId: z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid offer ID format'),
});

router.get('/profile', getMyProfile);
router.get('/applications', getMyApplications);

// GET /api/student/offers
router.get('/offers', getMyOffers);

// POST /api/student/offers/:offerId/accept
router.post('/offers/:offerId/accept', validateParams(offerIdParamSchema), acceptOffer);

// POST /api/student/offers/:offerId/decline
router.post('/offers/:offerId/decline', validateParams(offerIdParamSchema), declineOffer);

export default router;
