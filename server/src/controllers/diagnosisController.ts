import { Response } from 'express';
import path from 'path';
import fs from 'fs';
import { AuthenticatedRequest } from '../middleware/auth.js';
import { diagnosisService } from '../services/diagnosisService.js';
import { isRemoteUrl } from '../services/cloudinaryService.js';
import { successResponse, errorResponse } from '../utils/response.js';

/**
 * 1. Farmer creates diagnosis case with images
 */
export async function createCase(req: AuthenticatedRequest, res: Response): Promise<void> {
  try {
    const farmerId = req.user?.userId;
    if (!farmerId || req.user?.role !== 'farmer') {
      errorResponse(res, 'শুধুমাত্র কৃষকেরা রোগ নির্ণয়ের আবেদন করতে পারেন।', 403);
      return;
    }

    const {
      cropName,
      cropVariety,
      affectedPart,
      cropAgeStage,
      affectedArea,
      symptomsDescription,
      symptomsStartedAt,
      previousTreatment,
      division,
      district,
      upazila,
      additionalNotes
    } = req.body;

    if (!cropName || !cropName.trim()) {
      errorResponse(res, 'ফসলের নাম অবশ্যই উল্লেখ করতে হবে।', 400);
      return;
    }

    if (!affectedPart || !affectedPart.trim()) {
      errorResponse(res, 'আক্রান্ত অংশ (পাতা, কাণ্ড, ফল ইত্যাদি) নির্বাচন করুন।', 400);
      return;
    }

    if (!symptomsDescription || !symptomsDescription.trim()) {
      errorResponse(res, 'দৃশ্যমান লক্ষণ বা সমস্যার বিবরণ প্রদান করুন।', 400);
      return;
    }

    const files = req.files as Express.Multer.File[];
    if (!Array.isArray(files) || files.length === 0) {
      errorResponse(res, 'সঠিক রোগ নির্ণয়ের জন্য অন্তত একটি স্পষ্ট ছবি আপলোড করা আবশ্যক।', 400);
      return;
    }

    const result = await diagnosisService.createCase(
      farmerId,
      {
        cropName,
        cropVariety,
        affectedPart,
        cropAgeStage,
        affectedArea,
        symptomsDescription,
        symptomsStartedAt,
        previousTreatment,
        division,
        district,
        upazila,
        additionalNotes
      },
      files
    );

    successResponse(res, result, 'রোগ নির্ণয়ের আবেদন সফলভাবে দাখিল করা হয়েছে। এআই প্রাথমিক বিশ্লেষণ চলমান।', 201);
  } catch (err: any) {
    console.error('[Create Diagnosis Case Error]:', err);
    errorResponse(res, err?.message || 'কেস দাখিলে সমস্যা হয়েছে।', 500);
  }
}

/**
 * 2. Get Single Case Details (Enforces AI privacy filter for farmers)
 */
export async function getCaseDetails(req: AuthenticatedRequest, res: Response): Promise<void> {
  try {
    const caseId = req.params.id as string;
    const userId = req.user?.userId;
    const role = req.user?.role;

    if (!userId || !role) {
      errorResponse(res, 'অননুমোদিত অনুরোধ।', 401);
      return;
    }

    const caseData = await diagnosisService.getCaseById(caseId, { userId, role });
    if (!caseData) {
      errorResponse(res, 'রোগ নির্ণয় কেসটি খুঁজে পাওয়া যায়নি।', 404);
      return;
    }

    successResponse(res, caseData, 'কেসের বিস্তারিত লোড হয়েছে।', 200);
  } catch (err: any) {
    if (err.status === 403) {
      errorResponse(res, err.message, 403);
      return;
    }
    console.error('[Get Case Details Error]:', err);
    errorResponse(res, 'কেস লোড করতে ব্যর্থ হয়েছে।', 500);
  }
}

/**
 * 3. Farmer lists their own diagnosis cases
 */
export async function getFarmerCases(req: AuthenticatedRequest, res: Response): Promise<void> {
  try {
    const farmerId = req.user?.userId;
    if (!farmerId) {
      errorResponse(res, 'অননুমোদিত অনুরোধ।', 401);
      return;
    }

    const cases = await diagnosisService.getFarmerCases(farmerId);
    successResponse(res, cases, 'আপনার কেস তালিকা লোড হয়েছে।', 200);
  } catch (err: any) {
    console.error('[Get Farmer Cases Error]:', err);
    errorResponse(res, 'কেস তালিকা লোড করতে ব্যর্থ হয়েছে।', 500);
  }
}

/**
 * 4. Expert gets unassigned available queue
 */
export async function getAvailableCasesForExpert(req: AuthenticatedRequest, res: Response): Promise<void> {
  try {
    const expertId = req.user?.userId;
    if (!expertId || req.user?.role !== 'expert') {
      errorResponse(res, 'অননুমোদিত অনুরোধ।', 403);
      return;
    }

    const cases = await diagnosisService.getAvailableCasesForExpert(expertId);
    successResponse(res, cases, 'অপেক্ষমাণ কেস কিউ লোড হয়েছে।', 200);
  } catch (err: any) {
    console.error('[Get Available Cases Error]:', err);
    errorResponse(res, 'কেস কিউ লোড করতে সমস্যা হয়েছে।', 500);
  }
}

/**
 * 5. Expert gets assigned cases
 */
export async function getAssignedCasesForExpert(req: AuthenticatedRequest, res: Response): Promise<void> {
  try {
    const expertId = req.user?.userId;
    if (!expertId || req.user?.role !== 'expert') {
      errorResponse(res, 'অননুমোদিত অনুরোধ।', 403);
      return;
    }

    const cases = await diagnosisService.getAssignedCasesForExpert(expertId);
    successResponse(res, cases, 'গৃহীত কেস তালিকা লোড হয়েছে।', 200);
  } catch (err: any) {
    console.error('[Get Assigned Cases Error]:', err);
    errorResponse(res, 'কেস তালিকা লোড করতে সমস্যা হয়েছে।', 500);
  }
}

/**
 * 6. ATOMIC FIRST-EXPERT-ACCEPTS WORKFLOW
 */
export async function acceptCase(req: AuthenticatedRequest, res: Response): Promise<void> {
  try {
    const caseId = req.params.id as string;
    const expertId = req.user?.userId;
    const expertName = req.user?.name || 'কৃষি বিশেষজ্ঞ';

    if (!expertId || req.user?.role !== 'expert') {
      errorResponse(res, 'শুধুমাত্র অনুমোদিত বিশেষজ্ঞরা কেস গ্রহণ করতে পারেন।', 403);
      return;
    }

    const acceptedCase = await diagnosisService.acceptCase(caseId, expertId, expertName);
    successResponse(res, acceptedCase, 'কেসটি সফলভাবে পর্যালোচনার জন্য গ্রহণ করা হয়েছে।', 200);
  } catch (err: any) {
    if (err.status === 409) {
      errorResponse(res, err.message, 409);
      return;
    }
    console.error('[Accept Case Error]:', err);
    errorResponse(res, err?.message || 'কেস গ্রহণে ব্যর্থ হয়েছে।', 400);
  }
}

/**
 * 7. Expert requests additional information or images
 */
export async function requestMoreInfo(req: AuthenticatedRequest, res: Response): Promise<void> {
  try {
    const caseId = req.params.id as string;
    const expertId = req.user?.userId;
    const expertName = req.user?.name || 'কৃষি বিশেষজ্ঞ';
    const { notes } = req.body;

    if (!notes || !notes.trim()) {
      errorResponse(res, 'প্রয়োজনীয় তথ্যের বিবরণ উল্লেখ করুন।', 400);
      return;
    }

    await diagnosisService.requestMoreInfo(caseId, expertId!, expertName, notes);
    successResponse(res, null, 'কৃষকের নিকট অতিরিক্ত তথ্যের অনুরোধ পাঠানো হয়েছে।', 200);
  } catch (err: any) {
    console.error('[Request Info Error]:', err);
    errorResponse(res, err?.message || 'অনুরোধ পাঠাতে সমস্যা হয়েছে।', 400);
  }
}

/**
 * 8. Expert adds internal note
 */
export async function addExpertNote(req: AuthenticatedRequest, res: Response): Promise<void> {
  try {
    const caseId = req.params.id as string;
    const expertId = req.user?.userId;
    const { note } = req.body;

    if (!note || !note.trim()) {
      errorResponse(res, 'নোটের বিবরণ ফাঁকা হতে পারে না।', 400);
      return;
    }

    const savedNote = await diagnosisService.addExpertNote(caseId, expertId!, note);
    successResponse(res, savedNote, 'নোট সংরক্ষিত হয়েছে।', 201);
  } catch (err: any) {
    console.error('[Add Note Error]:', err);
    errorResponse(res, err?.message || 'নোট সংরক্ষণ ব্যর্থ হয়েছে।', 500);
  }
}

/**
 * 9. Expert publishes final digital prescription
 */
export async function publishPrescription(req: AuthenticatedRequest, res: Response): Promise<void> {
  try {
    const caseId = req.params.id as string;
    const expertId = req.user?.userId;
    const expertName = req.user?.name || 'কৃষি বিশেষজ্ঞ';

    const {
      confirmedDiagnosis,
      diseaseCategory,
      observedEvidence,
      culturalManagement,
      chemicalManagement,
      medicines,
      safetyPrecautions,
      preHarvestInterval,
      preventionTips,
      followUpDate,
      additionalInstructions
    } = req.body;

    if (!confirmedDiagnosis || !confirmedDiagnosis.trim()) {
      errorResponse(res, 'চূড়ান্ত রোগ নির্ণয় অবশ্যই প্রদান করতে হবে।', 400);
      return;
    }

    if (!diseaseCategory || !diseaseCategory.trim()) {
      errorResponse(res, 'রোগের ধরন বা ক্যাটাগরি নির্বাচন করুন।', 400);
      return;
    }

    if (!observedEvidence || !observedEvidence.trim()) {
      errorResponse(res, 'লক্ষণ ও পর্যবেক্ষণের প্রমাণাদি উল্লেখ করুন।', 400);
      return;
    }

    const prescription = await diagnosisService.publishPrescription(
      caseId,
      expertId!,
      expertName,
      {
        confirmedDiagnosis,
        diseaseCategory,
        observedEvidence,
        culturalManagement,
        chemicalManagement,
        medicines,
        safetyPrecautions,
        preHarvestInterval,
        preventionTips,
        followUpDate,
        additionalInstructions
      }
    );

    successResponse(res, prescription, 'ডিজিটাল প্রেসক্রিপশন সফলভাবে প্রকাশিত হয়েছে।', 201);
  } catch (err: any) {
    console.error('[Publish Prescription Error]:', err);
    errorResponse(res, err?.message || 'প্রেসক্রিপশন প্রকাশে সমস্যা হয়েছে।', 400);
  }
}

/**
 * 10. Farmer submits follow-up report & new photos
 */
export async function submitFollowup(req: AuthenticatedRequest, res: Response): Promise<void> {
  try {
    const caseId = req.params.id as string;
    const farmerId = req.user?.userId;
    const farmerName = req.user?.name || 'কৃষক';

    const { symptomProgression, treatmentAdherence } = req.body;
    const observations = req.body.observations || req.body.farmerObservations;

    if (!symptomProgression || !['improved', 'unchanged', 'worsened'].includes(symptomProgression)) {
      errorResponse(res, 'লক্ষণ পরিবর্তনের অগ্রগতি (উন্নতি / অপরিবর্তিত / অবনতি) নির্বাচন করুন।', 400);
      return;
    }

    if (!observations || !observations.trim()) {
      errorResponse(res, 'বর্তমান অবস্থা বা পর্যবেক্ষণের বিবরণ লিখুন।', 400);
      return;
    }

    const files = req.files as Express.Multer.File[];
    const followup = await diagnosisService.submitFollowup(
      caseId,
      farmerId!,
      farmerName,
      {
        symptomProgression,
        treatmentAdherence,
        observations
      },
      files || []
    );

    successResponse(res, followup, 'ফলো-আপ তথ্য ও ছবি সফলভাবে জমা দেওয়া হয়েছে।', 201);
  } catch (err: any) {
    console.error('[Submit Followup Error]:', err);
    errorResponse(res, err?.message || 'ফলো-আপ দাখিলে সমস্যা হয়েছে।', 400);
  }
}

/**
 * 11. Expert marks case resolved
 */
export async function resolveCase(req: AuthenticatedRequest, res: Response): Promise<void> {
  try {
    const caseId = req.params.id as string;
    const expertId = req.user?.userId;
    const expertName = req.user?.name || 'কৃষি বিশেষজ্ঞ';
    const { resolutionNotes } = req.body;

    await diagnosisService.resolveCase(caseId, expertId!, expertName, resolutionNotes, req.user?.role);
    successResponse(res, null, 'কেসটি সফলভাবে সমাধান সম্পন্ন হিসেবে চিহ্নিত করা হয়েছে।', 200);
  } catch (err: any) {
    console.error('[Resolve Case Error]:', err);
    errorResponse(res, err?.message || 'কেস সমাধানে সমস্যা হয়েছে।', 400);
  }
}

/**
 * 11b. Expert or Admin reopens case
 */
export async function reopenCase(req: AuthenticatedRequest, res: Response): Promise<void> {
  try {
    const caseId = req.params.id as string;
    const actorId = req.user?.userId;
    const actorName = req.user?.name || (req.user?.role === 'admin' ? 'সুপার অ্যাডমিন' : 'কৃষি বিশেষজ্ঞ');
    const { reason } = req.body;

    await diagnosisService.reopenCase(caseId, actorId!, actorName, reason, req.user?.role);
    successResponse(res, null, 'কেসটি পুনরায় সফলভাবে পর্যালোচনার জন্য সক্রিয় করা হয়েছে।', 200);
  } catch (err: any) {
    console.error('[Reopen Case Error]:', err);
    errorResponse(res, err?.message || 'কেস পুনরায় সক্রিয় করতে ব্যর্থ হয়েছে।', 400);
  }
}

/**
 * 12. Super Admin lists all cases
 */
export async function getAllCasesForAdmin(req: AuthenticatedRequest, res: Response): Promise<void> {
  try {
    if (req.user?.role !== 'admin') {
      errorResponse(res, 'অননুমোদিত অনুরোধ।', 403);
      return;
    }

    const { status, search } = req.query as { status?: string; search?: string };
    const cases = await diagnosisService.getAllCasesForAdmin({ status, search });
    successResponse(res, cases, 'সকল রোগ নির্ণয় কেস তালিকা লোড হয়েছে।', 200);
  } catch (err: any) {
    console.error('[Admin Get Cases Error]:', err);
    errorResponse(res, 'কেস তালিকা লোড করতে ব্যর্থ হয়েছে।', 500);
  }
}

/**
 * 13. Super Admin reassigns case with reason
 */
export async function reassignCaseByAdmin(req: AuthenticatedRequest, res: Response): Promise<void> {
  try {
    if (req.user?.role !== 'admin') {
      errorResponse(res, 'অননুমোদিত অনুরোধ।', 403);
      return;
    }

    const caseId = req.params.id as string;
    const adminId = req.user.userId;
    const adminName = req.user.name || 'সুপার অ্যাডমিন';
    const { newExpertId, reason } = req.body;

    if (!newExpertId) {
      errorResponse(res, 'নতুন বিশেষজ্ঞ নির্বাচন করুন।', 400);
      return;
    }

    if (!reason || !reason.trim()) {
      errorResponse(res, 'পুনর্নির্ধারণের কারণ উল্লেখ করা আবশ্যক।', 400);
      return;
    }

    await diagnosisService.reassignCaseByAdmin(caseId, adminId, adminName, newExpertId, reason);
    successResponse(res, null, 'কেসটি সফলভাবে নতুন বিশেষজ্ঞের নিকট পুনর্নির্ধারণ করা হয়েছে।', 200);
  } catch (err: any) {
    console.error('[Admin Reassign Error]:', err);
    errorResponse(res, err?.message || 'পুনর্নির্ধারণ ব্যর্থ হয়েছে।', 400);
  }
}

/**
 * 14. Secure authenticated image retrieval
 */
export async function getImage(req: AuthenticatedRequest, res: Response): Promise<void> {
  try {
    const imageId = req.params.id as string;
    const user = req.user ? { userId: req.user.userId, role: req.user.role } : undefined;

    const result = await diagnosisService.getImageById(imageId, user);

    if (result.status === 'FORBIDDEN') {
      errorResponse(res, 'এই ছবিতে প্রবেশের অনুমতি আপনার নেই।', 403);
      return;
    }

    if (result.status === 'NOT_FOUND' || !result.filePath) {
      errorResponse(res, 'ছবি পাওয়া যায়নি।', 404);
      return;
    }

    if (isRemoteUrl(result.filePath)) {
      res.redirect(302, result.filePath);
      return;
    }

    res.setHeader('Content-Type', result.mimeType || 'image/jpeg');
    res.sendFile(path.resolve(result.filePath));
  } catch (err: any) {
    console.error('[Get Image Error]:', err);
    errorResponse(res, 'ছবি লোড করতে সমস্যা হয়েছে।', 500);
  }
}
