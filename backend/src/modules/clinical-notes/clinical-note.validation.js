const { z } = require('zod');

const createNoteSchema = z.object({
  body: z.object({
    patientId: z.string().uuid(),
    rawNote: z.string().trim().min(10).max(10000)
  })
});
const noteIdSchema = z.object({ params: z.object({ id: z.string().uuid() }) });
const patientIdSchema = z.object({ params: z.object({ patientId: z.string().uuid() }) });

module.exports = { createNoteSchema, noteIdSchema, patientIdSchema };

