import mongoose from 'mongoose';
import { Destination } from '../models/Destination.js';
import { User } from '../models/User.js';
import { AppError } from '../utils/AppError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const updateProfile = asyncHandler(async (req, res) => {
  const { name, preferredLanguage, avatarUrl, avatarKey } = req.body;
  if (name !== undefined) req.user.name = name;
  if (preferredLanguage !== undefined) req.user.preferredLanguage = preferredLanguage;
  if (avatarUrl !== undefined) req.user.avatarUrl = avatarUrl;
  if (avatarKey !== undefined) req.user.avatarKey = avatarKey;

  await req.user.save();

  res.status(200).json({
    success: true,
    data: { user: req.user.toSafeJSON() },
  });
});

export const getWishlist = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id)
    .populate('wishlist', 'name slug state tagline coverImage estimatedDailyBudget avgRating')
    .lean();

  res.status(200).json({
    success: true,
    data: { wishlist: user?.wishlist || [] },
  });
});

export const toggleWishlist = asyncHandler(async (req, res) => {
  const { destinationId } = req.params;
  if (!mongoose.isValidObjectId(destinationId)) {
    throw new AppError('Invalid destinationId', 400, 'INVALID_ID');
  }

  const destExists = await Destination.exists({ _id: destinationId, isActive: true });
  if (!destExists) {
    throw new AppError('Destination not found', 404, 'DESTINATION_NOT_FOUND');
  }

  const alreadyIn = req.user.wishlist.some((id) => String(id) === String(destinationId));
  if (alreadyIn) {
    req.user.wishlist = req.user.wishlist.filter((id) => String(id) !== String(destinationId));
  } else {
    req.user.wishlist.push(destinationId);
  }
  await req.user.save();

  res.status(200).json({
    success: true,
    data: {
      wishlisted: !alreadyIn,
      wishlist: req.user.wishlist,
    },
  });
});
