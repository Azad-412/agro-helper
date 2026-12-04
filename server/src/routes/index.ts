import { Router } from 'express';
import authRoutes from './authRoutes.js';
import userRoutes from './userRoutes.js';
import problemRoutes from './problemRoutes.js';
import cropRoutes from './cropRoutes.js';
import contentRoutes from './contentRoutes.js';
import notificationRoutes from './notificationRoutes.js';
import faqRoutes from './faqRoutes.js';
import supportRoutes from './supportRoutes.js';
import reportRoutes from './reportRoutes.js';
import settingsRoutes from './settingsRoutes.js';
import auditRoutes from './auditRoutes.js';
import searchRoutes from './searchRoutes.js';
import cropCareRoutes from './cropCareRoutes.js';
import aiRoutes from './aiRoutes.js';
import diagnosisRoutes from './diagnosisRoutes.js';
import * as settingsController from '../controllers/settingsController.js';

const router = Router();

// Health check endpoint
router.get('/health', (req, res) => {
  res.json({
    success: true,
    status: 'ok',
    system: 'AgroHelper REST API Server',
    version: '1.0.0-Phase11',
    database: 'connected',
    timestamp: new Date().toISOString()
  });
});

// Public Branding Configuration Endpoint (No authentication required)
router.get('/branding', settingsController.getPublicBranding);

// Mount modules
router.use('/auth', authRoutes);
router.use('/users', userRoutes);
router.use('/admin/users', userRoutes);
router.use('/problems', problemRoutes);
router.use('/crops', cropRoutes);
router.use('/content', contentRoutes);
router.use('/notifications', notificationRoutes);
router.use('/faqs', faqRoutes);
router.use('/support', supportRoutes);
router.use('/reports', reportRoutes);
router.use('/settings', settingsRoutes);
router.use('/audit', auditRoutes);
router.use('/search', searchRoutes);
router.use('/crop-care', cropCareRoutes);
router.use('/ai', aiRoutes);
router.use('/diagnosis', diagnosisRoutes);

export default router;
