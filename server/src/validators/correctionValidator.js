import { z } from 'zod';

export const createCorrectionSchema = z
  .object({
    applicationId: z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid application ID format'),
    reason: z
      .string({ required_error: 'A written reason is required' })
      .trim()
      .min(10, 'Reason must be at least 10 characters'),
  })
  .strict();

export const reviewCorrectionSchema = z
  .object({
    decision: z.enum(['Unlocked', 'Rejected'], {
      required_error: 'Decision must be either Unlocked or Rejected',
    }),
  })
  .strict();

export const correctOutcomeSchema = z
  .object({
    outcome: z.enum(['Selected', 'Rejected'], {
      required_error: 'Outcome must be either Selected or Rejected',
    }),
  })
  .strict();
