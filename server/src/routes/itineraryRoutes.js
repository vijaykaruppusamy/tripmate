import { Router } from 'express';
import {
  generateItinerary,
  recalculateItineraryBudget,
} from '../controllers/itineraryController.js';
import { requireDb } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import {
  generateItinerarySchema,
  recalculateItinerarySchema,
} from '../validators/itineraryValidator.js';

const router = Router();

router.post('/generate', validate(generateItinerarySchema), requireDb, generateItinerary);
router.post('/recalculate', validate(recalculateItinerarySchema), recalculateItineraryBudget);

export default router;
