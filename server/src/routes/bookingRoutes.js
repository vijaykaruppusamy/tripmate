import { Router } from 'express';
import {
  createBookingOrder,
  getBookingConfig,
  listMyBookings,
  verifyBookingPayment,
} from '../controllers/bookingController.js';
import { requireDb, verifyJWT } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { createBookingOrderSchema, verifyBookingSchema } from '../validators/socialValidator.js';

const router = Router();

router.get('/config', getBookingConfig);
router.get('/', verifyJWT, requireDb, listMyBookings);
router.post('/create-order', validate(createBookingOrderSchema), verifyJWT, requireDb, createBookingOrder);
router.post('/verify', validate(verifyBookingSchema), verifyJWT, requireDb, verifyBookingPayment);

export default router;
