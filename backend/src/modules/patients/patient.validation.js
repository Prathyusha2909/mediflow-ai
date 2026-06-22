const { z } = require('zod');

const patientBody = z.object({
  name: z.string().trim().min(2).max(100),
  age: z.coerce.number().int().min(0).max(130).optional(),
  gender: z.string().trim().max(50).optional(),
  phone: z.string().trim().max(30).optional(),
  medicalHistory: z.string().trim().max(5000).optional(),
  allergies: z.string().trim().max(2000).optional(),
  currentMedications: z.string().trim().max(2000).optional(),
  emergencyContact: z.string().trim().max(200).optional()
});

const createPatientSchema = z.object({ body: patientBody });
const updatePatientSchema = z.object({
  body: patientBody.partial(),
  params: z.object({ id: z.string().uuid() })
});
const patientIdSchema = z.object({ params: z.object({ id: z.string().uuid() }) });

module.exports = { createPatientSchema, updatePatientSchema, patientIdSchema };

