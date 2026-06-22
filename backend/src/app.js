const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');
const swaggerUi = require('swagger-ui-express');
const env = require('./config/env');
const swaggerDocument = require('./config/swagger');
const { notFound, errorHandler } = require('./middleware/error.middleware');

const app = express();
app.set('trust proxy', 1);
app.use(helmet({ contentSecurityPolicy: false }));
app.use(cors({ origin: env.frontendUrl.split(',').map((origin) => origin.trim()), credentials: true }));
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true }));
if (env.nodeEnv !== 'test') app.use(morgan('dev'));
if (env.nodeEnv !== 'test') {
  app.use('/api', rateLimit({ windowMs: 15 * 60 * 1000, limit: 500, standardHeaders: 'draft-7' }));
}

app.get('/health', (_req, res) => {
  res.json({
    success: true,
    service: 'MediFlow AI API',
    description: 'AI-assisted clinical documentation and healthcare workflow platform',
    timestamp: new Date().toISOString()
  });
});
app.use('/api/docs', swaggerUi.serve, swaggerUi.setup(swaggerDocument, { customSiteTitle: 'MediFlow AI API' }));
app.get('/api/docs.json', (_req, res) => res.json(swaggerDocument));

app.use('/api/auth', require('./modules/auth/auth.routes'));
app.use('/api/users', require('./modules/users/user.routes'));
app.use('/api/doctors', require('./modules/doctors/doctor.routes'));
app.use('/api/patients', require('./modules/patients/patient.routes'));
app.use('/api/appointments', require('./modules/appointments/appointment.routes'));
app.use('/api/clinical-notes', require('./modules/clinical-notes/clinical-note.routes'));
app.use('/api/prescriptions', require('./modules/prescriptions/prescription.routes'));
app.use('/api/audit-logs', require('./modules/audit/audit.routes'));

app.use(notFound);
app.use(errorHandler);

module.exports = app;

