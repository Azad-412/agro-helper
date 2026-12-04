import { Router } from 'express';
import * as notificationController from '../controllers/notificationController.js';
import { authenticate, requireRole } from '../middleware/auth.js';

const router = Router();

router.get('/', authenticate, notificationController.getNotifications);
router.patch('/read-all', authenticate, notificationController.markAllAsRead);
router.patch('/:id/read', authenticate, notificationController.markAsRead);
router.patch('/:id/unread', authenticate, notificationController.markAsUnread);
router.post('/', authenticate, requireRole('admin'), notificationController.sendNotification);
router.post('/broadcast', authenticate, requireRole('admin'), notificationController.sendNotification);
router.delete('/:id', authenticate, requireRole('admin'), notificationController.deleteNotification);

export default router;
