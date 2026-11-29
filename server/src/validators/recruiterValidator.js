import { z } from 'zod';

export const updateApplicationStatusSchema = z
  .object({
    status: z.enum(['Shortlisted', 'Selected', 'Rejected'], {
      required_error: 'Status must be Shortlisted, Selected, or Rejected',
    }),
  })
  .strict();
