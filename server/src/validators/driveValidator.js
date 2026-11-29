import { z } from 'zod';

export const createDriveSchema = z
  .object({
    roleTitle: z.string().min(3, 'Role title must be at least 3 characters'),
    ctc: z.coerce.number().positive('CTC must be a positive number'),
    driveType: z.enum(['Criteria', 'Open'], {
      required_error: 'Drive type must be either Criteria or Open',
    }),
    minCgpa: z.coerce.number().min(0).max(10).default(0),
    maxBacklogs: z.coerce.number().int().min(0).default(0),
    allowedBranches: z.array(z.string()).nonempty('At least one allowed branch must be specified'),
    deadline: z.string().or(z.date()).refine((d) => new Date(d) > new Date(), {
      message: 'Deadline must be a valid future date',
    }),
    logistics: z
      .object({
        venue: z.string().optional().default(''),
        scheduleNotes: z.string().optional().default(''),
      })
      .optional()
      .default({ venue: '', scheduleNotes: '' }),
  })
  .strict();

export const updateDriveSchema = z
  .object({
    roleTitle: z.string().min(3).optional(),
    ctc: z.coerce.number().positive().optional(),
    driveType: z.enum(['Criteria', 'Open']).optional(),
    minCgpa: z.coerce.number().min(0).max(10).optional(),
    maxBacklogs: z.coerce.number().int().min(0).optional(),
    allowedBranches: z.array(z.string()).optional(),
    deadline: z
      .string()
      .or(z.date())
      .refine((d) => new Date(d) > new Date(), {
        message: 'Deadline must be a valid future date',
      })
      .optional(),
    logistics: z
      .object({
        venue: z.string().optional(),
        scheduleNotes: z.string().optional(),
      })
      .optional(),
    status: z.enum(['Draft', 'Open', 'Closed', 'Published']).optional(),
  })
  .strict();
