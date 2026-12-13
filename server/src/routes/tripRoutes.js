import { Router } from 'express';
import {
  addTripExpense,
  addTripPhoto,
  createTrip,
  deleteTrip,
  deleteTripExpense,
  deleteTripPhoto,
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
import { addTripPhotoSchema } from '../validators/uploadValidator.js';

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
router.post('/:id/photos', validate(addTripPhotoSchema), addTripPhoto);
router.delete('/:id/photos/:photoId', deleteTripPhoto);

export default router;
