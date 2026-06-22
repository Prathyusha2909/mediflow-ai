const jwt = require('jsonwebtoken');
const env = require('../config/env');
const prisma = require('../config/prisma');
const ApiError = require('../utils/ApiError');

async function authenticate(req, _res, next) {
  try {
    const header = req.headers.authorization;
    if (!header?.startsWith('Bearer ')) throw new ApiError(401, 'Authentication required.');

    const payload = jwt.verify(header.slice(7), env.jwtSecret);
    const user = await prisma.user.findUnique({
      where: { id: payload.sub },
      include: { doctor: true, patient: true }
    });
    if (!user) throw new ApiError(401, 'User account not found.');

    req.user = {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      doctorId: user.doctor?.id,
      patientId: user.patient?.id
    };
    next();
  } catch (error) {
    if (error instanceof ApiError) return next(error);
    return next(new ApiError(401, 'Invalid or expired access token.'));
  }
}

module.exports = { authenticate };

