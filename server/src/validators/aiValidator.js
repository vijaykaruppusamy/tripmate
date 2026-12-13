import { z } from 'zod';

export const aiChatSchema = {
  body: z.object({
    message: z
      .string({ required_error: 'Message is required' })
      .trim()
      .min(1, 'Please enter a message')
      .max(1000, 'Message cannot exceed 1000 characters'),
    language: z.enum(['en-IN', 'ta-IN', 'hi-IN']).optional().default('en-IN'),
    history: z
      .array(
        z.object({
          role: z.enum(['user', 'assistant']),
          text: z.string().max(2000),
        })
      )
      .max(12)
      .optional()
      .default([]),
    context: z
      .object({
        fromCity: z.string().max(80).optional(),
        destination: z.string().max(80).optional(),
        totalBudget: z.coerce.number().optional(),
        travellers: z.coerce.number().optional(),
      })
      .optional(),
  }),
};
