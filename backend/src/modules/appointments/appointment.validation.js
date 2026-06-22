const { z } = require('zod');

const createAppointmentSchema = z.object({
  body: z.object({
    doctorId: z.string().uuid(),
    patientId: z.string().uuid().optional(),
    dateTime: z.string().datetime(),
    reason: z.string().trim().min(3).max(1000).optional()
  })
});

const updateStatusSchema = z.object({
  params: z.object({ id: z.string().uuid() }),
  body: z.object({
    status: z.enum(['CONFIRMED', 'RESCHEDULED', 'COMPLETED', 'CANCELLED']),
    dateTime: z.string().datetime().optional()
  }).superRefine((data, context) => {
    if (data.status === 'RESCHEDULED' && !data.dateTime) {
      context.addIssue({ code: z.ZodIssueCode.custom, path: ['dateTime'], message: 'A new date and time is required.' });
    }
  })
});

module.exports = { createAppointmentSchema, updateStatusSchema };

