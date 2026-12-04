import { Response, NextFunction } from 'express';
import * as cropCareService from '../services/cropCareService.js';
import { successResponse, errorResponse } from '../utils/response.js';
import { AuthenticatedRequest } from '../middleware/auth.js';

export async function getActivities(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const farmerId = req.user?.userId;
    if (!farmerId) {
      errorResponse(res, 'অথেনটিকেশন ব্যর্থ।', 401);
      return;
    }

    const { cropName, activityType, status, dateFrom, dateTo, search } = req.query;

    const activities = await cropCareService.getAllActivities({
      farmerId,
      cropName: cropName as string,
      activityType: activityType as string,
      status: status as string,
      dateFrom: dateFrom as string,
      dateTo: dateTo as string,
      search: search as string
    });

    successResponse(res, activities);
  } catch (err: any) {
    next(err);
  }
}

export async function getStats(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const farmerId = req.user?.userId;
    if (!farmerId) {
      errorResponse(res, 'অথেনটিকেশন ব্যর্থ।', 401);
      return;
    }

    const { cropName } = req.query;
    const stats = await cropCareService.getStats(farmerId, cropName as string);
    successResponse(res, stats);
  } catch (err: any) {
    next(err);
  }
}

export async function getActivityById(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const farmerId = req.user?.userId;
    if (!farmerId) {
      errorResponse(res, 'অথেনটিকেশন ব্যর্থ।', 401);
      return;
    }

    const id = req.params.id as string;
    const activity = await cropCareService.getActivityById(id, farmerId);
    if (!activity) {
      errorResponse(res, 'কার্যক্রমটি পাওয়া যায়নি বা আপনার দেখার অনুমতি নেই।', 404);
      return;
    }

    successResponse(res, activity);
  } catch (err: any) {
    next(err);
  }
}

export async function createActivity(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const farmerId = req.user?.userId;
    if (!farmerId) {
      errorResponse(res, 'অথেনটিকেশন ব্যর্থ।', 401);
      return;
    }

    const {
      cropName,
      activityType,
      title,
      description,
      scheduledDate,
      scheduledTime,
      priority,
      irrigationMethod,
      waterAmount,
      durationMinutes,
      fertilizerName,
      recommendedAmount,
      appliedAmount,
      fertilizerUnit,
      pestOrDiseaseName,
      riskLevel,
      preventionNotes,
      observationNotes,
      plotName,
      notes
    } = req.body;

    if (!cropName || !activityType || !title || !scheduledDate) {
      errorResponse(res, 'ফসলের নাম, কার্যক্রমের ধরন, শিরোনাম এবং তারিখ আবশ্যক।', 400);
      return;
    }

    const created = await cropCareService.createActivity({
      farmerId,
      cropName,
      activityType,
      title,
      description,
      scheduledDate,
      scheduledTime,
      priority,
      irrigationMethod,
      waterAmount,
      durationMinutes,
      fertilizerName,
      recommendedAmount,
      appliedAmount,
      fertilizerUnit,
      pestOrDiseaseName,
      riskLevel,
      preventionNotes,
      observationNotes,
      plotName,
      notes
    });

    successResponse(res, created, 'পরিচর্যা কার্যক্রম সফলভাবে শিডিউল করা হয়েছে।', 201);
  } catch (err: any) {
    next(err);
  }
}

export async function updateActivity(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const farmerId = req.user?.userId;
    if (!farmerId) {
      errorResponse(res, 'অথেনটিকেশন ব্যর্থ।', 401);
      return;
    }

    const id = req.params.id as string;
    const updated = await cropCareService.updateActivity(id, farmerId, req.body);
    successResponse(res, updated, 'কার্যক্রম সফলভাবে আপডেট করা হয়েছে।');
  } catch (err: any) {
    next(err);
  }
}

export async function updateStatus(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const farmerId = req.user?.userId;
    if (!farmerId) {
      errorResponse(res, 'অথেনটিকেশন ব্যর্থ।', 401);
      return;
    }

    const id = req.params.id as string;
    const { status, completionNotes } = req.body;

    if (!status || !['pending', 'in-progress', 'completed', 'cancelled'].includes(status)) {
      errorResponse(res, 'সঠিক স্ট্যাটাস প্রদান করুন।', 400);
      return;
    }

    const updated = await cropCareService.updateActivityStatus(id, farmerId, status, completionNotes);
    successResponse(res, updated, 'কার্যক্রমের স্ট্যাটাস সফলভাবে পরিবর্তন হয়েছে।');
  } catch (err: any) {
    next(err);
  }
}

export async function deleteActivity(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const farmerId = req.user?.userId;
    if (!farmerId) {
      errorResponse(res, 'অথেনটিকেশন ব্যর্থ।', 401);
      return;
    }

    const id = req.params.id as string;
    const result = await cropCareService.deleteActivity(id, farmerId);
    successResponse(res, result, 'কার্যক্রমটি সফলভাবে মুছে ফেলা হয়েছে।');
  } catch (err: any) {
    next(err);
  }
}
