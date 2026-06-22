const service = require('./appointment.service');
const { logAudit } = require('../audit/audit.service');

async function create(req, res) {
  const appointment = await service.createAppointment(req.validated.body, req.user);
  await logAudit({
    userId: req.user.id,
    action: 'APPOINTMENT_BOOKED',
    entity: 'Appointment',
    entityId: appointment.id,
    ipAddress: req.ip
  });
  res.status(201).json({ success: true, data: appointment });
}

async function list(req, res) {
  res.json({ success: true, data: await service.listAppointments(req.user, req.query) });
}

async function updateStatus(req, res) {
  const appointment = await service.updateStatus(req.params.id, req.validated.body, req.user);
  await logAudit({
    userId: req.user.id,
    action: `APPOINTMENT_${appointment.status}`,
    entity: 'Appointment',
    entityId: appointment.id,
    ipAddress: req.ip
  });
  res.json({ success: true, data: appointment });
}

module.exports = { create, list, updateStatus };

