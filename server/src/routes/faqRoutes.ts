import { Router } from 'express';
import * as faqController from '../controllers/faqController.js';
import { authenticate, requireRole } from '../middleware/auth.js';

const router = Router();

router.get('/categories', faqController.getFaqCategories);
router.get('/', faqController.getFaqs);
router.get('/:id', faqController.getFaqById);

router.post('/', authenticate, requireRole('admin'), faqController.addFaq);
router.delete('/:id', authenticate, requireRole('admin'), faqController.deleteFaq);

export default router;
