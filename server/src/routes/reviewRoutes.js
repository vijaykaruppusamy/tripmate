import { Router } from 'express';
import {
  createOrUpdateReview,
  deleteReview,
  listReviews,
} from '../controllers/reviewController.js';
import { requireDb, verifyJWT } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { createReviewSchema } from '../validators/socialValidator.js';

const router = Router();

router.get('/', requireDb, listReviews);
router.post('/', validate(createReviewSchema), verifyJWT, requireDb, createOrUpdateReview);
router.delete('/:id', verifyJWT, requireDb, deleteReview);

export default router;
