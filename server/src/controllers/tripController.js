import crypto from 'node:crypto';
import mongoose from 'mongoose';
import { Destination } from '../models/Destination.js';
import { Trip } from '../models/Trip.js';
import { calculateExpenseSplit } from '../services/budgetService.js';
import { AppError } from '../utils/AppError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

function ensureValidId(id, label = 'ID') {
  if (!mongoose.isValidObjectId(id)) {
    throw new AppError(`Invalid ${label}`, 400, 'INVALID_ID');
  }
}

function enrichTripWithSplit(tripObj) {
  const split = calculateExpenseSplit({
    participants: tripObj.participants || [],
    expenses: tripObj.expenses || [],
  });
  return {
    ...tripObj,
    expenseSplit: split,
  };
}

export const createTrip = asyncHandler(async (req, res) => {
  const body = req.body;
  ensureValidId(body.destinationId, 'destinationId');

  const destination = await Destination.findById(body.destinationId).lean();
  if (!destination) {
    throw new AppError('Destination not found', 404, 'DESTINATION_NOT_FOUND');
  }

  const defaultParticipants =
    body.participants && body.participants.length > 0
      ? body.participants
      : [
          { name: req.user.name || 'You', email: req.user.email },
          ...(body.travellers > 1
            ? Array.from({ length: body.travellers - 1 }, (_, i) => ({
                name: `Friend ${i + 2}`,
                email: '',
              }))
            : []),
        ];

  const selectedTransport = body.selectedTransport
    ? {
        optionId: body.selectedTransport._id || body.selectedTransport.optionId,
        mode: body.selectedTransport.mode,
        operator: body.selectedTransport.operator,
        fromCity: body.selectedTransport.fromCity,
        toCity: body.selectedTransport.toCity,
        unitPrice: body.selectedTransport.samplePrice ?? body.selectedTransport.unitPrice ?? 0,
        totalCost:
          (body.selectedTransport.samplePrice ?? body.selectedTransport.unitPrice ?? 0) *
          body.travellers,
        isSamplePrice: true,
      }
    : undefined;

  const selectedStay = body.selectedStay
    ? {
        stayId: body.selectedStay._id || body.selectedStay.stayId,
        name: body.selectedStay.name,
        type: body.selectedStay.type,
        pricePerNight: body.selectedStay.pricePerNight,
        maxGuestsPerRoom: body.selectedStay.maxGuestsPerRoom || 2,
        nights: body.nights,
        rooms: Math.max(
          1,
          Math.ceil(body.travellers / (body.selectedStay.maxGuestsPerRoom || 2))
        ),
        totalCost:
          body.selectedStay.pricePerNight *
          body.nights *
          Math.max(1, Math.ceil(body.travellers / (body.selectedStay.maxGuestsPerRoom || 2))),
        coordinates: body.selectedStay.coordinates,
      }
    : undefined;

  const trip = await Trip.create({
    user: req.user._id,
    title: body.title,
    fromCity: body.fromCity,
    destination: destination._id,
    startDate: body.startDate,
    endDate: body.endDate,
    nights: body.nights,
    travellers: body.travellers,
    totalBudget: body.totalBudget,
    budgetTier: body.budgetTier,
    selectedTransport,
    selectedStay,
    days: body.days,
    budgetBreakdown: body.budgetBreakdown,
    participants: defaultParticipants,
  });

  const populated = await Trip.findById(trip._id)
    .populate('destination', 'name slug state coordinates coverImage')
    .lean();

  res.status(201).json({
    success: true,
    data: { trip: enrichTripWithSplit(populated) },
  });
});

export const listMyTrips = asyncHandler(async (req, res) => {
  const trips = await Trip.find({ user: req.user._id })
    .populate('destination', 'name slug state coordinates coverImage')
    .sort({ createdAt: -1 })
    .lean();

  res.status(200).json({
    success: true,
    data: { trips: trips.map(enrichTripWithSplit) },
  });
});

export const getTripById = asyncHandler(async (req, res) => {
  ensureValidId(req.params.id, 'tripId');
  const trip = await Trip.findOne({ _id: req.params.id, user: req.user._id })
    .populate('destination', 'name slug state coordinates coverImage')
    .lean();

  if (!trip) {
    throw new AppError('Trip not found', 404, 'TRIP_NOT_FOUND');
  }

  res.status(200).json({
    success: true,
    data: { trip: enrichTripWithSplit(trip) },
  });
});

export const getSharedTrip = asyncHandler(async (req, res) => {
  const trip = await Trip.findOne({
    shareToken: req.params.shareToken,
    isPublic: true,
  })
    .populate('destination', 'name slug state coordinates coverImage')
    .populate('user', 'name')
    .lean();

  if (!trip) {
    throw new AppError('Shared trip link is invalid or private', 404, 'SHARED_TRIP_NOT_FOUND');
  }

  res.status(200).json({
    success: true,
    data: { trip: enrichTripWithSplit(trip) },
  });
});

export const updateTrip = asyncHandler(async (req, res) => {
  ensureValidId(req.params.id, 'tripId');
  const trip = await Trip.findOne({ _id: req.params.id, user: req.user._id });
  if (!trip) {
    throw new AppError('Trip not found', 404, 'TRIP_NOT_FOUND');
  }

  const { title, status, days, budgetBreakdown, participants } = req.body;
  if (title !== undefined) trip.title = title;
  if (status !== undefined) trip.status = status;
  if (days !== undefined) trip.days = days;
  if (budgetBreakdown !== undefined) trip.budgetBreakdown = budgetBreakdown;
  if (participants !== undefined) trip.participants = participants;

  await trip.save();
  const populated = await Trip.findById(trip._id)
    .populate('destination', 'name slug state coordinates coverImage')
    .lean();

  res.status(200).json({
    success: true,
    data: { trip: enrichTripWithSplit(populated) },
  });
});

export const toggleShareTrip = asyncHandler(async (req, res) => {
  ensureValidId(req.params.id, 'tripId');
  const trip = await Trip.findOne({ _id: req.params.id, user: req.user._id });
  if (!trip) {
    throw new AppError('Trip not found', 404, 'TRIP_NOT_FOUND');
  }

  const nextPublic = req.body.isPublic !== undefined ? req.body.isPublic : !trip.isPublic;
  if (nextPublic && !trip.shareToken) {
    trip.shareToken = crypto.randomBytes(8).toString('hex');
  }
  trip.isPublic = nextPublic;
  await trip.save();

  res.status(200).json({
    success: true,
    data: {
      isPublic: trip.isPublic,
      shareToken: trip.shareToken,
    },
  });
});

export const addTripExpense = asyncHandler(async (req, res) => {
  ensureValidId(req.params.id, 'tripId');
  const trip = await Trip.findOne({ _id: req.params.id, user: req.user._id });
  if (!trip) {
    throw new AppError('Trip not found', 404, 'TRIP_NOT_FOUND');
  }

  trip.expenses.push({
    title: req.body.title,
    amount: req.body.amount,
    category: req.body.category,
    paidBy: req.body.paidBy,
    splitAmong: req.body.splitAmong,
    date: req.body.date ? new Date(req.body.date) : new Date(),
  });

  await trip.save();
  const populated = await Trip.findById(trip._id)
    .populate('destination', 'name slug state coordinates coverImage')
    .lean();

  res.status(201).json({
    success: true,
    data: { trip: enrichTripWithSplit(populated) },
  });
});

export const deleteTripExpense = asyncHandler(async (req, res) => {
  ensureValidId(req.params.id, 'tripId');
  const trip = await Trip.findOne({ _id: req.params.id, user: req.user._id });
  if (!trip) {
    throw new AppError('Trip not found', 404, 'TRIP_NOT_FOUND');
  }

  trip.expenses = trip.expenses.filter(
    (exp) => String(exp._id) !== String(req.params.expenseId)
  );
  await trip.save();

  const populated = await Trip.findById(trip._id)
    .populate('destination', 'name slug state coordinates coverImage')
    .lean();

  res.status(200).json({
    success: true,
    data: { trip: enrichTripWithSplit(populated) },
  });
});

export const deleteTrip = asyncHandler(async (req, res) => {
  ensureValidId(req.params.id, 'tripId');
  const deleted = await Trip.findOneAndDelete({ _id: req.params.id, user: req.user._id });
  if (!deleted) {
    throw new AppError('Trip not found', 404, 'TRIP_NOT_FOUND');
  }

  res.status(200).json({
    success: true,
    data: { deletedId: req.params.id },
  });
});

export const addTripPhoto = asyncHandler(async (req, res) => {
  ensureValidId(req.params.id, 'tripId');
  const trip = await Trip.findOne({ _id: req.params.id, user: req.user._id });
  if (!trip) {
    throw new AppError('Trip not found', 404, 'TRIP_NOT_FOUND');
  }

  trip.photos.push({
    url: req.body.url,
    s3Key: req.body.s3Key,
    caption: req.body.caption || '',
  });
  await trip.save();

  const populated = await Trip.findById(trip._id)
    .populate('destination', 'name slug state coordinates coverImage')
    .lean();

  res.status(201).json({
    success: true,
    data: { trip: enrichTripWithSplit(populated) },
  });
});

export const deleteTripPhoto = asyncHandler(async (req, res) => {
  ensureValidId(req.params.id, 'tripId');
  const trip = await Trip.findOne({ _id: req.params.id, user: req.user._id });
  if (!trip) {
    throw new AppError('Trip not found', 404, 'TRIP_NOT_FOUND');
  }

  trip.photos = trip.photos.filter(
    (photo) => String(photo._id) !== String(req.params.photoId)
  );
  await trip.save();

  const populated = await Trip.findById(trip._id)
    .populate('destination', 'name slug state coordinates coverImage')
    .lean();

  res.status(200).json({
    success: true,
    data: { trip: enrichTripWithSplit(populated) },
  });
});
