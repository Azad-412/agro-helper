import { Router } from 'express';
import * as authController from '../controllers/authController.js';
import { authenticate } from '../middleware/auth.js';

const router = Router();

// Public routes
router.post('/register/farmer', authController.registerFarmer);
router.post('/register/expert', authController.registerExpert);
router.post('/login', authController.login);
router.post('/admin/login', authController.adminLogin);

// Disabled self-service Forgot Password routes (users are assisted by AgroHelper support)
router.all('/forgot-password/request', authController.disabledPasswordReset);
router.all('/forgot-password/verify', authController.disabledPasswordReset);
router.all('/forgot-password/reset', authController.disabledPasswordReset);

// Protected routes
router.get('/me', authenticate, authController.getMe);
router.post('/logout', authenticate, authController.logout);

export default router;
