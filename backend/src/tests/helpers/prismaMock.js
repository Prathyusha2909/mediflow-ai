const model = () => ({
  findUnique: jest.fn(),
  findFirst: jest.fn(),
  findMany: jest.fn(),
  create: jest.fn(),
  update: jest.fn(),
  upsert: jest.fn(),
  delete: jest.fn()
});

module.exports = {
  user: model(),
  doctor: model(),
  patient: model(),
  appointment: model(),
  clinicalNote: model(),
  prescription: model(),
  aiSummary: model(),
  auditLog: model(),
  $disconnect: jest.fn()
};

