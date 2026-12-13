import mongoose from 'mongoose';

const destinationSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    state: {
      type: String,
      required: true,
      trim: true,
    },
    country: {
      type: String,
      default: 'India',
      trim: true,
    },
    tagline: {
      type: String,
      trim: true,
    },
    description: {
      type: String,
      required: true,
    },
    categories: {
      type: [String],
      enum: ['hills', 'beach', 'heritage', 'spiritual', 'adventure', 'city'],
      default: ['city'],
    },
    bestSeason: {
      type: String,
      default: 'Oct - Mar',
    },
    coordinates: {
      lat: { type: Number, required: true },
      lng: { type: Number, required: true },
    },
    coverImage: {
      url: { type: String, default: '' },
      s3Key: { type: String, default: '' },
      alt: { type: String, default: '' },
    },
    gallery: [
      {
        url: String,
        s3Key: String,
        alt: String,
      },
    ],
    estimatedDailyBudget: {
      budget: { type: Number, required: true, min: 0 },
      mid: { type: Number, required: true, min: 0 },
      luxury: { type: Number, required: true, min: 0 },
    },
    avgRating: {
      type: Number,
      default: 4.5,
      min: 0,
      max: 5,
    },
    reviewCount: {
      type: Number,
      default: 0,
      min: 0,
    },
    isFeatured: {
      type: Boolean,
      default: false,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

destinationSchema.index({ name: 'text', state: 'text', tagline: 'text', categories: 'text' });

export const Destination =
  mongoose.models.Destination || mongoose.model('Destination', destinationSchema);
