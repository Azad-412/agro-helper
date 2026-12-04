import { Request, Response, NextFunction } from 'express';
import * as cropService from '../services/cropService.js';
import { successResponse, errorResponse } from '../utils/response.js';
import { AuthenticatedRequest } from '../middleware/auth.js';

export async function getCrops(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { categorySlug, status, search } = req.query;
    const crops = await cropService.getAllCrops({
      categorySlug: categorySlug as string,
      status: status as string,
      search: search as string
    });
    successResponse(res, crops);
  } catch (err: any) {
    next(err);
  }
}

export async function getCropById(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const id = req.params.id as string;
    const crop = await cropService.getCropById(id);
    if (!crop) {
      errorResponse(res, 'ফসল পাওয়া যায়নি।', 404);
      return;
    }
    successResponse(res, crop);
  } catch (err: any) {
    next(err);
  }
}

export async function getCategories(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const categories = await cropService.getCropCategories();
    successResponse(res, categories);
  } catch (err: any) {
    next(err);
  }
}

export async function addCrop(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const { nameBn, categorySlug } = req.body;
    if (!nameBn || !categorySlug) {
      errorResponse(res, 'ফসলের বাংলা নাম এবং ক্যাটাগরি আবশ্যক।', 400);
      return;
    }

    const created = await cropService.addCrop(req.body, req.user?.name || 'আজাদ (সিস্টেম অ্যাডমিন)');
    successResponse(res, created, 'নতুন ফসল সফলভাবে ক্যাটালগে যুক্ত হয়েছে।', 201);
  } catch (err: any) {
    next(err);
  }
}

export async function updateCrop(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const id = req.params.id as string;
    const updated = await cropService.updateCrop(id, req.body, req.user?.name || 'আজাদ (সিস্টেম অ্যাডমিন)');
    successResponse(res, updated, 'ফসল বিবরণ সফলভাবে আপডেট হয়েছে।');
  } catch (err: any) {
    next(err);
  }
}

export async function deleteCrop(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const id = req.params.id as string;
    await cropService.deleteCrop(id, req.user?.name || 'আজাদ (সিস্টেম অ্যাডমিন)');
    successResponse(res, { deleted: true }, 'ফসল ক্যাটালগ থেকে সফলভাবে মুছে ফেলা হয়েছে।');
  } catch (err: any) {
    next(err);
  }
}
