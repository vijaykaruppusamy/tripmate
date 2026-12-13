import mongoose from 'mongoose';

const reviewSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    targetType: {
      type: String,
      enum: ['destination', 'stay'],
      required: true,
    },
    destination: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Destination',
      index: true,
    },
    stay: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Stay',
      index: true,
    },
    rating: {
      type: Number,
      required: true,
      min: 1,
      max: 5,
    },
    title: {
      type: String,
      trim: true,
      maxlength: 120,
      default: '',
    },
    comment: {
      type: String,
      required: true,
      trim: true,
      maxlength: 1000,
    },
    photos: [
      {
        url: { type: String, required: true },
        s3Key: { type: String, default: '' },
      },
    ],
  },
  { timestamps: true }
);

reviewSchema.index(
  { user: 1, targetType: 1, destination: 1 },
  { unique: true, partialFilterExpression: { destination: { $exists: true, $ne: null } } }
);
reviewSchema.index(
  { user: 1, targetType: 1, stay: 1 },
  { unique: true, partialFilterExpression: { stay: { $exists: true, $ne: null } } }
);

export const Review = mongoose.models.Review || mongoose.model('Review', reviewSchema);
