import { Router } from 'express';
import {
  getDestinationDetails,
  getFeaturedDestinations,
  listDestinations,
} from '../controllers/destinationController.js';
import { requireDb } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { listDestinationsSchema } from '../validators/searchValidator.js';

const router = Router();

router.get('/featured', requireDb, getFeaturedDestinations);
router.get('/', validate(listDestinationsSchema), requireDb, listDestinations);
router.get('/:slugOrId', requireDb, getDestinationDetails);

export default router;
