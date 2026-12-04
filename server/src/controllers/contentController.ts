import { Request, Response, NextFunction } from 'express';
import * as contentService from '../services/contentService.js';
import { successResponse, errorResponse } from '../utils/response.js';
import { AuthenticatedRequest } from '../middleware/auth.js';

export async function getContents(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { category, status, search } = req.query;
    const contents = await contentService.getAllContents({
      category: category as string,
      status: status as string,
      search: search as string
    });
    successResponse(res, contents);
  } catch (err: any) {
    next(err);
  }
}

export async function getContentById(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const id = req.params.id as string;
    const content = await contentService.getContentById(id);
    if (!content) {
      errorResponse(res, 'কনটেন্ট পাওয়া যায়নি।', 404);
      return;
    }
    successResponse(res, content);
  } catch (err: any) {
    next(err);
  }
}

export async function addContent(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const title = req.body.title || req.body.titleBn;
    const category = req.body.category;
    const content = req.body.content || req.body.contentBn;

    if (!title || !category || !content) {
      errorResponse(res, 'শিরোনাম, ক্যাটাগরি এবং বিষয়বস্তু আবশ্যক।', 400);
      return;
    }

    const created = await contentService.addContent(
      {
        ...req.body,
        title,
        content,
        summary: req.body.summary || req.body.summaryBn || '',
        author: req.body.author || req.body.authorName || req.user?.name || 'আজাদ (সিস্টেম অ্যাডমিন)'
      },
      req.user?.name || 'আজাদ (সিস্টেম অ্যাডমিন)'
    );

    successResponse(res, created, 'নতুন কনটেন্ট সফলভাবে প্রকাশ করা হয়েছে।', 201);
  } catch (err: any) {
    next(err);
  }
}

export async function updateContent(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const id = req.params.id as string;
    const updated = await contentService.updateContent(
      id,
      req.body,
      req.user?.name || 'আজাদ (সিস্টেম অ্যাডমিন)'
    );
    successResponse(res, updated, 'কনটেন্ট সফলভাবে আপডেট করা হয়েছে।');
  } catch (err: any) {
    next(err);
  }
}

export async function deleteContent(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const id = req.params.id as string;
    await contentService.deleteContent(id, req.user?.name || 'আজাদ (সিস্টেম অ্যাডমিন)');
    successResponse(res, { deleted: true }, 'কনটেন্ট সফলভাবে মুছে ফেলা হয়েছে।');
  } catch (err: any) {
    next(err);
  }
}

export async function getMyBookmarks(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const userId = req.user?.userId;
    if (!userId) {
      errorResponse(res, 'অননুমোদিত অনুরোধ।', 401);
      return;
    }
    const bookmarks = await contentService.getBookmarks(userId);
    successResponse(res, bookmarks);
  } catch (err: any) {
    next(err);
  }
}

export async function toggleBookmark(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const userId = req.user?.userId;
    const articleId = req.params.id as string;
    if (!userId) {
      errorResponse(res, 'অননুমোদিত অনুরোধ।', 401);
      return;
    }
    const result = await contentService.toggleBookmark(userId, articleId);
    successResponse(res, result, result.bookmarked ? 'নিবন্ধটি বুকমার্কে সংরক্ষিত হয়েছে।' : 'বুকমার্ক সরানো হয়েছে।');
  } catch (err: any) {
    next(err);
  }
}

export async function removeBookmark(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const userId = req.user?.userId;
    const articleId = req.params.id as string;
    if (!userId) {
      errorResponse(res, 'অননুমোদিত অনুরোধ।', 401);
      return;
    }
    const result = await contentService.removeBookmark(userId, articleId);
    successResponse(res, result, 'বুকমার্ক সরানো হয়েছে।');
  } catch (err: any) {
    next(err);
  }
}

