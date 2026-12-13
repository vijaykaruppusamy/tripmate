import mongoose from 'mongoose';
import { Destination } from '../models/Destination.js';
import { Spot } from '../models/Spot.js';
import { Stay } from '../models/Stay.js';
import { TransportOption } from '../models/TransportOption.js';
import { calculateTripBudget } from '../services/budgetService.js';
import { buildDayWiseItinerary } from '../services/itineraryService.js';
import { AppError } from '../utils/AppError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export const generateItinerary = asyncHandler(async (req, res) => {
  const {
    destination: destInput,
    fromCity,
    startDate,
    endDate,
    travellers,
    totalBudget,
    pace,
    transportId,
    stayId,
  } = req.body;

  const query = mongoose.isValidObjectId(destInput)
    ? { _id: destInput, isActive: true }
    : {
        isActive: true,
        $or: [
          { slug: destInput.toLowerCase() },
          { name: new RegExp(`^${escapeRegex(destInput)}`, 'i') },
        ],
      };

  const destination = await Destination.findOne(query).lean();
  if (!destination) {
    throw new AppError(
      `Destination "${destInput}" was not found in our catalog`,
      404,
      'DESTINATION_NOT_FOUND'
    );
  }

  const [spots, stays, allTransports] = await Promise.all([
    Spot.find({ destination: destination._id }).sort({ rating: -1 }).lean(),
    Stay.find({ destination: destination._id, isAvailable: true })
      .sort({ pricePerNight: 1 })
      .lean(),
    TransportOption.find({ toDestination: destination._id }).sort({ samplePrice: 1 }).lean(),
  ]);

  // Filter transports matching origin first if available, else return all options for that destination
  let transports = allTransports;
  if (fromCity) {
    const originMatches = allTransports.filter(
      (item) => item.fromCity.toLowerCase() === fromCity.trim().toLowerCase()
    );
    if (originMatches.length > 0) {
      transports = originMatches;
    }
  }

  const itinerary = buildDayWiseItinerary({
    destination,
    spots,
    stays,
    transports,
    fromCity,
    startDate,
    endDate,
    travellers,
    totalBudget,
    pace,
    preferredTransportId: transportId,
    preferredStayId: stayId,
  });

  res.status(200).json({
    success: true,
    data: {
      itinerary: {
        ...itinerary,
        availableTransports: allTransports,
      },
    },
  });
});

export const recalculateItineraryBudget = asyncHandler(async (req, res) => {
  const result = calculateTripBudget(req.body);
  res.status(200).json({
    success: true,
    data: result,
  });
});
