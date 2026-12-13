import { Router } from 'express';
import { getWishlist, toggleWishlist, updateProfile } from '../controllers/userController.js';
import { requireDb, verifyJWT } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { updateProfileSchema } from '../validators/socialValidator.js';

const router = Router();

router.patch('/me', validate(updateProfileSchema), verifyJWT, requireDb, updateProfile);
router.get('/wishlist', verifyJWT, requireDb, getWishlist);
router.post('/wishlist/:destinationId', verifyJWT, requireDb, toggleWishlist);

export default router;
