const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const prisma = require('../../config/prisma');
const env = require('../../config/env');
const ApiError = require('../../utils/ApiError');

const publicUser = (user) => ({
  id: user.id,
  name: user.name,
  email: user.email,
  role: user.role,
  doctor: user.doctor || null,
  patient: user.patient || null,
  createdAt: user.createdAt
});

const createToken = (user) => jwt.sign(
  { role: user.role, email: user.email },
  env.jwtSecret,
  { subject: user.id, expiresIn: env.jwtExpiresIn }
);

async function register(input) {
  const existing = await prisma.user.findUnique({ where: { email: input.email } });
  if (existing) throw new ApiError(409, 'An account with this email already exists.');

  const passwordHash = await bcrypt.hash(input.password, 12);
  const user = await prisma.user.create({
    data: {
      name: input.name,
      email: input.email,
      passwordHash,
      role: input.role,
      ...(input.role === 'DOCTOR'
        ? { doctor: { create: { specialty: input.specialty } } }
        : { patient: { create: { name: input.name, phone: input.phone } } })
    },
    include: { doctor: true, patient: true }
  });
  return { user: publicUser(user), token: createToken(user) };
}

async function login(email, password) {
  const user = await prisma.user.findUnique({
    where: { email },
    include: { doctor: true, patient: true }
  });
  if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
    throw new ApiError(401, 'Invalid email or password.');
  }
  return { user: publicUser(user), token: createToken(user) };
}

module.exports = { register, login, publicUser };

