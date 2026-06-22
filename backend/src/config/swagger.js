const env = require('./env');

module.exports = {
  openapi: '3.0.3',
  info: {
    title: 'MediFlow AI API',
    version: '1.0.0',
    description:
      'API for an AI-assisted clinical documentation and healthcare workflow platform. AI output supports documentation only and does not replace doctor judgment.'
  },
  servers: [{ url: `http://localhost:${env.port}/api`, description: 'Local API' }],
  components: {
    securitySchemes: {
      bearerAuth: { type: 'http', scheme: 'bearer', bearerFormat: 'JWT' }
    },
    schemas: {
      Error: {
        type: 'object',
        properties: { success: { type: 'boolean', example: false }, message: { type: 'string' } }
      },
      AppointmentStatus: {
        type: 'string',
        enum: ['PENDING', 'CONFIRMED', 'RESCHEDULED', 'COMPLETED', 'CANCELLED']
      }
    }
  },
  tags: [
    { name: 'Auth' },
    { name: 'Patients' },
    { name: 'Appointments' },
    { name: 'Clinical Notes' },
    { name: 'Prescriptions' },
    { name: 'Audit Logs' }
  ],
  paths: {
    '/auth/register': {
      post: {
        tags: ['Auth'],
        summary: 'Register a doctor or patient',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['name', 'email', 'password', 'role'],
                properties: {
                  name: { type: 'string' },
                  email: { type: 'string', format: 'email' },
                  password: { type: 'string', format: 'password' },
                  role: { type: 'string', enum: ['DOCTOR', 'PATIENT'] },
                  specialty: { type: 'string' }
                }
              }
            }
          }
        },
        responses: { 201: { description: 'Registered' }, 400: { description: 'Validation error' } }
      }
    },
    '/auth/login': {
      post: {
        tags: ['Auth'],
        summary: 'Log in and receive a JWT',
        responses: { 200: { description: 'Authenticated' }, 401: { description: 'Invalid credentials' } }
      }
    },
    '/auth/me': {
      get: {
        tags: ['Auth'],
        summary: 'Get the current user',
        security: [{ bearerAuth: [] }],
        responses: { 200: { description: 'Current user' } }
      }
    },
    '/patients': {
      get: {
        tags: ['Patients'],
        summary: 'List accessible patients',
        security: [{ bearerAuth: [] }],
        responses: { 200: { description: 'Patient list' } }
      },
      post: {
        tags: ['Patients'],
        summary: 'Create a patient record (doctor only)',
        security: [{ bearerAuth: [] }],
        responses: { 201: { description: 'Patient created' } }
      }
    },
    '/patients/{id}': {
      get: {
        tags: ['Patients'],
        summary: 'Get one accessible patient record',
        security: [{ bearerAuth: [] }],
        parameters: [{ in: 'path', name: 'id', required: true, schema: { type: 'string', format: 'uuid' } }],
        responses: { 200: { description: 'Patient record' }, 404: { description: 'Not found' } }
      },
      put: {
        tags: ['Patients'],
        summary: 'Update a patient record (doctor only)',
        security: [{ bearerAuth: [] }],
        parameters: [{ in: 'path', name: 'id', required: true, schema: { type: 'string', format: 'uuid' } }],
        responses: { 200: { description: 'Updated' } }
      }
    },
    '/appointments': {
      get: {
        tags: ['Appointments'],
        summary: 'List role-scoped appointments',
        security: [{ bearerAuth: [] }],
        responses: { 200: { description: 'Appointment list' } }
      },
      post: {
        tags: ['Appointments'],
        summary: 'Book an appointment',
        security: [{ bearerAuth: [] }],
        responses: { 201: { description: 'Appointment booked' } }
      }
    },
    '/appointments/{id}/status': {
      patch: {
        tags: ['Appointments'],
        summary: 'Confirm, reschedule, complete, or cancel an appointment',
        security: [{ bearerAuth: [] }],
        parameters: [{ in: 'path', name: 'id', required: true, schema: { type: 'string', format: 'uuid' } }],
        responses: { 200: { description: 'Status updated' } }
      }
    },
    '/clinical-notes': {
      post: {
        tags: ['Clinical Notes'],
        summary: 'Create a doctor-authored clinical note',
        security: [{ bearerAuth: [] }],
        responses: { 201: { description: 'Clinical note created' } }
      }
    },
    '/clinical-notes/patient/{patientId}': {
      get: {
        tags: ['Clinical Notes'],
        summary: 'List clinical notes for an accessible patient',
        security: [{ bearerAuth: [] }],
        responses: { 200: { description: 'Clinical notes' } }
      }
    },
    '/clinical-notes/{id}/generate-summary': {
      post: {
        tags: ['Clinical Notes'],
        summary: 'Generate a safety-constrained AI documentation summary',
        security: [{ bearerAuth: [] }],
        responses: { 200: { description: 'AI summary generated' } }
      }
    },
    '/prescriptions': {
      post: {
        tags: ['Prescriptions'],
        summary: 'Create a doctor-entered prescription',
        security: [{ bearerAuth: [] }],
        responses: { 201: { description: 'Prescription created' } }
      }
    },
    '/prescriptions/patient/{patientId}': {
      get: {
        tags: ['Prescriptions'],
        summary: 'List prescriptions for an accessible patient',
        security: [{ bearerAuth: [] }],
        responses: { 200: { description: 'Prescriptions' } }
      }
    },
    '/prescriptions/{id}/explain': {
      post: {
        tags: ['Prescriptions'],
        summary: 'Generate a patient-friendly explanation without changing the prescription',
        security: [{ bearerAuth: [] }],
        responses: { 200: { description: 'Explanation generated' } }
      }
    },
    '/audit-logs': {
      get: {
        tags: ['Audit Logs'],
        summary: 'List audit events (admin only)',
        security: [{ bearerAuth: [] }],
        responses: { 200: { description: 'Audit events' }, 403: { description: 'Forbidden' } }
      }
    }
  }
};

