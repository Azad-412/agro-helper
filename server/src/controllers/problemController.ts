import { Request, Response, NextFunction } from 'express';
import * as problemService from '../services/problemService.js';
import { uploadFileToCloudinary } from '../services/cloudinaryService.js';
import { successResponse, errorResponse } from '../utils/response.js';
import { AuthenticatedRequest } from '../middleware/auth.js';

export async function getProblems(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const { status, priority, category, expertId, search } = req.query;
    let targetFarmerId = req.query.farmerId as string | undefined;

    // Strict Role-Based Data Isolation:
    // Farmers can strictly ONLY view their own problems!
    if (req.user?.role === 'farmer') {
      targetFarmerId = req.user.userId;
    }

    const problems = await problemService.getAllProblems({
      status: status as string,
      priority: priority as string,
      category: category as string,
      farmerId: targetFarmerId,
      expertId: expertId as string,
      search: search as string
    });
    successResponse(res, problems);
  } catch (err: any) {
    next(err);
  }
}

export async function getProblemById(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const id = req.params.id as string;
    const problem = await problemService.getProblemById(id);
    if (!problem) {
      errorResponse(res, 'সমস্যাটি পাওয়া যায়নি।', 404);
      return;
    }

    // Role-based authorization: farmers can only see their own problem details
    if (req.user?.role === 'farmer' && problem.farmerId !== req.user.userId) {
      errorResponse(res, 'এই সমস্যার তথ্য দেখার অনুমতি আপনার নেই।', 403);
      return;
    }

    successResponse(res, problem);
  } catch (err: any) {
    next(err);
  }
}

export async function createProblem(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const { cropName, cropId, title, description, category, cropCategory, priority, urgency, imageUrl } = req.body;
    const finalCategory = category || cropCategory || 'রোগ ও বালাই';
    const finalPriority = priority || urgency || 'normal';

    if (!cropName || !title || !description || !finalCategory) {
      errorResponse(res, 'ফসলের নাম, শিরোনাম, বিবরণ এবং ক্যাটাগরি আবশ্যক।', 400);
      return;
    }

    const farmerId = req.user?.userId;
    if (!farmerId) {
      errorResponse(res, 'অথেনটিকেশন ব্যর্থ।', 401);
      return;
    }

    const created = await problemService.createProblem({
      farmerId,
      cropName,
      cropId,
      title,
      description,
      category: finalCategory,
      priority: finalPriority,
      imageUrl
    });

    successResponse(res, created, 'কৃষি সমস্যা সফলভাবে দাখিল হয়েছে। বিশেষজ্ঞরা দ্রুত পর্যালোচনা করবেন।', 201);
  } catch (err: any) {
    next(err);
  }
}

export async function uploadProblemImage(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const file = req.file;
    if (!file) {
      errorResponse(res, 'কোনো ছবি ফাইল নির্বাচন করা হয়নি।', 400);
      return;
    }

    const cloudUrl = await uploadFileToCloudinary(file.path, 'agrohelper/problems', file.mimetype, true);
    const imageUrl = cloudUrl || `/uploads/problems/${file.filename}`;
    successResponse(res, { imageUrl, filename: file.filename }, 'আক্রান্ত ফসলের ছবি সফলভাবে আপলোড হয়েছে।', 201);
  } catch (err: any) {
    next(err);
  }
}

export async function assignExpert(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const id = req.params.id as string;
    const { expertId } = req.body;
    if (!expertId) {
      errorResponse(res, 'বিশেষজ্ঞ নির্বাচন আবশ্যক।', 400);
      return;
    }

    const updated = await problemService.assignExpertToProblem(
      id,
      expertId,
      req.user?.name || 'আজাদ (সিস্টেম অ্যাডমিন)'
    );

    successResponse(res, updated, 'সমস্যাটিতে সফলভাবে বিশেষজ্ঞ নিয়োগ করা হয়েছে।');
  } catch (err: any) {
    next(err);
  }
}

export async function updateStatus(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const id = req.params.id as string;
    const { status, solutionNote } = req.body;
    if (!status || !['new', 'in-progress', 'resolved'].includes(status)) {
      errorResponse(res, 'অবৈধ স্ট্যাটাস।', 400);
      return;
    }

    const updated = await problemService.updateProblemStatus(
      id,
      status,
      solutionNote,
      req.user?.name || 'আজাদ (সিস্টেম অ্যাডমিন)'
    );

    successResponse(res, updated, `সমস্যার স্ট্যাটাস ${status} নির্ধারণ করা হয়েছে।`);
  } catch (err: any) {
    next(err);
  }
}

export async function updatePriority(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const id = req.params.id as string;
    const { priority } = req.body;
    if (!priority || !['high', 'medium', 'normal'].includes(priority)) {
      errorResponse(res, 'অবৈধ অগ্রাধিকার।', 400);
      return;
    }

    const updated = await problemService.updateProblemPriority(
      id,
      priority,
      req.user?.name || 'আজাদ (সিস্টেম অ্যাডমিন)'
    );

    successResponse(res, updated, `অগ্রাধিকার ${priority} আপডেট করা হয়েছে।`);
  } catch (err: any) {
    next(err);
  }
}

export async function resolveWithPrescription(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const id = req.params.id as string;
    const { diagnosis, advice, recommendations, medicines, preventionTips, preventiveMeasures, followUpDate } = req.body;
    const finalAdvice = advice || recommendations;
    const finalPrevention = preventionTips || preventiveMeasures;

    if (!diagnosis || !finalAdvice) {
      errorResponse(res, 'রোগের ডায়াগনোসিস এবং পরামর্শ বিবরণ আবশ্যক।', 400);
      return;
    }

    const expertId = req.user?.userId;
    if (!expertId) {
      errorResponse(res, 'অথেনটিকেশন ব্যর্থ।', 401);
      return;
    }

    const resolved = await problemService.providePrescription({
      problemId: id,
      expertId,
      diagnosis,
      advice: finalAdvice,
      medicines,
      preventionTips: finalPrevention,
      followUpDate
    });

    const responseData = {
      ...(resolved || {}),
      problem: resolved,
      prescription: resolved?.prescription
    };

    successResponse(res, responseData, 'ডিজিটাল প্রেসক্রিপশন সফলভাবে জমা দেওয়া হয়েছে এবং সমস্যাটি সমাধান হয়েছে।');
  } catch (err: any) {
    next(err);
  }
}

export async function getMyPrescriptions(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const farmerId = req.user?.userId;
    if (!farmerId) {
      errorResponse(res, 'অননুমোদিত অনুরোধ।', 401);
      return;
    }
    const { search, cropName } = req.query;
    const prescriptions = await problemService.getFarmerPrescriptions(farmerId, {
      search: search as string,
      cropName: cropName as string
    });
    successResponse(res, prescriptions);
  } catch (err: any) {
    next(err);
  }
}

export async function getExpertPrescriptions(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const expertId = req.user?.role === 'expert' ? req.user.userId : undefined;
    const { search, cropName } = req.query;
    const prescriptions = await problemService.getExpertPrescriptions(expertId, {
      search: search as string,
      cropName: cropName as string
    });
    successResponse(res, prescriptions);
  } catch (err: any) {
    next(err);
  }
}

export async function acceptProblem(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const id = req.params.id as string;
    const expertId = req.user?.userId;
    if (!expertId) {
      errorResponse(res, 'অননুমোদিত অনুরোধ।', 401);
      return;
    }

    const updated = await problemService.acceptProblem(id, expertId);
    successResponse(res, updated, 'পরামর্শ অনুরোধটি সফলভাবে গ্রহণ করা হয়েছে।');
  } catch (err: any) {
    next(err);
  }
}

export async function submitFeedback(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const id = req.params.id as string;
    const { feedback, note, additionalInfoNeeded } = req.body;
    const feedbackText = feedback || note;

    if (!feedbackText || !feedbackText.trim()) {
      errorResponse(res, 'মতামত বা তথ্য অনুসন্ধানের বিবরণ আবশ্যক।', 400);
      return;
    }

    const expertId = req.user?.userId;
    if (!expertId) {
      errorResponse(res, 'অথেনটিকেশন ব্যর্থ।', 401);
      return;
    }

    const updated = await problemService.submitFeedback(
      id,
      expertId,
      feedbackText.trim(),
      Boolean(additionalInfoNeeded)
    );

    successResponse(res, updated, 'বিশেষজ্ঞ মতামত সফলভাবে জমা দেওয়া হয়েছে এবং কৃষককে অবহিত করা হয়েছে।');
  } catch (err: any) {
    next(err);
  }
}
