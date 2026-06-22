const router = require('express').Router();
const asyncHandler = require('../../utils/asyncHandler');
const validate = require('../../middleware/validate.middleware');
const { authenticate } = require('../../middleware/auth.middleware');
const { authorize } = require('../../middleware/role.middleware');
const controller = require('./prescription.controller');
const schemas = require('./prescription.validation');

router.use(authenticate);
router.post('/', authorize('DOCTOR'), validate(schemas.createPrescriptionSchema), asyncHandler(controller.create));
router.get('/patient/:patientId', validate(schemas.patientIdSchema), asyncHandler(controller.listForPatient));
router.post('/:id/explain', validate(schemas.prescriptionIdSchema), asyncHandler(controller.explain));

module.exports = router;
