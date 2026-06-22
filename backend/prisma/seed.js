const { PrismaClient, Role, AppointmentStatus } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
  const passwordHash = await bcrypt.hash('Demo123!', 12);

  const doctorUser = await prisma.user.upsert({
    where: { email: 'doctor@mediflow.dev' },
    update: {},
    create: {
      name: 'Dr. Maya Patel',
      email: 'doctor@mediflow.dev',
      passwordHash,
      role: Role.DOCTOR,
      doctor: { create: { specialty: 'General Medicine', licenseNumber: 'DEMO-1001' } }
    },
    include: { doctor: true }
  });

  const patientUser = await prisma.user.upsert({
    where: { email: 'patient@mediflow.dev' },
    update: {},
    create: {
      name: 'Alex Morgan',
      email: 'patient@mediflow.dev',
      passwordHash,
      role: Role.PATIENT,
      patient: {
        create: {
          name: 'Alex Morgan',
          age: 31,
          gender: 'Non-binary',
          phone: '+1 555 010 2020',
          allergies: 'Penicillin',
          emergencyContact: '+1 555 010 2021'
        }
      }
    },
    include: { patient: true }
  });

  await prisma.user.upsert({
    where: { email: 'admin@mediflow.dev' },
    update: {},
    create: { name: 'MediFlow Admin', email: 'admin@mediflow.dev', passwordHash, role: Role.ADMIN }
  });

  const existing = await prisma.appointment.findFirst({
    where: { doctorId: doctorUser.doctor.id, patientId: patientUser.patient.id }
  });
  if (!existing) {
    await prisma.appointment.create({
      data: {
        doctorId: doctorUser.doctor.id,
        patientId: patientUser.patient.id,
        dateTime: new Date(Date.now() + 86400000),
        reason: 'Follow-up consultation',
        status: AppointmentStatus.CONFIRMED
      }
    });
  }
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());

