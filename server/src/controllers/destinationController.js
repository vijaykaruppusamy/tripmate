import mongoose from 'mongoose';
import { Destination } from '../models/Destination.js';
import { Spot } from '../models/Spot.js';
import { Stay } from '../models/Stay.js';
import { AppError } from '../utils/AppError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export const getFeaturedDestinations = asyncHandler(async (_req, res) => {
  const destinations = await Destination.find({ isFeatured: true, isActive: true })
    .sort({ avgRating: -1 })
    .limit(6)
    .lean();

  res.status(200).json({
    success: true,
    data: { destinations },
  });
});

export const listDestinations = asyncHandler(async (req, res) => {
  const { q, category, budgetTier, sort = 'rating' } = req.query;

  const filter = { isActive: true };
  if (q) {
    const regex = new RegExp(escapeRegex(q), 'i');
    filter.$or = [{ name: regex }, { state: regex }, { tagline: regex }];
  }
  if (category && category !== 'all') {
    filter.categories = category;
  }
  if (budgetTier === 'budget') {
    filter['estimatedDailyBudget.budget'] = { $lte: 1600 };
  } else if (budgetTier === 'mid') {
    filter['estimatedDailyBudget.mid'] = { $lte: 3200 };
  }

  let sortStage = { avgRating: -1 };
  if (sort === 'budget_asc') sortStage = { 'estimatedDailyBudget.budget': 1 };
  if (sort === 'budget_desc') sortStage = { 'estimatedDailyBudget.budget': -1 };
  if (sort === 'name') sortStage = { name: 1 };

  const destinations = await Destination.find(filter).sort(sortStage).lean();

  res.status(200).json({
    success: true,
    data: { destinations },
  });
});

export const getDestinationDetails = asyncHandler(async (req, res) => {
  const { slugOrId } = req.params;
  const query = mongoose.isValidObjectId(slugOrId)
    ? { _id: slugOrId, isActive: true }
    : { slug: slugOrId.toLowerCase(), isActive: true };

  const destination = await Destination.findOne(query).lean();
  if (!destination) {
    throw new AppError('Destination not found', 404, 'DESTINATION_NOT_FOUND');
  }

  const [spots, stays] = await Promise.all([
    Spot.find({ destination: destination._id }).sort({ rating: -1 }).lean(),
    Stay.find({ destination: destination._id, isAvailable: true }).sort({ pricePerNight: 1 }).lean(),
  ]);

  res.status(200).json({
    success: true,
    data: {
      destination,
      spots,
      stays,
    },
  });
});
