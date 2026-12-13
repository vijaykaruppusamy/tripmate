import { z } from 'zod';

export const createTripSchema = {
  body: z.object({
    title: z.string().trim().min(2).max(140),
    fromCity: z.string().trim().min(1).max(80),
    destinationId: z.string().trim().min(1),
    startDate: z.string().trim().min(1),
    endDate: z.string().trim().min(1),
    nights: z.coerce.number().int().min(0).max(30),
    travellers: z.coerce.number().int().min(1).max(20),
    totalBudget: z.coerce.number().min(500).max(5000000),
    budgetTier: z.enum(['budget', 'mid', 'luxury']).optional().default('mid'),
    selectedTransport: z.record(z.any()).nullable().optional(),
    selectedStay: z.record(z.any()).nullable().optional(),
    days: z.array(z.record(z.any())).default([]),
    budgetBreakdown: z.record(z.any()).optional(),
    participants: z
      .array(
        z.object({
          name: z.string().trim().min(1).max(60),
          email: z.string().trim().max(120).optional().default(''),
        })
      )
      .optional(),
  }),
};

export const updateTripSchema = {
  body: z.object({
    title: z.string().trim().min(2).max(140).optional(),
    status: z.enum(['draft', 'planned', 'booked', 'completed']).optional(),
    days: z.array(z.record(z.any())).optional(),
    budgetBreakdown: z.record(z.any()).optional(),
    participants: z
      .array(
        z.object({
          name: z.string().trim().min(1).max(60),
          email: z.string().trim().max(120).optional().default(''),
        })
      )
      .optional(),
  }),
};

export const shareTripSchema = {
  body: z.object({
    isPublic: z.boolean().optional(),
  }),
};

export const addExpenseSchema = {
  body: z.object({
    title: z.string().trim().min(1, 'Expense title is required').max(120),
    amount: z.coerce.number().min(1, 'Amount must be at least ₹1').max(5000000),
    category: z.enum(['transport', 'stay', 'food', 'activity', 'other']).optional().default('other'),
    paidBy: z.string().trim().min(1, 'Select who paid'),
    splitAmong: z.array(z.string().trim().min(1)).min(1, 'Select at least one person'),
    date: z.string().optional(),
  }),
};
