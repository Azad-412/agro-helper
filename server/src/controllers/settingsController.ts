import { Request, Response, NextFunction } from 'express';
import fs from 'fs';
import * as settingsService from '../services/settingsService.js';
import { uploadFileToCloudinary } from '../services/cloudinaryService.js';
import { successResponse, errorResponse } from '../utils/response.js';
import { AuthenticatedRequest } from '../middleware/auth.js';
import { validateSvgSafety } from '../middleware/logoUpload.js';

export async function getSettings(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const settings = await settingsService.getSettings();
    successResponse(res, settings);
  } catch (err: any) {
    next(err);
  }
}

export async function updateGeneralSettings(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const updated = await settingsService.updateSettings(
      { general: req.body },
      req.user?.name || 'আজাদ (সিস্টেম অ্যাডমিন)'
    );
    successResponse(res, updated, 'সাধারণ সিস্টেম সেটিংস সফলভাবে সংরক্ষিত হয়েছে।');
  } catch (err: any) {
    next(err);
  }
}

export async function updateSecuritySettings(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const updated = await settingsService.updateSettings(
      { security: req.body },
      req.user?.name || 'আজাদ (সিস্টেম অ্যাডমিন)'
    );
    successResponse(res, updated, 'নিরাপত্তা সেটিংস সফলভাবে আপডেট হয়েছে।');
  } catch (err: any) {
    next(err);
  }
}

export async function updateNotificationSettings(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const updated = await settingsService.updateSettings(
      { notifications: req.body },
      req.user?.name || 'আজাদ (সিস্টেম অ্যাডমিন)'
    );
    successResponse(res, updated, 'নোটিফিকেশন রুলস সফলভাবে আপডেট হয়েছে।');
  } catch (err: any) {
    next(err);
  }
}

export async function updateAppearanceSettings(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const updated = await settingsService.updateSettings(
      { appearance: req.body },
      req.user?.name || 'আজাদ (সিস্টেম অ্যাডমিন)'
    );
    successResponse(res, updated, 'প্রদর্শন সেটিংস সফলভাবে আপডেট হয়েছে।');
  } catch (err: any) {
    next(err);
  }
}

/**
 * Public branding endpoint: Accessible without authentication by all components & guests
 */
export async function getPublicBranding(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const branding = await settingsService.getPublicBranding();
    successResponse(res, branding);
  } catch (err: any) {
    next(err);
  }
}

/**
 * Super Admin branding endpoint
 */
export async function getAdminBranding(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const branding = await settingsService.getAdminBranding();
    successResponse(res, branding);
  } catch (err: any) {
    next(err);
  }
}

/**
 * Super Admin logo upload & replace handler
 */
export async function uploadLogo(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const file = req.file;
    if (!file) {
      errorResponse(res, 'কোনো লোগো ফাইল নির্বাচন করা হয়নি।', 400);
      return;
    }

    // SVG Content Security Sanitization Check
    if (file.mimetype === 'image/svg+xml' || file.originalname.toLowerCase().endsWith('.svg')) {
      const isSafe = validateSvgSafety(file.path);
      if (!isSafe) {
        try {
          if (fs.existsSync(file.path)) {
            fs.unlinkSync(file.path);
          }
        } catch {
          // ignore unlink error
        }
        errorResponse(res, 'নিরাপত্তা সতর্কতা: আপলোডকৃত SVG ফাইলে অননুমোদিত স্ক্রিপ্ট বা ক্ষতিকর কোড শনাক্ত হয়েছে।', 400);
        return;
      }
    }

    const cloudUrl = await uploadFileToCloudinary(file.path, 'agrohelper/branding', file.mimetype, true);
    const logoUrl = cloudUrl || `/uploads/branding/${file.filename}`;
    const adminActorName = req.user?.name || 'আজাদ (সিস্টেম অ্যাডমিন)';

    const updatedBranding = await settingsService.updatePlatformLogo(logoUrl, adminActorName);
    successResponse(res, updatedBranding, 'প্ল্যাটফর্মের নতুন গ্লোবাল লোগো সফলভাবে আপলোড ও কার্যকর করা হয়েছে।', 201);
  } catch (err: any) {
    next(err);
  }
}

/**
 * Super Admin reset logo to default fallback
 */
export async function resetLogo(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const adminActorName = req.user?.name || 'আজাদ (সিস্টেম অ্যাডমিন)';
    const defaultBranding = await settingsService.resetPlatformLogo(adminActorName);
    successResponse(res, defaultBranding, 'গ্লোবাল লোগো সফলভাবে ডিফল্ট অবস্থায় ফিরিয়ে আনা হয়েছে।');
  } catch (err: any) {
    next(err);
  }
}

export async function getDatabaseSummary(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const summary = await settingsService.getDatabaseSummary();
    successResponse(res, summary);
  } catch (err: any) {
    next(err);
  }
}

export async function exportDatabaseBackup(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const bundle = await settingsService.exportDatabaseBackup(req.user?.name || 'আজাদ (সিস্টেম অ্যাডমিন)');
    successResponse(res, bundle, 'সম্পূর্ণ ডেটাবেজ ব্যাকআপ সফলভাবে প্রস্তুত হয়েছে।');
  } catch (err: any) {
    next(err);
  }
}

export async function clearDemoData(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const result = await settingsService.clearDemoDataSafely(req.user?.name || 'আজাদ (সিস্টেম অ্যাডমিন)');
    successResponse(res, result, `নিরাপদভাবে ${result.clearedCount} টি পরীক্ষামূলক রেকর্ড পরিষ্কার করা হয়েছে।`);
  } catch (err: any) {
    next(err);
  }
}
