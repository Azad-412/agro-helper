import { Router } from 'express';
import * as settingsController from '../controllers/settingsController.js';
import { authenticate, requireRole } from '../middleware/auth.js';
import { logoUploadMiddleware } from '../middleware/logoUpload.js';

const router = Router();

router.get('/', authenticate, requireRole('admin'), settingsController.getSettings);
router.patch('/general', authenticate, requireRole('admin'), settingsController.updateGeneralSettings);
router.patch('/security', authenticate, requireRole('admin'), settingsController.updateSecuritySettings);
router.patch('/notifications', authenticate, requireRole('admin'), settingsController.updateNotificationSettings);
router.patch('/appearance', authenticate, requireRole('admin'), settingsController.updateAppearanceSettings);

// Global Branding & Logo Management (Admin-only endpoints)
router.get('/branding', authenticate, requireRole('admin'), settingsController.getAdminBranding);
router.post('/branding/logo', authenticate, requireRole('admin'), logoUploadMiddleware.single('logo'), settingsController.uploadLogo);
router.delete('/branding/logo', authenticate, requireRole('admin'), settingsController.resetLogo);

// Data backup & demo clean
router.get('/data/summary', authenticate, requireRole('admin'), settingsController.getDatabaseSummary);
router.get('/data/export', authenticate, requireRole('admin'), settingsController.exportDatabaseBackup);
router.post('/data/clean-demo', authenticate, requireRole('admin'), settingsController.clearDemoData);

export default router;
