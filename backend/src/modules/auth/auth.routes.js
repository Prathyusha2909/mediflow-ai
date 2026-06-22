const router = require('express').Router();
const asyncHandler = require('../../utils/asyncHandler');
const validate = require('../../middleware/validate.middleware');
const { authenticate } = require('../../middleware/auth.middleware');
const controller = require('./auth.controller');
const validation = require('./auth.validation');

router.post('/register', validate(validation.registerSchema), asyncHandler(controller.register));
router.post('/login', validate(validation.loginSchema), asyncHandler(controller.login));
router.get('/me', authenticate, asyncHandler(controller.me));

module.exports = router;

