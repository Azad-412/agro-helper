import { Router } from 'express';
import * as supportController from '../controllers/supportController.js';
import { authenticate, requireRole } from '../middleware/auth.js';

const router = Router();

// Tickets
router.get('/tickets', authenticate, supportController.getTickets);
router.get('/tickets/:id', authenticate, supportController.getTicketById);
router.post('/tickets', authenticate, supportController.createTicket);
router.patch('/tickets/:id/status', authenticate, requireRole('admin'), supportController.updateTicketStatus);
router.patch('/tickets/:id/priority', authenticate, requireRole('admin'), supportController.updateTicketPriority);
router.post('/tickets/:id/notes', authenticate, requireRole('admin'), supportController.addResolutionNote);

// Feedback
router.get('/feedback', authenticate, supportController.getFeedbacks);
router.patch('/feedback/:id/attention', authenticate, requireRole('admin'), supportController.toggleFeedbackAttention);

export default router;
