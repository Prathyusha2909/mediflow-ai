const prisma = require('../../config/prisma');
const ApiError = require('../../utils/ApiError');

const include = {
  doctor: { include: { user: { select: { id: true, name: true, email: true } } } },
  patient: { include: { user: { select: { id: true, name: true, email: true } } } }
};

async function createAppointment(data, user) {
  const patientId = user.role === 'PATIENT' ? user.patientId : data.patientId;
  if (!patientId) throw new ApiError(400, 'patientId is required.');
  const doctor = await prisma.doctor.findUnique({ where: { id: data.doctorId } });
  const patient = await prisma.patient.findUnique({ where: { id: patientId } });
  if (!doctor || !patient) throw new ApiError(404, 'Doctor or patient record not found.');

  const dateTime = new Date(data.dateTime);
  if (dateTime <= new Date()) throw new ApiError(400, 'Appointment must be scheduled in the future.');

  return prisma.appointment.create({
    data: { doctorId: data.doctorId, patientId, dateTime, reason: data.reason },
    include
  });
}

async function listAppointments(user, query) {
  const where = {};
  if (user.role === 'DOCTOR') where.doctorId = user.doctorId;
  if (user.role === 'PATIENT') where.patientId = user.patientId;
  if (query.status) where.status = query.status;
  if (query.date) {
    const start = new Date(`${query.date}T00:00:00.000Z`);
    const end = new Date(`${query.date}T23:59:59.999Z`);
    where.dateTime = { gte: start, lte: end };
  }
  return prisma.appointment.findMany({ where, orderBy: { dateTime: 'asc' }, include });
}

async function updateStatus(id, data, user) {
  const appointment = await prisma.appointment.findUnique({ where: { id } });
  if (!appointment) throw new ApiError(404, 'Appointment not found.');

  const isDoctorOwner = user.role === 'DOCTOR' && appointment.doctorId === user.doctorId;
  const isPatientOwner = user.role === 'PATIENT' && appointment.patientId === user.patientId;
  if (user.role !== 'ADMIN' && !isDoctorOwner && !isPatientOwner) throw new ApiError(403, 'Appointment access denied.');
  if (isPatientOwner && data.status !== 'CANCELLED') throw new ApiError(403, 'Patients may only cancel appointments.');

  return prisma.appointment.update({
    where: { id },
    data: {
      status: data.status,
      ...(data.dateTime ? { dateTime: new Date(data.dateTime) } : {})
    },
    include
  });
}

module.exports = { createAppointment, listAppointments, updateStatus };

