const router = require('express').Router();
const asyncHandler = require('../../utils/asyncHandler');
const validate = require('../../middleware/validate.middleware');
const { authenticate } = require('../../middleware/auth.middleware');
const { authorize } = require('../../middleware/role.middleware');
const controller = require('./clinical-note.controller');
const schemas = require('./clinical-note.validation');

router.use(authenticate);
router.post('/', authorize('DOCTOR'), validate(schemas.createNoteSchema), asyncHandler(controller.create));
router.get('/patient/:patientId', validate(schemas.patientIdSchema), asyncHandler(controller.listForPatient));
router.post('/:id/generate-summary', authorize('DOCTOR', 'ADMIN'), validate(schemas.noteIdSchema), asyncHandler(controller.generateSummary));

module.exports = router;

