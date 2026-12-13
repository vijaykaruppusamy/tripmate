import mongoose from 'mongoose';

const spotSchema = new mongoose.Schema(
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
    category: {
      type: String,
      enum: ['sightseeing', 'nature', 'culture', 'food', 'adventure', 'shopping'],
      required: true,
    },
    description: {
      type: String,
      default: '',
    },
    coordinates: {
      lat: { type: Number, required: true },
      lng: { type: Number, required: true },
    },
    entryFee: {
      type: Number,
      default: 0,
      min: 0,
    },
    avgDurationMins: {
      type: Number,
      default: 90,
      min: 15,
    },
    bestTimeOfDay: {
      type: String,
      enum: ['morning', 'afternoon', 'evening', 'any'],
      default: 'any',
    },
    openingHours: {
      type: String,
      default: '09:00 - 18:00',
    },
    tags: {
      type: [String],
      default: [],
    },
    budgetTier: {
      type: String,
      enum: ['budget', 'mid', 'luxury'],
      default: 'budget',
    },
    imageUrl: {
      type: String,
      default: '',
    },
    rating: {
      type: Number,
      default: 4.4,
      min: 0,
      max: 5,
    },
  },
  { timestamps: true }
);

export const Spot = mongoose.models.Spot || mongoose.model('Spot', spotSchema);
