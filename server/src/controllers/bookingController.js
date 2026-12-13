import crypto from 'node:crypto';
import mongoose from 'mongoose';
import { env } from '../config/env.js';
import { Booking } from '../models/Booking.js';
import { Trip } from '../models/Trip.js';
import {
  createRazorpayTestOrder,
  isRazorpayConfigured,
  verifyRazorpaySignature,
} from '../services/razorpayService.js';
import { AppError } from '../utils/AppError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const getBookingConfig = asyncHandler(async (_req, res) => {
  res.status(200).json({
    success: true,
    data: {
      configured: isRazorpayConfigured(),
      keyId: isRazorpayConfigured() ? env.razorpayKeyId : null,
      isTestMode: true,
    },
  });
});

export const listMyBookings = asyncHandler(async (req, res) => {
  const bookings = await Booking.find({ user: req.user._id })
    .populate('trip', 'title startDate endDate')
    .sort({ createdAt: -1 })
    .lean();

  res.status(200).json({
    success: true,
    data: { bookings },
  });
});

export const createBookingOrder = asyncHandler(async (req, res) => {
  const { tripId } = req.body;
  if (!mongoose.isValidObjectId(tripId)) {
    throw new AppError('Invalid tripId', 400, 'INVALID_ID');
  }

  const trip = await Trip.findOne({ _id: tripId, user: req.user._id })
    .populate('destination', 'name')
    .lean();
  if (!trip) {
    throw new AppError('Trip not found', 404, 'TRIP_NOT_FOUND');
  }

  // Authoritative server-side booking total (transit + stay, or grandTotal fallback)
  const bookableTotal =
    (trip.budgetBreakdown?.transportTotal || 0) + (trip.budgetBreakdown?.stayTotal || 0);
  const amountInr = bookableTotal > 0 ? bookableTotal : trip.budgetBreakdown?.grandTotal || 500;

  const bookingReference = `TM-${new Date().getFullYear()}-${crypto
    .randomInt(100000, 999999)
    .toString()}`;

  const order = await createRazorpayTestOrder({
    amountInr,
    receipt: bookingReference,
    notes: {
      tripId: String(trip._id),
      userId: String(req.user._id),
      mode: 'razorpay_test',
    },
  });

  const booking = await Booking.create({
    user: req.user._id,
    trip: trip._id,
    bookingReference,
    itemsSummary: {
      destinationName: trip.destination?.name || trip.title,
      transportLabel: trip.selectedTransport?.operator
        ? `${trip.selectedTransport.mode?.toUpperCase()} · ${trip.selectedTransport.operator}`
        : 'Not included',
      stayLabel: trip.selectedStay?.name || 'Not included',
      travellers: trip.travellers,
    },
    amountInr,
    currency: 'INR',
    paymentProvider: 'razorpay_test',
    razorpayOrderId: order.id,
    status: 'created',
    isMockTestMode: true,
  });

  res.status(201).json({
    success: true,
    data: {
      booking,
      razorpayOrder: order,
      keyId: env.razorpayKeyId,
    },
  });
});

export const verifyBookingPayment = asyncHandler(async (req, res) => {
  const { bookingId, razorpayOrderId, razorpayPaymentId, razorpaySignature } = req.body;
  if (!mongoose.isValidObjectId(bookingId)) {
    throw new AppError('Invalid bookingId', 400, 'INVALID_ID');
  }

  const booking = await Booking.findOne({ _id: bookingId, user: req.user._id });
  if (!booking) {
    throw new AppError('Booking not found', 404, 'BOOKING_NOT_FOUND');
  }
  if (booking.razorpayOrderId !== razorpayOrderId) {
    throw new AppError('Order ID mismatch', 400, 'ORDER_MISMATCH');
  }

  const isValid = verifyRazorpaySignature({
    orderId: razorpayOrderId,
    paymentId: razorpayPaymentId,
    signature: razorpaySignature,
  });

  if (!isValid) {
    booking.status = 'failed';
    await booking.save();
    throw new AppError('Invalid Razorpay payment signature', 400, 'INVALID_SIGNATURE');
  }

  booking.razorpayPaymentId = razorpayPaymentId;
  booking.razorpaySignature = razorpaySignature;
  booking.status = 'paid';
  await booking.save();

  await Trip.findByIdAndUpdate(booking.trip, { status: 'booked' });

  res.status(200).json({
    success: true,
    data: { booking },
  });
});
