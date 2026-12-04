import { Router } from 'express';
import * as userController from '../controllers/userController.js';
import { authenticate, requireRole } from '../middleware/auth.js';

const router = Router();

// Public showcase of active, verified experts (No authentication required)
router.get('/public/experts', userController.getPublicExperts);

// Specific collections
router.get('/farmers', authenticate, requireRole('admin', 'expert'), userController.getFarmers);
router.delete('/farmers/:id', authenticate, requireRole('admin'), userController.permanentlyDeleteFarmer);
router.get('/experts', authenticate, userController.getExperts);

// Admin-only management routes
router.get('/', authenticate, requireRole('admin'), userController.getUsers);

// Profile update routes (authenticated user can update own profile, admin can update any)
router.put('/profile', authenticate, userController.updateMyProfile);
router.post('/change-password', authenticate, userController.changeMyPassword);
router.put('/:id/profile', authenticate, userController.updateProfileById);

router.get('/:id', authenticate, userController.getUserById);
router.get('/:id/details', authenticate, requireRole('admin'), userController.getUserDetails);
router.post('/:id/reset-password', authenticate, requireRole('admin'), userController.resetUserPassword);
router.patch('/:id/verify', authenticate, requireRole('admin'), userController.verifyExpert);
router.patch('/:id/status', authenticate, requireRole('admin'), userController.updateAccountStatus);
router.patch('/:id/expert-details', authenticate, requireRole('admin'), userController.updateExpertDetails);
router.delete('/:id', authenticate, requireRole('admin'), userController.removeUser);
router.delete('/:id/permanent', authenticate, requireRole('admin'), userController.permanentlyDeleteUser);

export default router;
