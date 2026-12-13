import { z } from 'zod';

export const listDestinationsSchema = {
  query: z.object({
    q: z.string().trim().max(100).optional(),
    category: z
      .enum(['all', 'hills', 'beach', 'heritage', 'spiritual', 'adventure', 'city'])
      .optional(),
    budgetTier: z.enum(['all', 'budget', 'mid', 'luxury']).optional(),
    sort: z.enum(['rating', 'budget_asc', 'budget_desc', 'name']).optional(),
  }),
};

export const searchSchema = {
  query: z.object({
    from: z.string().trim().max(80).optional(),
    to: z.string().trim().max(80).optional(),
    startDate: z.string().trim().optional(),
    endDate: z.string().trim().optional(),
    travellers: z.coerce.number().int().min(1).max(20).optional().default(2),
    budget: z.coerce.number().min(500).max(5000000).optional().default(15000),
    mode: z.enum(['all', 'bus', 'train', 'flight']).optional().default('all'),
    stayType: z.enum(['all', 'hostel', 'homestay', 'hotel', 'resort']).optional().default('all'),
    maxStayPrice: z.coerce.number().min(0).optional(),
    minRating: z.coerce.number().min(0).max(5).optional(),
    amenities: z.string().trim().optional(),
    spotCategory: z
      .enum(['all', 'sightseeing', 'nature', 'culture', 'food', 'adventure', 'shopping'])
      .optional()
      .default('all'),
    sortBy: z
      .enum(['recommended', 'price_asc', 'price_desc', 'rating_desc', 'duration_asc'])
      .optional()
      .default('recommended'),
  }),
};

export const weatherQuerySchema = {
  query: z
    .object({
      lat: z.coerce.number().min(-90).max(90).optional(),
      lng: z.coerce.number().min(-180).max(180).optional(),
      destination: z.string().trim().max(80).optional(),
    })
    .refine(
      (data) => (data.lat !== undefined && data.lng !== undefined) || Boolean(data.destination),
      { message: 'Provide either lat & lng coordinates or a destination name/slug' }
    ),
};
