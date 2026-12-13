import { Router } from 'express';
import { searchTrips } from '../controllers/searchController.js';
import { requireDb } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { searchSchema } from '../validators/searchValidator.js';

const router = Router();

router.get('/', validate(searchSchema), requireDb, searchTrips);

export default router;
