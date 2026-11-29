import { z } from 'zod';

export const updateLogisticsSchema = z
  .object({
    venue: z.string().min(1, 'Venue is required'),
    scheduleNotes: z.string().min(1, 'Schedule notes are required'),
  })
  .strict();

export const markAttendanceSchema = z
  .object({
    attendance: z.enum(['Present', 'Absent'], {
      required_error: 'Attendance must be marked as either Present or Absent',
    }),
  })
  .strict();
