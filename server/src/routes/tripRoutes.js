import { Router } from 'express';
import {
  addTripExpense,
  createTrip,
  deleteTrip,
  deleteTripExpense,
  getSharedTrip,
  getTripById,
  listMyTrips,
  toggleShareTrip,
  updateTrip,
} from '../controllers/tripController.js';
import { requireDb, verifyJWT } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import {
  addExpenseSchema,
  createTripSchema,
  shareTripSchema,
  updateTripSchema,
} from '../validators/tripValidator.js';

const router = Router();

router.get('/shared/:shareToken', requireDb, getSharedTrip);

router.use(verifyJWT, requireDb);

router.get('/', listMyTrips);
router.post('/', validate(createTripSchema), createTrip);
router.get('/:id', getTripById);
router.patch('/:id', validate(updateTripSchema), updateTrip);
router.delete('/:id', deleteTrip);
router.post('/:id/share', validate(shareTripSchema), toggleShareTrip);
router.post('/:id/expenses', validate(addExpenseSchema), addTripExpense);
router.delete('/:id/expenses/:expenseId', deleteTripExpense);

export default router;
