import { z } from 'zod';

export const reviewRecruiterSchema = z
  .object({
    decision: z.enum(['Approved', 'Rejected'], {
      required_error: 'Decision is required and must be either Approved or Rejected',
    }),
  })
  .strict();
