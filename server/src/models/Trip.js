import mongoose from 'mongoose';

const dayItemSchema = new mongoose.Schema(
  {
    spotId: { type: mongoose.Schema.Types.ObjectId, ref: 'Spot' },
    title: { type: String, required: true, trim: true },
    category: { type: String, default: '' },
    timeSlot: {
      type: String,
      enum: ['morning', 'afternoon', 'evening', 'any'],
      default: 'morning',
    },
    startTime: { type: String, default: '09:30' },
    durationMins: { type: Number, default: 90 },
    entryFee: { type: Number, default: 0, min: 0 },
    estimatedCost: { type: Number, default: 0, min: 0 },
    coordinates: {
      lat: Number,
      lng: Number,
    },
    notes: { type: String, default: '' },
  },
  { _id: false }
);

const tripDaySchema = new mongoose.Schema(
  {
    dayNumber: { type: Number, required: true, min: 1 },
    date: { type: String, default: '' },
    theme: { type: String, default: '' },
    items: [dayItemSchema],
    foodBudget: { type: Number, default: 0, min: 0 },
    localTravelBudget: { type: Number, default: 0, min: 0 },
    dayTotalCost: { type: Number, default: 0, min: 0 },
  },
  { _id: false }
);

const expenseSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 120 },
    amount: { type: Number, required: true, min: 1 },
    category: {
      type: String,
      enum: ['transport', 'stay', 'food', 'activity', 'other'],
      default: 'other',
    },
    paidBy: { type: String, required: true, trim: true },
    splitAmong: {
      type: [String],
      required: true,
      validate: [(arr) => arr.length > 0, 'Select at least one participant to split among'],
    },
    date: { type: Date, default: Date.now },
  },
  { _id: true }
);

const selectedTransportSchema = new mongoose.Schema(
  {
    optionId: { type: mongoose.Schema.Types.ObjectId, ref: 'TransportOption' },
    mode: { type: String },
    operator: { type: String },
    fromCity: { type: String },
    toCity: { type: String },
    unitPrice: { type: Number },
    totalCost: { type: Number },
    isSamplePrice: { type: Boolean, default: true },
  },
  { _id: false }
);

const selectedStaySchema = new mongoose.Schema(
  {
    stayId: { type: mongoose.Schema.Types.ObjectId, ref: 'Stay' },
    name: { type: String },
    type: { type: String },
    pricePerNight: { type: Number },
    maxGuestsPerRoom: { type: Number },
    nights: { type: Number },
    rooms: { type: Number },
    totalCost: { type: Number },
    coordinates: {
      lat: { type: Number },
      lng: { type: Number },
    },
  },
  { _id: false }
);

const tripSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    title: { type: String, required: true, trim: true, maxlength: 140 },
    fromCity: { type: String, required: true, trim: true },
    destination: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Destination',
      required: true,
    },
    startDate: { type: String, required: true },
    endDate: { type: String, required: true },
    nights: { type: Number, default: 2, min: 0 },
    travellers: { type: Number, required: true, min: 1 },
    totalBudget: { type: Number, required: true, min: 0 },
    budgetTier: {
      type: String,
      enum: ['budget', 'mid', 'luxury'],
      default: 'mid',
    },
    selectedTransport: selectedTransportSchema,
    selectedStay: selectedStaySchema,
    days: [tripDaySchema],
    budgetBreakdown: {
      transportTotal: { type: Number, default: 0 },
      stayTotal: { type: Number, default: 0 },
      activitiesTotal: { type: Number, default: 0 },
      foodTotal: { type: Number, default: 0 },
      localTravelTotal: { type: Number, default: 0 },
      grandTotal: { type: Number, default: 0 },
      remainingBudget: { type: Number, default: 0 },
      perPersonCost: { type: Number, default: 0 },
      withinBudget: { type: Boolean, default: true },
    },
    participants: [
      {
        name: { type: String, required: true, trim: true },
        email: { type: String, default: '', trim: true },
      },
    ],
    expenses: [expenseSchema],
    photos: [
      {
        url: { type: String, required: true },
        s3Key: { type: String, default: '' },
        caption: { type: String, default: '' },
        uploadedAt: { type: Date, default: Date.now },
      },
    ],
    shareToken: {
      type: String,
      unique: true,
      sparse: true,
    },
    isPublic: {
      type: Boolean,
      default: false,
    },
    status: {
      type: String,
      enum: ['draft', 'planned', 'booked', 'completed'],
      default: 'planned',
    },
  },
  { timestamps: true }
);

export const Trip = mongoose.models.Trip || mongoose.model('Trip', tripSchema);
