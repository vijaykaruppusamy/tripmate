import { Router } from 'express';
import mongoose from 'mongoose';
import { requireDb } from '../middleware/auth.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const router = Router();

/**
 * Returns featured destinations from MongoDB once the catalog is seeded.
 * In Phase 1 (before Destination collection is seeded), returns an empty list cleanly.
 */
router.get(
  '/featured',
  requireDb,
  asyncHandler(async (_req, res) => {
    const collectionExists = mongoose.connection.db
      ? (await mongoose.connection.db.listCollections({ name: 'destinations' }).toArray()).length > 0
      : false;

    if (!collectionExists) {
      return res.status(200).json({
        success: true,
        data: {
          destinations: [],
        },
      });
    }

    const destinations = await mongoose.connection.db
      .collection('destinations')
      .find({ isFeatured: true, isActive: { $ne: false } })
      .limit(6)
      .toArray();

    return res.status(200).json({
      success: true,
      data: {
        destinations,
      },
    });
  })
);

export default router;
