import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { authenticate, optionalAuthenticate } from '../middleware/auth.js';
import { aiAttachmentUpload } from '../middleware/aiAttachmentUpload.js';
import * as aiController from '../controllers/aiController.js';

const router = Router();

// Rate limiting for public chat endpoint to prevent abuse
const publicChatLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 30, // max 30 public requests per IP per 15 minutes
  skip: () => process.env.NODE_ENV === 'development',
  message: {
    success: false,
    error: 'অতিরিক্ত অনুরোধ করা হয়েছে। দয়া করে ১৫ মিনিট পর আবার চেষ্টা করুন।'
  },
  standardHeaders: true,
  legacyHeaders: false
});

// Rate limiting for authenticated user chat (generous, 120 per 15 minutes)
const userChatLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 120,
  skip: () => process.env.NODE_ENV === 'development',
  message: {
    success: false,
    error: 'অতিরিক্ত চ্যাট অনুরোধ। কিছুক্ষণ বিরতি দিয়ে পুনরায় চেষ্টা করুন।'
  },
  standardHeaders: true,
  legacyHeaders: false
});

// Public Guest Chat Endpoint (supports text and optional attachments)
router.post('/public-chat', publicChatLimiter, aiAttachmentUpload.array('attachments', 3), aiController.publicChat);
router.post('/chat/public', publicChatLimiter, aiAttachmentUpload.array('attachments', 3), aiController.publicChat);

// Attachment stream / download (with ownership verification)
router.get('/attachments/:id', optionalAuthenticate, aiController.getAttachment);

// Authenticated Endpoints
router.use(authenticate);

router.post('/chat', userChatLimiter, aiAttachmentUpload.array('attachments', 3), aiController.chat);
router.get('/conversations', aiController.getConversations);
router.post('/conversations', aiController.createConversation);
router.get('/conversations/:id', aiController.getConversation);
router.patch('/conversations/:id', aiController.renameConversation);
router.delete('/conversations/:id', aiController.deleteConversation);
router.post('/conversations/:id/clear', aiController.clearConversation);

export default router;
