import { Router } from 'express';
import * as reportController from '../controllers/reportController.js';
import { authenticate, requireRole } from '../middleware/auth.js';

const router = Router();

router.get('/overview', authenticate, requireRole('admin'), reportController.getOverview);
router.get('/problems', authenticate, requireRole('admin'), reportController.getProblemAnalytics);
router.get('/experts', authenticate, requireRole('admin'), reportController.getExpertAnalytics);
router.get('/growth', authenticate, requireRole('admin'), reportController.getUserGrowth);
router.get('/problem-trends', authenticate, requireRole('admin'), reportController.getProblemTrends);
router.get('/monthly-resolution', authenticate, requireRole('admin'), reportController.getMonthlyResolution);
router.get('/regional', authenticate, requireRole('admin'), reportController.getRegionalAnalytics);
router.get('/support', authenticate, requireRole('admin'), reportController.getSupportAnalytics);

export default router;
