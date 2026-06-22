const { z } = require('zod');

const registerSchema = z.object({
  body: z.object({
    name: z.string().trim().min(2).max(100),
    email: z.string().email().transform((value) => value.toLowerCase()),
    password: z.string().min(8).max(72),
    role: z.enum(['DOCTOR', 'PATIENT']),
    specialty: z.string().trim().min(2).max(100).optional(),
    phone: z.string().trim().max(30).optional()
  }).superRefine((data, context) => {
    if (data.role === 'DOCTOR' && !data.specialty) {
      context.addIssue({ code: z.ZodIssueCode.custom, path: ['specialty'], message: 'Specialty is required for doctors.' });
    }
  })
});

const loginSchema = z.object({
  body: z.object({
    email: z.string().email().transform((value) => value.toLowerCase()),
    password: z.string().min(1)
  })
});

module.exports = { registerSchema, loginSchema };

