import { Request, Response, NextFunction } from 'express';
import * as notificationService from '../services/notificationService.js';
import { successResponse, errorResponse } from '../utils/response.js';
import { AuthenticatedRequest } from '../middleware/auth.js';

export async function getNotifications(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { type, recipientType, search } = req.query;
    const authReq = req as AuthenticatedRequest;
    const notifications = await notificationService.getAllNotifications({
      type: type as string,
      recipientType: recipientType as string,
      search: search as string,
      userId: authReq.user?.userId,
      userRole: authReq.user?.role
    });
    successResponse(res, notifications);
  } catch (err: any) {
    next(err);
  }
}

export async function sendNotification(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const { title, message, recipientType, targetRole, type, isImmediate, scheduledFor } = req.body;
    const resolvedRecipient = recipientType || targetRole || 'all';

    if (!title || !message || !resolvedRecipient || !type) {
      errorResponse(res, 'শিরোনাম, বার্তা, প্রাপক এবং ধরণ আবশ্যক।', 400);
      return;
    }

    const created = await notificationService.createNotification(
      {
        title,
        message,
        recipientType: resolvedRecipient,
        type,
        scheduledFor
      },
      isImmediate !== false,
      req.user?.name || 'আজাদ (সিস্টেম অ্যাডমিন)'
    );

    successResponse(res, created, 'নোটিফিকেশন সফলভাবে পাঠানো হয়েছে।', 201);
  } catch (err: any) {
    next(err);
  }
}

export async function markAsRead(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const id = req.params.id as string;
    const result = await notificationService.markAsRead(id);
    successResponse(res, result, 'নোটিফিকেশন পড়া হয়েছে হিসেবে চিহ্নিত করা হয়েছে।');
  } catch (err: any) {
    next(err);
  }
}

export async function markAsUnread(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const id = req.params.id as string;
    const result = await notificationService.markAsUnread(id);
    successResponse(res, result, 'নোটিফিকেশন অপঠিত হিসেবে চিহ্নিত করা হয়েছে।');
  } catch (err: any) {
    next(err);
  }
}

export async function markAllAsRead(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const result = await notificationService.markAllAsRead(req.user?.userId, req.user?.role);
    successResponse(res, result, 'সকল নোটিফিকেশন পড়া হয়েছে হিসেবে চিহ্নিত করা হয়েছে।');
  } catch (err: any) {
    next(err);
  }
}

export async function deleteNotification(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const id = req.params.id as string;
    await notificationService.deleteNotification(id, req.user?.name || 'আজাদ (সিস্টেম অ্যাডমিন)');
    successResponse(res, { deleted: true }, 'নোটিফিকেশন সফলভাবে মুছে ফেলা হয়েছে।');
  } catch (err: any) {
    next(err);
  }
}
