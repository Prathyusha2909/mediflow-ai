const service = require('./prescription.service');
const { logAudit } = require('../audit/audit.service');

async function create(req, res) {
  const prescription = await service.createPrescription(req.validated.body, req.user);
  await logAudit({ userId: req.user.id, action: 'PRESCRIPTION_CREATED', entity: 'Prescription', entityId: prescription.id, ipAddress: req.ip });
  res.status(201).json({ success: true, data: prescription });
}

async function listForPatient(req, res) {
  res.json({ success: true, data: await service.listForPatient(req.params.patientId, req.user) });
}

async function explain(req, res) {
  const prescription = await service.explainPrescription(req.params.id, req.user);
  await logAudit({
    userId: req.user.id,
    action: 'PRESCRIPTION_EXPLANATION_GENERATED',
    entity: 'Prescription',
    entityId: prescription.id,
    ipAddress: req.ip
  });
  res.json({ success: true, data: prescription });
}

module.exports = { create, listForPatient, explain };

