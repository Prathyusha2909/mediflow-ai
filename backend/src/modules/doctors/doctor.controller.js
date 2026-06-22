const prisma = require('../../config/prisma');

async function list(_req, res) {
  const doctors = await prisma.doctor.findMany({
    include: { user: { select: { id: true, name: true, email: true } } },
    orderBy: { user: { name: 'asc' } }
  });
  res.json({ success: true, data: doctors });
}

module.exports = { list };

