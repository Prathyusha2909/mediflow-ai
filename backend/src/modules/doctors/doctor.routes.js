const router = require('express').Router();
const asyncHandler = require('../../utils/asyncHandler');
const { authenticate } = require('../../middleware/auth.middleware');
const controller = require('./doctor.controller');

router.get('/', authenticate, asyncHandler(controller.list));

module.exports = router;
