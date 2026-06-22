const service = require('./auth.service');
const { logAudit } = require('../audit/audit.service');

async function register(req, res) {
  const result = await service.register(req.validated.body);
  await logAudit({
    userId: result.user.id,
    action: 'REGISTER_SUCCESS',
    entity: 'User',
    entityId: result.user.id,
    ipAddress: req.ip
  });
  res.status(201).json({ success: true, data: result });
}

async function login(req, res) {
  try {
    const result = await service.login(req.validated.body.email, req.validated.body.password);
    await logAudit({
      userId: result.user.id,
      action: 'LOGIN_SUCCESS',
      entity: 'User',
      entityId: result.user.id,
      ipAddress: req.ip
    });
    res.json({ success: true, data: result });
  } catch (error) {
    await logAudit({
      action: 'LOGIN_FAILED',
      entity: 'User',
      ipAddress: req.ip,
      metadata: { email: req.validated.body.email }
    });
    throw error;
  }
}

async function me(req, res) {
  res.json({ success: true, data: req.user });
}

module.exports = { register, login, me };

