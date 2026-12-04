import { Router } from 'express';
import * as cropCareController from '../controllers/cropCareController.js';
import { authenticate, requireRole } from '../middleware/auth.js';

const router = Router();

// All routes require authentication and farmer/admin role
router.use(authenticate, requireRole('farmer', 'admin'));

router.get('/', cropCareController.getActivities);
router.get('/stats', cropCareController.getStats);
router.get('/:id', cropCareController.getActivityById);
router.post('/', cropCareController.createActivity);
router.put('/:id', cropCareController.updateActivity);
router.patch('/:id/status', cropCareController.updateStatus);
router.delete('/:id', cropCareController.deleteActivity);

export default router;
