import { z } from 'zod';

export const generateItinerarySchema = {
  body: z.object({
    destination: z
      .string({ required_error: 'Destination is required' })
      .trim()
      .min(1, 'Destination is required')
      .max(80),
    fromCity: z.string().trim().max(80).optional().default('Chennai'),
    startDate: z.string().trim().optional(),
    endDate: z.string().trim().optional(),
    travellers: z.coerce.number().int().min(1).max(20).optional().default(2),
    totalBudget: z.coerce.number().min(1000).max(5000000).optional().default(15000),
    pace: z.enum(['relaxed', 'balanced', 'packed']).optional().default('balanced'),
    transportId: z.string().trim().optional(),
    stayId: z.string().trim().optional(),
  }),
};

export const recalculateItinerarySchema = {
  body: z.object({
    totalBudget: z.coerce.number().min(500).max(5000000),
    travellers: z.coerce.number().int().min(1).max(20),
    nights: z.coerce.number().int().min(0).max(30),
    selectedTransport: z
      .object({
        _id: z.string().optional(),
        samplePrice: z.coerce.number().min(0).optional(),
        unitPrice: z.coerce.number().min(0).optional(),
      })
      .nullable()
      .optional(),
    selectedStay: z
      .object({
        _id: z.string().optional(),
        pricePerNight: z.coerce.number().min(0),
        maxGuestsPerRoom: z.coerce.number().int().min(1).optional(),
      })
      .nullable()
      .optional(),
    days: z.array(
      z.object({
        dayNumber: z.coerce.number().int().min(1),
        date: z.string().optional(),
        theme: z.string().optional(),
        foodBudget: z.coerce.number().min(0).optional().default(0),
        localTravelBudget: z.coerce.number().min(0).optional().default(0),
        items: z
          .array(
            z
              .object({
                title: z.string(),
                entryFee: z.coerce.number().min(0).optional().default(0),
                estimatedCost: z.coerce.number().min(0).optional(),
              })
              .passthrough()
          )
          .default([]),
      })
    ),
  }),
};
