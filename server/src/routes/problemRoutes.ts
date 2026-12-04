import { Router } from 'express';
import * as problemController from '../controllers/problemController.js';
import { authenticate, requireRole, requireVerifiedExpert } from '../middleware/auth.js';
import { problemImageUploadMiddleware } from '../middleware/problemImageUpload.js';

const router = Router();

// Image upload for crop problems (Farmers and Admins)
router.post('/upload-image', authenticate, requireRole('farmer', 'admin'), problemImageUploadMiddleware.single('image'), problemController.uploadProblemImage);

// Public / Authenticated listings
router.get('/', authenticate, problemController.getProblems);
router.get('/prescriptions/my', authenticate, requireRole('farmer'), problemController.getMyPrescriptions);
router.get('/farmer/prescriptions', authenticate, requireRole('farmer'), problemController.getMyPrescriptions);
router.get('/prescriptions/expert', authenticate, requireRole('expert', 'admin'), problemController.getExpertPrescriptions);
router.get('/expert/prescriptions', authenticate, requireRole('expert', 'admin'), problemController.getExpertPrescriptions);
router.get('/:id', authenticate, problemController.getProblemById);

// Farmer submit problem
router.post('/', authenticate, requireRole('farmer', 'admin'), problemController.createProblem);

// Expert accept problem
router.post('/:id/accept', authenticate, requireRole('expert', 'admin'), requireVerifiedExpert, problemController.acceptProblem);

// Admin actions: assign expert, update priority, update status
router.post('/:id/assign', authenticate, requireRole('admin'), problemController.assignExpert);
router.patch('/:id/assign', authenticate, requireRole('admin'), problemController.assignExpert);
router.patch('/:id/priority', authenticate, requireRole('admin'), problemController.updatePriority);
router.patch('/:id/status', authenticate, requireRole('admin', 'expert'), problemController.updateStatus);

// Expert feedback & request info
router.post('/:id/feedback', authenticate, requireRole('expert', 'admin'), requireVerifiedExpert, problemController.submitFeedback);
router.post('/:id/request-info', authenticate, requireRole('expert', 'admin'), requireVerifiedExpert, problemController.submitFeedback);

// Expert resolution & prescription
router.post('/:id/resolve', authenticate, requireRole('expert', 'admin'), requireVerifiedExpert, problemController.resolveWithPrescription);
router.post('/:id/prescription', authenticate, requireRole('expert', 'admin'), requireVerifiedExpert, problemController.resolveWithPrescription);

export default router;

