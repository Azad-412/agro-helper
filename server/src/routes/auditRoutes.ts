import { Router } from 'express';
import * as auditController from '../controllers/auditController.js';
import { authenticate, requireRole } from '../middleware/auth.js';

const router = Router();

router.get('/logs', authenticate, requireRole('admin'), auditController.getAuditLogs);
router.get('/health', authenticate, requireRole('admin'), auditController.getHealth);

export default router;
