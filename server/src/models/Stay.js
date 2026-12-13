import mongoose from 'mongoose';

const staySchema = new mongoose.Schema(
  {
    destination: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Destination',
      required: true,
      index: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
    },
    type: {
      type: String,
      enum: ['hostel', 'homestay', 'hotel', 'resort'],
      required: true,
    },
    pricePerNight: {
      type: Number,
      required: true,
      min: 0,
    },
    maxGuestsPerRoom: {
      type: Number,
      default: 2,
      min: 1,
    },
    budgetTier: {
      type: String,
      enum: ['budget', 'mid', 'luxury'],
      required: true,
    },
    amenities: {
      type: [String],
      default: [],
    },
    address: {
      type: String,
      default: '',
    },
    coordinates: {
      lat: { type: Number, required: true },
      lng: { type: Number, required: true },
    },
    rating: {
      type: Number,
      default: 4.3,
      min: 0,
      max: 5,
    },
    reviewCount: {
      type: Number,
      default: 0,
      min: 0,
    },
    imageUrl: {
      type: String,
      default: '',
    },
    isAvailable: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

export const Stay = mongoose.models.Stay || mongoose.model('Stay', staySchema);
