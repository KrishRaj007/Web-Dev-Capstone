import { z } from 'zod';

export const updateApplicationStatusSchema = z
  .object({
    status: z.enum(['Shortlisted', 'Selected', 'Rejected'], {
      required_error: 'Status must be Shortlisted, Selected, or Rejected',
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
