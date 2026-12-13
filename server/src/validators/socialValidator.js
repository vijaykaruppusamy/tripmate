import { z } from 'zod';

export const updateProfileSchema = {
  body: z.object({
    name: z.string().trim().min(2).max(80).optional(),
    preferredLanguage: z.enum(['en-IN', 'ta-IN', 'hi-IN']).optional(),
    avatarUrl: z.string().trim().url().or(z.literal('')).optional(),
    avatarKey: z.string().trim().max(300).optional(),
  }),
};

export const createReviewSchema = {
  body: z
    .object({
      targetType: z.enum(['destination', 'stay']),
      destinationId: z.string().trim().optional(),
      stayId: z.string().trim().optional(),
      rating: z.coerce.number().int().min(1).max(5),
      title: z.string().trim().max(120).optional().default(''),
      comment: z.string().trim().min(5, 'Write at least 5 characters').max(1000),
      photos: z
        .array(
          z.object({
            url: z.string().url(),
            s3Key: z.string().optional().default(''),
          })
        )
        .optional()
        .default([]),
    })
    .refine(
      (data) =>
        (data.targetType === 'destination' && Boolean(data.destinationId)) ||
        (data.targetType === 'stay' && Boolean(data.stayId)),
      { message: 'Provide destinationId or stayId matching targetType' }
    ),
};

export const createBookingOrderSchema = {
  body: z.object({
    tripId: z.string().trim().min(1, 'tripId is required'),
  }),
};

export const verifyBookingSchema = {
  body: z.object({
    bookingId: z.string().trim().min(1),
    razorpayOrderId: z.string().trim().min(1),
    razorpayPaymentId: z.string().trim().min(1),
    razorpaySignature: z.string().trim().min(1),
  }),
};

export const adminDestinationSchema = {
  body: z.object({
    name: z.string().trim().min(2).max(80),
    slug: z
      .string()
      .trim()
      .toLowerCase()
      .min(2)
      .max(80)
      .regex(/^[a-z0-9-]+$/, 'Slug can only contain lowercase letters, numbers, and hyphens'),
    state: z.string().trim().min(2).max(80),
    tagline: z.string().trim().max(200).optional().default(''),
    description: z.string().trim().min(10).max(2000),
    categories: z
      .array(z.enum(['hills', 'beach', 'heritage', 'spiritual', 'adventure', 'city']))
      .min(1),
    bestSeason: z.string().trim().max(60).optional().default('Oct - Mar'),
    coordinates: z.object({
      lat: z.coerce.number().min(-90).max(90),
      lng: z.coerce.number().min(-180).max(180),
    }),
    estimatedDailyBudget: z.object({
      budget: z.coerce.number().min(100),
      mid: z.coerce.number().min(100),
      luxury: z.coerce.number().min(100),
    }),
    isFeatured: z.boolean().optional().default(true),
  }),
};

export const adminStaySchema = {
  body: z.object({
    destination: z.string().trim().min(1),
    name: z.string().trim().min(2).max(120),
    type: z.enum(['hostel', 'homestay', 'hotel', 'resort']),
    pricePerNight: z.coerce.number().min(100),
    maxGuestsPerRoom: z.coerce.number().int().min(1).max(10).optional().default(2),
    budgetTier: z.enum(['budget', 'mid', 'luxury']),
    amenities: z.array(z.string().trim()).optional().default([]),
    address: z.string().trim().optional().default(''),
    coordinates: z.object({
      lat: z.coerce.number().min(-90).max(90),
      lng: z.coerce.number().min(-180).max(180),
    }),
  }),
};

export const adminTransportSchema = {
  body: z.object({
    mode: z.enum(['bus', 'train', 'flight']),
    fromCity: z.string().trim().min(2).max(80),
    toDestination: z.string().trim().min(1),
    operator: z.string().trim().min(2).max(120),
    vehicleCode: z.string().trim().optional().default(''),
    classType: z.string().trim().optional().default('Standard'),
    departureTime: z.string().trim().min(3),
    arrivalTime: z.string().trim().min(3),
    durationMins: z.coerce.number().int().min(15),
    samplePrice: z.coerce.number().min(50),
    amenities: z.array(z.string().trim()).optional().default([]),
  }),
};

export const adminSpotSchema = {
  body: z.object({
    destination: z.string().trim().min(1),
    name: z.string().trim().min(2).max(120),
    category: z.enum(['sightseeing', 'nature', 'culture', 'food', 'adventure', 'shopping']),
    description: z.string().trim().optional().default(''),
    coordinates: z.object({
      lat: z.coerce.number().min(-90).max(90),
      lng: z.coerce.number().min(-180).max(180),
    }),
    entryFee: z.coerce.number().min(0).optional().default(0),
    avgDurationMins: z.coerce.number().int().min(15).optional().default(90),
    bestTimeOfDay: z.enum(['morning', 'afternoon', 'evening', 'any']).optional().default('any'),
    budgetTier: z.enum(['budget', 'mid', 'luxury']).optional().default('budget'),
  }),
};
