const router = require('express').Router();
const asyncHandler = require('../../utils/asyncHandler');
const { authenticate } = require('../../middleware/auth.middleware');
const { authorize } = require('../../middleware/role.middleware');
const controller = require('./user.controller');

router.get('/', authenticate, authorize('ADMIN'), asyncHandler(controller.list));

module.exports = router;

