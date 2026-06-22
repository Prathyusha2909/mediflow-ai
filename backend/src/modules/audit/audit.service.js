const prisma = require('../../config/prisma');

async function logAudit({ userId, action, entity, entityId, ipAddress, metadata }) {
  try {
    return await prisma.auditLog.create({
      data: { userId, action, entity, entityId, ipAddress, metadata }
    });
  } catch (error) {
    if (process.env.NODE_ENV !== 'test') console.error('Audit logging failed:', error.message);
    return null;
  }
}

module.exports = { logAudit };

