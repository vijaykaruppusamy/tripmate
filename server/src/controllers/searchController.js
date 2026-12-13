import { Destination } from '../models/Destination.js';
import { Spot } from '../models/Spot.js';
import { Stay } from '../models/Stay.js';
import { TransportOption } from '../models/TransportOption.js';
import { asyncHandler } from '../utils/asyncHandler.js';

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function computeNights(startDate, endDate) {
  if (!startDate || !endDate) return 2;
  const start = new Date(startDate);
  const end = new Date(endDate);
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) return 2;
  const diffDays = Math.round((end - start) / (1000 * 60 * 60 * 24));
  return Math.max(1, Math.min(diffDays, 30));
}

export const searchTrips = asyncHandler(async (req, res) => {
  const {
    from,
    to,
    startDate,
    endDate,
    travellers,
    budget,
    mode,
    stayType,
    maxStayPrice,
    minRating,
    amenities,
    spotCategory,
    sortBy,
  } = req.query;

  const nights = computeNights(startDate, endDate);

  // Resolve target destination(s)
  let destination = null;
  let matchedDestinations = [];

  if (to) {
    const safeRegex = new RegExp(escapeRegex(to), 'i');
    matchedDestinations = await Destination.find({
      isActive: true,
      $or: [{ slug: to.toLowerCase() }, { name: safeRegex }, { state: safeRegex }],
    })
      .sort({ avgRating: -1 })
      .lean();
    destination = matchedDestinations[0] || null;
  } else {
    matchedDestinations = await Destination.find({ isActive: true })
      .sort({ isFeatured: -1, avgRating: -1 })
      .limit(6)
      .lean();
  }

  // If user searched a destination name that doesn't exist in DB, return clean empty result
  if (to && !destination) {
    const availableDestinations = await Destination.find({ isActive: true })
      .select('name slug state tagline coverImage estimatedDailyBudget avgRating')
      .sort({ avgRating: -1 })
      .lean();

    return res.status(200).json({
      success: true,
      data: {
        query: { from: from || '', to, startDate, endDate, travellers, budget, nights },
        destination: null,
        matchedDestinations: [],
        availableDestinations,
        transportOptions: [],
        alternativeTransports: [],
        stays: [],
        spots: [],
        meta: {
          priceDisclaimer: 'Bus, train and flight fares shown are seeded sample prices.',
        },
      },
    });
  }

  const destIds = destination
    ? [destination._id]
    : matchedDestinations.map((item) => item._id);

  // 1. Transport filter & sort
  const baseTransportFilter = {
    toDestination: { $in: destIds },
    ...(mode !== 'all' ? { mode } : {}),
  };

  let transportSort = { samplePrice: 1 };
  if (sortBy === 'price_desc') transportSort = { samplePrice: -1 };
  if (sortBy === 'duration_asc') transportSort = { durationMins: 1 };

  let transportOptions = [];
  let alternativeTransports = [];

  if (from) {
    const fromRegex = new RegExp(`^${escapeRegex(from)}$`, 'i');
    transportOptions = await TransportOption.find({
      ...baseTransportFilter,
      fromCity: fromRegex,
    })
      .populate('toDestination', 'name slug state')
      .sort(transportSort)
      .lean();

    if (transportOptions.length === 0) {
      alternativeTransports = await TransportOption.find(baseTransportFilter)
        .populate('toDestination', 'name slug state')
        .sort(transportSort)
        .limit(8)
        .lean();
    }
  } else {
    transportOptions = await TransportOption.find(baseTransportFilter)
      .populate('toDestination', 'name slug state')
      .sort(transportSort)
      .lean();
  }

  // 2. Stay filter & sort
  const stayFilter = {
    destination: { $in: destIds },
    isAvailable: true,
    ...(stayType !== 'all' ? { type: stayType } : {}),
    ...(maxStayPrice !== undefined ? { pricePerNight: { $lte: maxStayPrice } } : {}),
    ...(minRating !== undefined ? { rating: { $gte: minRating } } : {}),
  };

  if (amenities) {
    const requestedAmenities = amenities
      .split(',')
      .map((item) => item.trim())
      .filter(Boolean);
    if (requestedAmenities.length > 0) {
      stayFilter.amenities = {
        $all: requestedAmenities.map((item) => new RegExp(`^${escapeRegex(item)}$`, 'i')),
      };
    }
  }

  let staySort = { rating: -1, pricePerNight: 1 };
  if (sortBy === 'price_asc') staySort = { pricePerNight: 1 };
  if (sortBy === 'price_desc') staySort = { pricePerNight: -1 };
  if (sortBy === 'rating_desc') staySort = { rating: -1 };

  const stays = await Stay.find(stayFilter)
    .populate('destination', 'name slug state')
    .sort(staySort)
    .lean();

  // 3. Spot filter & sort
  const spotFilter = {
    destination: { $in: destIds },
    ...(spotCategory !== 'all' ? { category: spotCategory } : {}),
  };
  const spots = await Spot.find(spotFilter).sort({ rating: -1, entryFee: 1 }).lean();

  res.status(200).json({
    success: true,
    data: {
      query: {
        from: from || '',
        to: to || '',
        startDate: startDate || '',
        endDate: endDate || '',
        travellers,
        budget,
        nights,
        perPersonBudget: Math.round(budget / travellers),
      },
      destination,
      matchedDestinations,
      transportOptions,
      alternativeTransports,
      stays,
      spots,
      meta: {
        priceDisclaimer: 'Bus, train and flight fares shown are seeded sample prices.',
      },
    },
  });
});
