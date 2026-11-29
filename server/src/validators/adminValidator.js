import { z } from 'zod';

export const reviewRecruiterSchema = z
  .object({
    decision: z.enum(['Approved', 'Rejected'], {
      required_error: 'Decision is required and must be either Approved or Rejected',
    }),
  })
  .strict();

export const reviewCorrectionSchema = z
  .object({
    decision: z.enum(['Unlocked', 'Rejected'], {
      required_error: 'Decision must be either Unlocked or Rejected',
    }),
  })
  .strict();
