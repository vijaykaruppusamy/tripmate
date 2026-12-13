import mongoose from 'mongoose';
import { Destination } from '../models/Destination.js';
import { Review } from '../models/Review.js';
import { Stay } from '../models/Stay.js';
import { AppError } from '../utils/AppError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

async function recomputeTargetRating(targetType, targetId) {
  const matchField = targetType === 'destination' ? 'destination' : 'stay';
  const stats = await Review.aggregate([
    { $match: { targetType, [matchField]: new mongoose.Types.ObjectId(targetId) } },
    { $group: { _id: null, avg: { $avg: '$rating' }, count: { $sum: 1 } } },
  ]);

  const avgRating = stats[0] ? Math.round(stats[0].avg * 10) / 10 : 4.5;
  const reviewCount = stats[0]?.count || 0;

  if (targetType === 'destination') {
    await Destination.findByIdAndUpdate(targetId, { avgRating, reviewCount });
  } else {
    await Stay.findByIdAndUpdate(targetId, { rating: avgRating, reviewCount });
  }
}

export const listReviews = asyncHandler(async (req, res) => {
  const { destinationId, stayId } = req.query;
  const filter = {};

  if (destinationId) {
    if (!mongoose.isValidObjectId(destinationId)) {
      throw new AppError('Invalid destinationId', 400, 'INVALID_ID');
    }
    filter.targetType = 'destination';
    filter.destination = destinationId;
  } else if (stayId) {
    if (!mongoose.isValidObjectId(stayId)) {
      throw new AppError('Invalid stayId', 400, 'INVALID_ID');
    }
    filter.targetType = 'stay';
    filter.stay = stayId;
  }

  const reviews = await Review.find(filter)
    .populate('user', 'name avatarUrl')
    .sort({ createdAt: -1 })
    .limit(50)
    .lean();

  res.status(200).json({
    success: true,
    data: { reviews },
  });
});

export const createOrUpdateReview = asyncHandler(async (req, res) => {
  const { targetType, destinationId, stayId, rating, title, comment, photos } = req.body;
  const targetId = targetType === 'destination' ? destinationId : stayId;

  if (!mongoose.isValidObjectId(targetId)) {
    throw new AppError(`Invalid ${targetType}Id`, 400, 'INVALID_ID');
  }

  const TargetModel = targetType === 'destination' ? Destination : Stay;
  const exists = await TargetModel.exists({ _id: targetId });
  if (!exists) {
    throw new AppError(`${targetType} not found`, 404, 'TARGET_NOT_FOUND');
  }

  const lookup =
    targetType === 'destination'
      ? { user: req.user._id, targetType, destination: targetId }
      : { user: req.user._id, targetType, stay: targetId };

  const review = await Review.findOneAndUpdate(
    lookup,
    {
      $set: {
        rating,
        title,
        comment,
        photos,
      },
    },
    { upsert: true, new: true, runValidators: true }
  );

  await recomputeTargetRating(targetType, targetId);

  const populated = await Review.findById(review._id).populate('user', 'name avatarUrl').lean();

  res.status(201).json({
    success: true,
    data: { review: populated },
  });
});

export const deleteReview = asyncHandler(async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    throw new AppError('Invalid reviewId', 400, 'INVALID_ID');
  }

  const review = await Review.findById(req.params.id);
  if (!review) {
    throw new AppError('Review not found', 404, 'REVIEW_NOT_FOUND');
  }

  const isOwner = String(review.user) === String(req.user._id);
  if (!isOwner && req.user.role !== 'admin') {
    throw new AppError('You cannot delete another user’s review', 403, 'FORBIDDEN');
  }

  const targetType = review.targetType;
  const targetId = targetType === 'destination' ? review.destination : review.stay;
  await review.deleteOne();
  if (targetId) {
    await recomputeTargetRating(targetType, targetId);
  }

  res.status(200).json({
    success: true,
    data: { deletedId: req.params.id },
  });
});
