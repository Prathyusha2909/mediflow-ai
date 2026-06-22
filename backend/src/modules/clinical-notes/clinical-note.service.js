const prisma = require('../../config/prisma');
const ApiError = require('../../utils/ApiError');
const aiService = require('../ai/ai.service');

const include = {
  patient: { select: { id: true, name: true, age: true, gender: true } },
  doctor: { include: { user: { select: { id: true, name: true } } } },
  aiSummary: true
};

async function createNote(data, user) {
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
  return prisma.clinicalNote.create({
    data: { patientId: data.patientId, doctorId: user.doctorId, rawNote: data.rawNote },
    include
  });
}

async function getPatientNotes(patientId, user) {
  if (user.role === 'PATIENT' && patientId !== user.patientId) throw new ApiError(403, 'Clinical note access denied.');
  const where = { patientId };
  if (user.role === 'DOCTOR') where.doctorId = user.doctorId;
  return prisma.clinicalNote.findMany({ where, orderBy: { createdAt: 'desc' }, include });
}

async function generateSummary(noteId, user) {
  const note = await prisma.clinicalNote.findUnique({ where: { id: noteId }, include });
  if (!note) throw new ApiError(404, 'Clinical note not found.');
  if (user.role !== 'ADMIN' && (user.role !== 'DOCTOR' || note.doctorId !== user.doctorId)) {
    throw new ApiError(403, 'Only the authoring doctor may generate this summary.');
  }

  const result = await aiService.summarizeClinicalNote(note.rawNote);
  const metadata = aiService.providerMetadata();
  const aiSummary = await prisma.aiSummary.upsert({
    where: { clinicalNoteId: note.id },
    update: {
      summary: result.summary,
      symptoms: result.symptoms,
      doctorObservations: result.doctor_observations,
      followUpQuestions: result.follow_up_questions,
      patientFriendlyExplanation: result.patient_friendly_explanation,
      disclaimer: result.disclaimer,
      ...metadata
    },
    create: {
      clinicalNoteId: note.id,
      summary: result.summary,
      symptoms: result.symptoms,
      doctorObservations: result.doctor_observations,
      followUpQuestions: result.follow_up_questions,
      patientFriendlyExplanation: result.patient_friendly_explanation,
      disclaimer: result.disclaimer,
      ...metadata
    }
  });

  await prisma.clinicalNote.update({
    where: { id: note.id },
    data: {
      structuredSummary: result.summary,
      symptoms: result.symptoms.join('\n'),
      doctorObservation: result.doctor_observations.join('\n'),
      followUpQuestions: result.follow_up_questions.join('\n'),
      patientExplanation: result.patient_friendly_explanation,
      disclaimer: result.disclaimer
    }
  });
  return aiSummary;
}

module.exports = { createNote, getPatientNotes, generateSummary };

