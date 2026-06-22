const router = require('express').Router();
const asyncHandler = require('../../utils/asyncHandler');
const validate = require('../../middleware/validate.middleware');
const { authenticate } = require('../../middleware/auth.middleware');
const controller = require('./appointment.controller');
const schemas = require('./appointment.validation');

router.use(authenticate);
router.post('/', validate(schemas.createAppointmentSchema), asyncHandler(controller.create));
router.get('/', asyncHandler(controller.list));
router.patch('/:id/status', validate(schemas.updateStatusSchema), asyncHandler(controller.updateStatus));

module.exports = router;

