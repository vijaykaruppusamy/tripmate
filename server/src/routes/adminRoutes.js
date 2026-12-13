import { Router } from 'express';
import {
  createAdminDestination,
  createAdminSpot,
  createAdminStay,
  createAdminTransport,
  deleteAdminDestination,
  deleteAdminSpot,
  deleteAdminStay,
  deleteAdminTransport,
  getAdminOverview,
} from '../controllers/adminController.js';
import { requireDb, requireRole, verifyJWT } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import {
  adminDestinationSchema,
  adminSpotSchema,
  adminStaySchema,
  adminTransportSchema,
} from '../validators/socialValidator.js';

const router = Router();

router.use(verifyJWT, requireRole('admin'), requireDb);

router.get('/overview', getAdminOverview);
router.post('/destinations', validate(adminDestinationSchema), createAdminDestination);
router.delete('/destinations/:id', deleteAdminDestination);
router.post('/stays', validate(adminStaySchema), createAdminStay);
router.delete('/stays/:id', deleteAdminStay);
router.post('/transports', validate(adminTransportSchema), createAdminTransport);
router.delete('/transports/:id', deleteAdminTransport);
router.post('/spots', validate(adminSpotSchema), createAdminSpot);
router.delete('/spots/:id', deleteAdminSpot);

export default router;
