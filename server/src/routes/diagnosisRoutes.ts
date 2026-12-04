import { Router } from 'express';
import { authenticate, optionalAuthenticate, requireRole, requireVerifiedExpert } from '../middleware/auth.js';
import { diagnosisImageUpload } from '../middleware/diagnosisImageUpload.js';
import * as diagnosisController from '../controllers/diagnosisController.js';

const router = Router();

// ============================================================================
// Public / Authenticated Media Streaming
// (Supports query param token for standard browser img tags)
// ============================================================================
router.get('/images/:id', optionalAuthenticate, diagnosisController.getImage);

// ============================================================================
// Farmer Endpoints
// ============================================================================
// Submit new diagnosis case with up to 5 images
router.post(
  '/cases',
  authenticate,
  requireRole('farmer'),
  diagnosisImageUpload.array('images', 5),
  diagnosisController.createCase
);

// Get farmer's own diagnosis cases list
router.get(
  '/farmer/cases',
  authenticate,
  requireRole('farmer'),
  diagnosisController.getFarmerCases
);

// Submit follow-up progress and new photos
router.post(
  '/cases/:id/follow-up',
  authenticate,
  requireRole('farmer'),
  diagnosisImageUpload.array('images', 5),
  diagnosisController.submitFollowup
);

// ============================================================================
// Expert Endpoints
// ============================================================================
// Queue of unassigned cases available for any verified expert to claim
router.get(
  '/expert/available',
  authenticate,
  requireRole('expert'),
  requireVerifiedExpert,
  diagnosisController.getAvailableCasesForExpert
);

// Queue of cases currently assigned to the logged-in expert
router.get(
  '/expert/assigned',
  authenticate,
  requireRole('expert'),
  requireVerifiedExpert,
  diagnosisController.getAssignedCasesForExpert
);

// Atomic first-expert-accepts endpoint (Prevents race conditions)
router.post(
  '/cases/:id/accept',
  authenticate,
  requireRole('expert'),
  requireVerifiedExpert,
  diagnosisController.acceptCase
);

// Request more info / clear photos from farmer
router.post(
  '/cases/:id/request-info',
  authenticate,
  requireRole('expert'),
  requireVerifiedExpert,
  diagnosisController.requestMoreInfo
);

// Add private expert internal clinical note
router.post(
  '/cases/:id/notes',
  authenticate,
  requireRole('expert'),
  requireVerifiedExpert,
  diagnosisController.addExpertNote
);

// Publish or revise versioned digital prescription
router.post(
  '/cases/:id/prescription',
  authenticate,
  requireRole('expert'),
  requireVerifiedExpert,
  diagnosisController.publishPrescription
);

// Resolve and close case
router.post(
  '/cases/:id/resolve',
  authenticate,
  requireRole('expert', 'admin'),
  diagnosisController.resolveCase
);

// Reopen a resolved case
router.post(
  '/cases/:id/reopen',
  authenticate,
  requireRole('expert', 'admin'),
  diagnosisController.reopenCase
);

// ============================================================================
// Super Admin Governance Endpoints
// ============================================================================
// View all diagnosis cases with filter and search
router.get(
  '/admin/cases',
  authenticate,
  requireRole('admin'),
  diagnosisController.getAllCasesForAdmin
);

// Reassign case with mandatory audited reason
router.post(
  '/admin/cases/:id/reassign',
  authenticate,
  requireRole('admin'),
  diagnosisController.reassignCaseByAdmin
);

// ============================================================================
// Shared Detail Endpoint (Strict role-based privacy filter applied in service)
// ============================================================================
router.get(
  '/cases/:id',
  authenticate,
  diagnosisController.getCaseDetails
);

export default router;
