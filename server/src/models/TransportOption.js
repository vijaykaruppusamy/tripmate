import mongoose from 'mongoose';

const transportOptionSchema = new mongoose.Schema(
  {
    mode: {
      type: String,
      enum: ['bus', 'train', 'flight'],
      required: true,
      index: true,
    },
    fromCity: {
      type: String,
      required: true,
      trim: true,
      index: true,
    },
    toDestination: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Destination',
      required: true,
      index: true,
    },
    toCity: {
      type: String,
      required: true,
      trim: true,
    },
    operator: {
      type: String,
      required: true,
      trim: true,
    },
    vehicleCode: {
      type: String,
      default: '',
      trim: true,
    },
    classType: {
      type: String,
      default: 'Standard',
      trim: true,
    },
    departureTime: {
      type: String,
      required: true,
    },
    arrivalTime: {
      type: String,
      required: true,
    },
    durationMins: {
      type: Number,
      required: true,
      min: 15,
    },
    samplePrice: {
      type: Number,
      required: true,
      min: 0,
    },
    isSamplePrice: {
      type: Boolean,
      default: true,
    },
    amenities: {
      type: [String],
      default: [],
    },
  },
  { timestamps: true }
);

export const TransportOption =
  mongoose.models.TransportOption || mongoose.model('TransportOption', transportOptionSchema);
