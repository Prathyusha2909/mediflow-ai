process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test-secret';

jest.mock('../config/prisma', () => require('./helpers/prismaMock'));
jest.mock('../modules/ai/ai.service', () => ({
  summarizeClinicalNote: jest.fn(),
  explainPrescription: jest.fn(),
  providerMetadata: jest.fn(() => ({ provider: 'mock', model: 'test-model' }))
}));

const request = require('supertest');
const jwt = require('jsonwebtoken');
const app = require('../app');
const prisma = require('../config/prisma');
const aiService = require('../modules/ai/ai.service');

const doctorUserId = '11111111-1111-4111-8111-111111111111';
const doctorId = '33333333-3333-4333-8333-333333333333';
const patientId = '44444444-4444-4444-8444-444444444444';
const noteId = '55555555-5555-4555-8555-555555555555';
const prescriptionId = '66666666-6666-4666-8666-666666666666';
const token = jwt.sign({ role: 'DOCTOR' }, 'test-secret', { subject: doctorUserId });

describe('Clinical documentation and prescriptions', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    prisma.auditLog.create.mockResolvedValue({});
    prisma.user.findUnique.mockResolvedValue({
      id: doctorUserId,
      name: 'Dr. Maya',
      email: 'maya@example.com',
      role: 'DOCTOR',
      doctor: { id: doctorId },
      patient: null
    });
  });

  test('allows a doctor to create a patient record', async () => {
    prisma.patient.create.mockImplementation(async ({ data }) => ({ id: patientId, ...data }));
    const response = await request(app)
      .post('/api/patients')
      .set('Authorization', `Bearer ${token}`)
      .send({
        name: 'Alex Morgan',
        age: 31,
        gender: 'Non-binary',
        phone: '+1 555 0100',
        medicalHistory: 'No major history',
        allergies: 'Penicillin',
        currentMedications: 'None',
        emergencyContact: '+1 555 0101'
      });

    expect(response.status).toBe(201);
    expect(response.body.data.createdByDoctorId).toBe(doctorId);
  });

  test('allows a doctor to create a clinical note', async () => {
    prisma.patient.findFirst.mockResolvedValue({ id: patientId });
    prisma.clinicalNote.create.mockImplementation(async ({ data }) => ({ id: noteId, createdAt: new Date(), ...data }));

    const response = await request(app)
      .post('/api/clinical-notes')
      .set('Authorization', `Bearer ${token}`)
      .send({
        patientId,
        rawNote: 'Patient reports fever for three days, dry cough, and mild throat irritation.'
      });

    expect(response.status).toBe(201);
    expect(response.body.data.rawNote).toContain('fever');
  });

  test('generates an AI summary through a mocked provider', async () => {
    prisma.clinicalNote.findUnique.mockResolvedValue({
      id: noteId,
      patientId,
      doctorId,
      rawNote: 'Patient reports fever for three days and dry cough.'
    });
    aiService.summarizeClinicalNote.mockResolvedValue({
      summary: 'Three-day fever with dry cough.',
      symptoms: ['Fever', 'Dry cough'],
      doctor_observations: ['No breathing difficulty reported'],
      follow_up_questions: ['Has the fever changed?'],
      patient_friendly_explanation: 'Your clinician documented fever and a dry cough.',
      disclaimer: 'AI output is for documentation support only and does not replace doctor judgment.'
    });
    prisma.aiSummary.upsert.mockResolvedValue({
      id: '77777777-7777-4777-8777-777777777777',
      clinicalNoteId: noteId,
      provider: 'mock',
      model: 'test-model',
      disclaimer: 'AI output is for documentation support only and does not replace doctor judgment.'
    });
    prisma.clinicalNote.update.mockResolvedValue({});

    const response = await request(app)
      .post(`/api/clinical-notes/${noteId}/generate-summary`)
      .set('Authorization', `Bearer ${token}`);

    expect(response.status).toBe(200);
    expect(aiService.summarizeClinicalNote).toHaveBeenCalledTimes(1);
    expect(response.body.data.disclaimer).toContain('does not replace doctor judgment');
  });

  test('generates a prescription explanation through a mocked provider', async () => {
    const prescription = {
      id: prescriptionId,
      patientId,
      doctorId,
      medicine: 'Paracetamol',
      dosage: '500mg',
      instructions: 'After food, twice daily for 3 days'
    };
    prisma.prescription.findUnique.mockResolvedValue(prescription);
    aiService.explainPrescription.mockResolvedValue({
      simple_explanation: 'Take Paracetamol exactly as prescribed.',
      how_to_take: ['After food, twice daily for 3 days'],
      precautions: ['Do not exceed the prescribed dose.'],
      when_to_contact_doctor: ['Contact your doctor if symptoms worsen.'],
      disclaimer: 'This explanation is not independent medical advice.'
    });
    prisma.prescription.update.mockImplementation(async ({ data }) => ({ ...prescription, ...data }));

    const response = await request(app)
      .post(`/api/prescriptions/${prescriptionId}/explain`)
      .set('Authorization', `Bearer ${token}`);

    expect(response.status).toBe(200);
    expect(aiService.explainPrescription).toHaveBeenCalledTimes(1);
    expect(response.body.data.patientExplanation).toContain('Paracetamol');
  });
});

