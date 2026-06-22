const router = require('express').Router();
const asyncHandler = require('../../utils/asyncHandler');
const validate = require('../../middleware/validate.middleware');
const { authenticate } = require('../../middleware/auth.middleware');
const { authorize } = require('../../middleware/role.middleware');
const controller = require('./patient.controller');
const schemas = require('./patient.validation');

router.use(authenticate);
router.post('/', authorize('DOCTOR'), validate(schemas.createPatientSchema), asyncHandler(controller.create));
router.get('/', authorize('DOCTOR', 'ADMIN'), asyncHandler(controller.list));
router.get('/:id', validate(schemas.patientIdSchema), asyncHandler(controller.get));
router.put('/:id', authorize('DOCTOR'), validate(schemas.updatePatientSchema), asyncHandler(controller.update));

module.exports = router;

