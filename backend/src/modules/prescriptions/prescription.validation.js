const { z } = require('zod');

const createPrescriptionSchema = z.object({
  body: z.object({
    patientId: z.string().uuid(),
    medicine: z.string().trim().min(2).max(300),
    dosage: z.string().trim().min(2).max(300),
    instructions: z.string().trim().min(3).max(2000)
  })
});
const prescriptionIdSchema = z.object({ params: z.object({ id: z.string().uuid() }) });
const patientIdSchema = z.object({ params: z.object({ patientId: z.string().uuid() }) });

module.exports = { createPrescriptionSchema, prescriptionIdSchema, patientIdSchema };

