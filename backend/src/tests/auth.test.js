process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test-secret';

jest.mock('../config/prisma', () => require('./helpers/prismaMock'));

const request = require('supertest');
const bcrypt = require('bcryptjs');
const app = require('../app');
const prisma = require('../config/prisma');

describe('Authentication API', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    prisma.auditLog.create.mockResolvedValue({});
  });

  test('registers a patient and returns a JWT', async () => {
    prisma.user.findUnique.mockResolvedValue(null);
    prisma.user.create.mockImplementation(async ({ data }) => ({
      id: '11111111-1111-4111-8111-111111111111',
      name: data.name,
      email: data.email,
      role: data.role,
      createdAt: new Date(),
      patient: { id: '22222222-2222-4222-8222-222222222222', name: data.name },
      doctor: null
    }));

    const response = await request(app).post('/api/auth/register').send({
      name: 'Alex Morgan',
      email: 'alex@example.com',
      password: 'StrongPass123!',
      role: 'PATIENT',
      phone: '+1 555 1000'
    });

    expect(response.status).toBe(201);
    expect(response.body.data.token).toEqual(expect.any(String));
    expect(response.body.data.user.role).toBe('PATIENT');
    expect(prisma.user.create).toHaveBeenCalledTimes(1);
  });

  test('logs in a user with valid credentials', async () => {
    prisma.user.findUnique.mockResolvedValue({
      id: '11111111-1111-4111-8111-111111111111',
      name: 'Dr. Maya Patel',
      email: 'doctor@example.com',
      passwordHash: bcrypt.hashSync('StrongPass123!', 4),
      role: 'DOCTOR',
      doctor: { id: '33333333-3333-4333-8333-333333333333', specialty: 'General Medicine' },
      patient: null,
      createdAt: new Date()
    });

    const response = await request(app).post('/api/auth/login').send({
      email: 'doctor@example.com',
      password: 'StrongPass123!'
    });

    expect(response.status).toBe(200);
    expect(response.body.data.user.role).toBe('DOCTOR');
    expect(response.body.data.token).toEqual(expect.any(String));
  });

  test('blocks unauthorized access to protected routes', async () => {
    const response = await request(app).post('/api/patients').send({ name: 'No Access' });
    expect(response.status).toBe(401);
    expect(response.body.success).toBe(false);
  });
});

