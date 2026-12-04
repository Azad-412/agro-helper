import { Router } from 'express';
import * as cropController from '../controllers/cropController.js';
import { authenticate, requireRole } from '../middleware/auth.js';

const router = Router();

// Public read routes
router.get('/categories', cropController.getCategories);
router.get('/', cropController.getCrops);
router.get('/:id', cropController.getCropById);

// Admin-only management
router.post('/', authenticate, requireRole('admin'), cropController.addCrop);
router.patch('/:id', authenticate, requireRole('admin'), cropController.updateCrop);
router.delete('/:id', authenticate, requireRole('admin'), cropController.deleteCrop);

export default router;
