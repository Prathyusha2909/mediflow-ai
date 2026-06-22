const service = require('./patient.service');
const { logAudit } = require('../audit/audit.service');

async function create(req, res) {
  const patient = await service.createPatient(req.validated.body, req.user);
  await logAudit({
    userId: req.user.id,
    action: 'PATIENT_CREATED',
    entity: 'Patient',
    entityId: patient.id,
    ipAddress: req.ip
  });
  res.status(201).json({ success: true, data: patient });
}

async function list(req, res) {
  res.json({ success: true, data: await service.listPatients(req.user) });
}

async function get(req, res) {
  res.json({ success: true, data: await service.getPatient(req.params.id, req.user) });
}

async function update(req, res) {
  const patient = await service.updatePatient(req.params.id, req.validated.body, req.user);
  res.json({ success: true, data: patient });
}

module.exports = { create, list, get, update };

