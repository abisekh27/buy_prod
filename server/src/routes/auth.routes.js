const { Router } = require('express');
const authController = require('../controllers/auth.controller');
const authGuard = require('../middlewares/authGuard');
const { authLimiter } = require('../middlewares/rateLimiter');
const validate = require('../middlewares/validate');
const { loginSchema, refreshTokenSchema } = require('../validators/auth.validator');

const router = Router();

// Public routes with brute-force rate limiting and Zod schema validation
router.post('/login', authLimiter, validate(loginSchema), authController.login);
router.post('/refresh', authLimiter, validate(refreshTokenSchema), authController.refreshToken);

// Protected routes
router.get('/me', authGuard, authController.me);

module.exports = router;
