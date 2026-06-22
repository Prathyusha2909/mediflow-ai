const prisma = require('../../config/prisma');

async function list(_req, res) {
  const users = await prisma.user.findMany({
    select: { id: true, name: true, email: true, role: true, createdAt: true },
    orderBy: { createdAt: 'desc' }
  });
  res.json({ success: true, data: users });
}

module.exports = { list };

