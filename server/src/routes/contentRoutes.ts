import { Router } from 'express';
import * as contentController from '../controllers/contentController.js';
import { authenticate, requireRole } from '../middleware/auth.js';

const router = Router();

// Public read
router.get('/', contentController.getContents);
router.get('/bookmarks/my', authenticate, contentController.getMyBookmarks);
router.get('/:id', contentController.getContentById);

// Bookmarking
router.post('/:id/bookmark', authenticate, contentController.toggleBookmark);
router.delete('/:id/bookmark', authenticate, contentController.removeBookmark);

// Admin-only management
router.post('/', authenticate, requireRole('admin', 'expert'), contentController.addContent);
router.patch('/:id', authenticate, requireRole('admin', 'expert'), contentController.updateContent);
router.delete('/:id', authenticate, requireRole('admin'), contentController.deleteContent);

export default router;
