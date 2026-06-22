const prisma = require('../../config/prisma');

async function listAuditLogs(req, res) {
  const logs = await prisma.auditLog.findMany({
    orderBy: { createdAt: 'desc' },
    take: Math.min(Number(req.query.limit || 100), 200),
    include: { user: { select: { id: true, name: true, email: true, role: true } } }
  });
  res.json({ success: true, data: logs });
}

module.exports = { listAuditLogs };

