import { Router } from 'express';
import { AuthController } from '../controllers/authController';
import { validateRequest } from '../middleware/validation';
import { authenticate } from '../middleware/auth';
import { 
  authLimiter, 
  passwordResetLimiter, 
  registrationLimiter 
} from '../middleware/rateLimiter';
import {
  registerSchema,
  loginSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
  refreshTokenSchema,
} from '../validators/auth';

const router = Router();

// Public routes
router.post(
  '/register',
  registrationLimiter,
  validateRequest(registerSchema),
  AuthController.register
);

router.post(
  '/login',
  authLimiter,
  validateRequest(loginSchema),
  AuthController.login
);

router.post(
  '/forgot-password',
  passwordResetLimiter,
  validateRequest(forgotPasswordSchema),
  AuthController.forgotPassword
);

router.post(
  '/reset-password',
  validateRequest(resetPasswordSchema),
  AuthController.resetPassword
);

router.post(
  '/refresh-token',
  validateRequest(refreshTokenSchema),
  AuthController.refreshToken
);

// Protected routes
router.post(
  '/logout',
  authenticate,
  AuthController.logout
);

router.get(
  '/profile',
  authenticate,
  AuthController.getProfile
);

export default router;
