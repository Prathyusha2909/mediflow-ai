process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test-secret';

jest.mock('../config/prisma', () => require('./helpers/prismaMock'));

const request = require('supertest');
const jwt = require('jsonwebtoken');
const app = require('../app');
const prisma = require('../config/prisma');

const doctorUserId = '11111111-1111-4111-8111-111111111111';
const patientUserId = '22222222-2222-4222-8222-222222222222';
const doctorId = '33333333-3333-4333-8333-333333333333';
const patientId = '44444444-4444-4444-8444-444444444444';
const appointmentId = '55555555-5555-4555-8555-555555555555';

const tokenFor = (id, role) => jwt.sign({ role }, 'test-secret', { subject: id });

describe('Appointment workflow', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    prisma.auditLog.create.mockResolvedValue({});
  });

  test('allows a patient to book an appointment', async () => {
    prisma.user.findUnique.mockResolvedValue({
      id: patientUserId,
      name: 'Alex',
      email: 'alex@example.com',
      role: 'PATIENT',
      patient: { id: patientId },
      doctor: null
    });
    prisma.doctor.findUnique.mockResolvedValue({ id: doctorId });
    prisma.patient.findUnique.mockResolvedValue({ id: patientId });
    prisma.appointment.create.mockImplementation(async ({ data }) => ({ id: appointmentId, status: 'PENDING', ...data }));

    const response = await request(app)
      .post('/api/appointments')
      .set('Authorization', `Bearer ${tokenFor(patientUserId, 'PATIENT')}`)
      .send({
        doctorId,
        dateTime: new Date(Date.now() + 86400000).toISOString(),
        reason: 'Persistent cough'
      });

    expect(response.status).toBe(201);
    expect(response.body.data.patientId).toBe(patientId);
    expect(response.body.data.status).toBe('PENDING');
  });

  test('allows the assigned doctor to confirm an appointment', async () => {
    prisma.user.findUnique.mockResolvedValue({
      id: doctorUserId,
      name: 'Dr. Maya',
      email: 'maya@example.com',
      role: 'DOCTOR',
      doctor: { id: doctorId },
      patient: null
    });
    prisma.appointment.findUnique.mockResolvedValue({ id: appointmentId, doctorId, patientId, status: 'PENDING' });
    prisma.appointment.update.mockImplementation(async ({ data }) => ({
      id: appointmentId,
      doctorId,
      patientId,
      status: data.status
    }));

    const response = await request(app)
      .patch(`/api/appointments/${appointmentId}/status`)
      .set('Authorization', `Bearer ${tokenFor(doctorUserId, 'DOCTOR')}`)
      .send({ status: 'CONFIRMED' });

    expect(response.status).toBe(200);
    expect(response.body.data.status).toBe('CONFIRMED');
    expect(prisma.auditLog.create).toHaveBeenCalledWith(expect.objectContaining({
      data: expect.objectContaining({ action: 'APPOINTMENT_CONFIRMED' })
    }));
  });
});

