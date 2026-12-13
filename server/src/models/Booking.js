import mongoose from 'mongoose';

const bookingSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    trip: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Trip',
      required: true,
    },
    bookingReference: {
      type: String,
      required: true,
      unique: true,
    },
    itemsSummary: {
      destinationName: { type: String, default: '' },
      transportLabel: { type: String, default: 'Not included' },
      stayLabel: { type: String, default: 'Not included' },
      travellers: { type: Number, default: 1 },
    },
    amountInr: {
      type: Number,
      required: true,
      min: 1,
    },
    currency: {
      type: String,
      default: 'INR',
    },
    paymentProvider: {
      type: String,
      default: 'razorpay_test',
    },
    razorpayOrderId: {
      type: String,
      required: true,
    },
    razorpayPaymentId: {
      type: String,
      default: '',
    },
    razorpaySignature: {
      type: String,
      default: '',
    },
    status: {
      type: String,
      enum: ['created', 'paid', 'failed', 'cancelled'],
      default: 'created',
    },
    isMockTestMode: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

export const Booking = mongoose.models.Booking || mongoose.model('Booking', bookingSchema);
