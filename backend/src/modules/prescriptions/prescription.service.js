const prisma = require('../../config/prisma');
const ApiError = require('../../utils/ApiError');
const aiService = require('../ai/ai.service');

const include = {
  patient: { select: { id: true, name: true } },
  doctor: { include: { user: { select: { id: true, name: true } } } }
};

async function createPrescription(data, user) {
  const patient = await prisma.patient.findFirst({
    where: {
      id: data.patientId,
      OR: [
        { createdByDoctorId: user.doctorId },
        { appointments: { some: { doctorId: user.doctorId } } }
      ]
    }
  });
  if (!patient) throw new ApiError(404, 'Patient is not assigned to this doctor.');
  return prisma.prescription.create({ data: { ...data, doctorId: user.doctorId }, include });
}

async function listForPatient(patientId, user) {
  if (user.role === 'PATIENT' && patientId !== user.patientId) throw new ApiError(403, 'Prescription access denied.');
  const where = { patientId };
  if (user.role === 'DOCTOR') where.doctorId = user.doctorId;
  return prisma.prescription.findMany({ where, orderBy: { createdAt: 'desc' }, include });
}

async function explainPrescription(id, user) {
  const prescription = await prisma.prescription.findUnique({ where: { id }, include });
  if (!prescription) throw new ApiError(404, 'Prescription not found.');
  const allowed =
    user.role === 'ADMIN' ||
    (user.role === 'DOCTOR' && prescription.doctorId === user.doctorId) ||
    (user.role === 'PATIENT' && prescription.patientId === user.patientId);
  if (!allowed) throw new ApiError(403, 'Prescription access denied.');

  const explanation = await aiService.explainPrescription(prescription);
  return prisma.prescription.update({
    where: { id },
    data: {
      patientExplanation: explanation.simple_explanation,
      explanationDetails: explanation,
      disclaimer: explanation.disclaimer
    },
    include
  });
}

module.exports = { createPrescription, listForPatient, explainPrescription };

