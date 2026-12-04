import { Request, Response, NextFunction } from 'express';
import * as supportService from '../services/supportService.js';
import { successResponse, errorResponse } from '../utils/response.js';
import { AuthenticatedRequest } from '../middleware/auth.js';

export async function getTickets(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { status, priority, category, search } = req.query;
    const tickets = await supportService.getAllSupportTickets({
      status: status as string,
      priority: priority as string,
      category: category as string,
      search: search as string
    });
    successResponse(res, tickets);
  } catch (err: any) {
    next(err);
  }
}

export async function getTicketById(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const id = req.params.id as string;
    const ticket = await supportService.getSupportTicketById(id);
    if (!ticket) {
      errorResponse(res, 'টিকেট পাওয়া যায়নি।', 404);
      return;
    }
    successResponse(res, ticket);
  } catch (err: any) {
    next(err);
  }
}

export async function createTicket(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const { subject, description, category, priority } = req.body;
    if (!subject || !description || !category) {
      errorResponse(res, 'বিষয়, বিবরণ এবং ক্যাটাগরি আবশ্যক।', 400);
      return;
    }

    const user = req.user;
    if (!user) {
      errorResponse(res, 'অথেনটিকেশন ব্যর্থ।', 401);
      return;
    }

    const created = await supportService.createSupportTicket({
      userId: user.userId,
      userName: user.name,
      userRole: user.role,
      userPhone: user.phone,
      userEmail: user.email,
      subject,
      description,
      category,
      priority
    });

    successResponse(res, created, 'সাপোর্ট টিকেট সফলভাবে তৈরি করা হয়েছে।', 201);
  } catch (err: any) {
    next(err);
  }
}

export async function updateTicketStatus(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const { status, resolutionNote } = req.body;
    if (!status || !['open', 'in-progress', 'resolved', 'closed'].includes(status)) {
      errorResponse(res, 'অবৈধ স্ট্যাটাস।', 400);
      return;
    }

    const id = req.params.id as string;
    const updated = await supportService.updateTicketStatus(
      id,
      status,
      resolutionNote,
      req.user?.name || 'আজাদ (সিস্টেম অ্যাডমিন)'
    );

    successResponse(res, updated, 'টিকেটের স্ট্যাটাস সফলভাবে আপডেট হয়েছে।');
  } catch (err: any) {
    next(err);
  }
}

export async function updateTicketPriority(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const { priority } = req.body;
    if (!priority || !['high', 'medium', 'normal'].includes(priority)) {
      errorResponse(res, 'অবৈধ অগ্রাধিকার।', 400);
      return;
    }

    const id = req.params.id as string;
    const updated = await supportService.updateTicketPriority(
      id,
      priority,
      req.user?.name || 'আজাদ (সিস্টেম অ্যাডমিন)'
    );

    successResponse(res, updated, `অগ্রাধিকার পরিবর্তন করে ${priority} করা হয়েছে।`);
  } catch (err: any) {
    next(err);
  }
}

export async function addResolutionNote(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const { note } = req.body;
    if (!note || !note.trim()) {
      errorResponse(res, 'পর্যবেক্ষণ নোট আবশ্যক।', 400);
      return;
    }

    const id = req.params.id as string;
    const updated = await supportService.addTicketResolutionNote(
      id,
      note,
      req.user?.name || 'আজাদ (সিস্টেম অ্যাডমিন)'
    );

    successResponse(res, updated, 'অভ্যন্তরীণ সমাধান নোট যুক্ত হয়েছে।');
  } catch (err: any) {
    next(err);
  }
}

export async function getFeedbacks(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { rating, attentionOnly, search } = req.query;
    const feedbacks = await supportService.getAllFeedbacks({
      rating: rating ? parseInt(rating as string, 10) : undefined,
      attentionOnly: attentionOnly === 'true',
      search: search as string
    });
    successResponse(res, feedbacks);
  } catch (err: any) {
    next(err);
  }
}

export async function toggleFeedbackAttention(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const id = req.params.id as string;
    const result = await supportService.toggleFeedbackAttention(
      id,
      req.user?.name || 'আজাদ (সিস্টেম অ্যাডমিন)'
    );
    successResponse(res, result, result.needsAttention ? 'বিশেষ নজর প্রয়োজন হিসেবে চিহ্নিত করা হয়েছে।' : 'নজরদারি সমাপ্ত হয়েছে।');
  } catch (err: any) {
    next(err);
  }
}

