import mongoose from 'mongoose';
import { Booking } from '../models/Booking.js';
import { Destination } from '../models/Destination.js';
import { Review } from '../models/Review.js';
import { Spot } from '../models/Spot.js';
import { Stay } from '../models/Stay.js';
import { TransportOption } from '../models/TransportOption.js';
import { Trip } from '../models/Trip.js';
import { User } from '../models/User.js';
import { AppError } from '../utils/AppError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const getAdminOverview = asyncHandler(async (_req, res) => {
  const [
    usersCount,
    destinations,
    spots,
    stays,
    transports,
    tripsCount,
    bookings,
    reviewsCount,
  ] = await Promise.all([
    User.countDocuments(),
    Destination.find().sort({ createdAt: -1 }).lean(),
    Spot.find().populate('destination', 'name').sort({ createdAt: -1 }).lean(),
    Stay.find().populate('destination', 'name').sort({ createdAt: -1 }).lean(),
    TransportOption.find().populate('toDestination', 'name').sort({ createdAt: -1 }).lean(),
    Trip.countDocuments(),
    Booking.find().populate('user', 'name email').sort({ createdAt: -1 }).limit(20).lean(),
    Review.countDocuments(),
  ]);

  res.status(200).json({
    success: true,
    data: {
      counts: {
        users: usersCount,
        destinations: destinations.length,
        spots: spots.length,
        stays: stays.length,
        transports: transports.length,
        trips: tripsCount,
        bookings: bookings.length,
        reviews: reviewsCount,
      },
      destinations,
      spots,
      stays,
      transports,
      bookings,
    },
  });
});

export const createAdminDestination = asyncHandler(async (req, res) => {
  const destination = await Destination.create(req.body);
  res.status(201).json({ success: true, data: { destination } });
});

export const deleteAdminDestination = asyncHandler(async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    throw new AppError('Invalid destination ID', 400, 'INVALID_ID');
  }
  const dest = await Destination.findByIdAndDelete(req.params.id);
  if (!dest) throw new AppError('Destination not found', 404, 'DESTINATION_NOT_FOUND');

  await Promise.all([
    Spot.deleteMany({ destination: dest._id }),
    Stay.deleteMany({ destination: dest._id }),
    TransportOption.deleteMany({ toDestination: dest._id }),
  ]);

  res.status(200).json({ success: true, data: { deletedId: req.params.id } });
});

export const createAdminStay = asyncHandler(async (req, res) => {
  if (!mongoose.isValidObjectId(req.body.destination)) {
    throw new AppError('Invalid destination ID', 400, 'INVALID_ID');
  }
  const stay = await Stay.create(req.body);
  res.status(201).json({ success: true, data: { stay } });
});

export const deleteAdminStay = asyncHandler(async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    throw new AppError('Invalid stay ID', 400, 'INVALID_ID');
  }
  const deleted = await Stay.findByIdAndDelete(req.params.id);
  if (!deleted) throw new AppError('Stay not found', 404, 'STAY_NOT_FOUND');
  res.status(200).json({ success: true, data: { deletedId: req.params.id } });
});

export const createAdminTransport = asyncHandler(async (req, res) => {
  if (!mongoose.isValidObjectId(req.body.toDestination)) {
    throw new AppError('Invalid toDestination ID', 400, 'INVALID_ID');
  }
  const dest = await Destination.findById(req.body.toDestination).lean();
  if (!dest) throw new AppError('Destination not found', 404, 'DESTINATION_NOT_FOUND');

  const transport = await TransportOption.create({
    ...req.body,
    toCity: dest.name,
    isSamplePrice: true,
  });
  res.status(201).json({ success: true, data: { transport } });
});

export const deleteAdminTransport = asyncHandler(async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    throw new AppError('Invalid transport ID', 400, 'INVALID_ID');
  }
  const deleted = await TransportOption.findByIdAndDelete(req.params.id);
  if (!deleted) throw new AppError('Transport option not found', 404, 'TRANSPORT_NOT_FOUND');
  res.status(200).json({ success: true, data: { deletedId: req.params.id } });
});

export const createAdminSpot = asyncHandler(async (req, res) => {
  if (!mongoose.isValidObjectId(req.body.destination)) {
    throw new AppError('Invalid destination ID', 400, 'INVALID_ID');
  }
  const spot = await Spot.create(req.body);
  res.status(201).json({ success: true, data: { spot } });
});

export const deleteAdminSpot = asyncHandler(async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    throw new AppError('Invalid spot ID', 400, 'INVALID_ID');
  }
  const deleted = await Spot.findByIdAndDelete(req.params.id);
  if (!deleted) throw new AppError('Spot not found', 404, 'SPOT_NOT_FOUND');
  res.status(200).json({ success: true, data: { deletedId: req.params.id } });
});
