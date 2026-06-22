const prisma = require('../../config/prisma');
const ApiError = require('../../utils/ApiError');

const patientInclude = {
  user: { select: { id: true, email: true } },
  appointments: {
    orderBy: { dateTime: 'desc' },
    take: 5,
    include: { doctor: { include: { user: { select: { name: true } } } } }
  }
};

function scopeForUser(user) {
  if (user.role === 'ADMIN') return {};
  if (user.role === 'PATIENT') return { id: user.patientId };
  return {
    OR: [
      { createdByDoctorId: user.doctorId },
      { appointments: { some: { doctorId: user.doctorId } } }
    ]
  };
}

async function createPatient(data, user) {
  return prisma.patient.create({
    data: { ...data, createdByDoctorId: user.doctorId },
    include: patientInclude
  });
}

async function listPatients(user) {
  return prisma.patient.findMany({
    where: scopeForUser(user),
    orderBy: { createdAt: 'desc' },
    include: patientInclude
  });
}

async function getPatient(id, user) {
  const patient = await prisma.patient.findFirst({
    where: { id, ...scopeForUser(user) },
    include: {
      ...patientInclude,
      clinicalNotes: { orderBy: { createdAt: 'desc' }, take: 10 },
      prescriptions: { orderBy: { createdAt: 'desc' }, take: 10 }
    }
  });
  if (!patient) throw new ApiError(404, 'Patient record not found.');
  return patient;
}

async function updatePatient(id, data, user) {
  await getPatient(id, user);
  return prisma.patient.update({ where: { id }, data, include: patientInclude });
}

module.exports = { createPatient, listPatients, getPatient, updatePatient };

