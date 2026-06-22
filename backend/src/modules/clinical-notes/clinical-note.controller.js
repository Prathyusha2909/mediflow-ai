const service = require('./clinical-note.service');
const { logAudit } = require('../audit/audit.service');

async function create(req, res) {
  const note = await service.createNote(req.validated.body, req.user);
  await logAudit({ userId: req.user.id, action: 'CLINICAL_NOTE_CREATED', entity: 'ClinicalNote', entityId: note.id, ipAddress: req.ip });
  res.status(201).json({ success: true, data: note });
}

async function listForPatient(req, res) {
  res.json({ success: true, data: await service.getPatientNotes(req.params.patientId, req.user) });
}

async function generateSummary(req, res) {
  const summary = await service.generateSummary(req.params.id, req.user);
  await logAudit({
    userId: req.user.id,
    action: 'AI_SUMMARY_GENERATED',
    entity: 'ClinicalNote',
    entityId: req.params.id,
    ipAddress: req.ip,
    metadata: { provider: summary.provider, model: summary.model }
  });
  res.json({ success: true, data: summary });
}

module.exports = { create, listForPatient, generateSummary };

