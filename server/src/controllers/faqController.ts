import { Request, Response, NextFunction } from 'express';
import * as faqService from '../services/faqService.js';
import { successResponse, errorResponse } from '../utils/response.js';
import { AuthenticatedRequest } from '../middleware/auth.js';

export async function getFaqs(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { categoryId, targetRole, search } = req.query;
    const faqs = await faqService.getAllFaqs({
      categoryId: categoryId as string,
      targetRole: targetRole as string,
      search: search as string
    });
    successResponse(res, faqs);
  } catch (err: any) {
    next(err);
  }
}

export async function getFaqById(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const id = req.params.id as string;
    const faq = await faqService.getFaqById(id);
    if (!faq) {
      errorResponse(res, 'FAQ পাওয়া যায়নি।', 404);
      return;
    }
    successResponse(res, faq);
  } catch (err: any) {
    next(err);
  }
}

export async function getFaqCategories(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const categories = await faqService.getFaqCategories();
    successResponse(res, categories);
  } catch (err: any) {
    next(err);
  }
}

export async function addFaq(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const { questionBn, answerBn, categoryId } = req.body;
    if (!questionBn || !answerBn || !categoryId) {
      errorResponse(res, 'প্রশ্ন, উত্তর এবং ক্যাটাগরি আবশ্যক।', 400);
      return;
    }

    const created = await faqService.addFaq(req.body, req.user?.name || 'আজাদ (সিস্টেম অ্যাডমিন)');
    successResponse(res, created, 'নতুন FAQ সফলভাবে যুক্ত হয়েছে।', 201);
  } catch (err: any) {
    next(err);
  }
}

export async function deleteFaq(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const id = req.params.id as string;
    await faqService.deleteFaq(id, req.user?.name || 'আজাদ (সিস্টেম অ্যাডমিন)');
    successResponse(res, { deleted: true }, 'FAQ সফলভাবে মুছে ফেলা হয়েছে।');
  } catch (err: any) {
    next(err);
  }
}
