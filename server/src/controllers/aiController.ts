import { Response } from 'express';
import path from 'path';
import fs from 'fs';
import { AuthenticatedRequest } from '../middleware/auth.js';
import { aiService } from '../services/aiService.js';
import { isRemoteUrl } from '../services/cloudinaryService.js';
import { successResponse, errorResponse } from '../utils/response.js';

/**
 * Handle authenticated chat interaction with optional multimodal attachments
 */
export async function chat(req: AuthenticatedRequest, res: Response): Promise<void> {
  try {
    const userId = req.user?.userId;
    if (!userId) {
      errorResponse(res, 'অননুমোদিত ব্যবহারকারী। লগইন করুন।', 401);
      return;
    }

    const { message, conversationId } = req.body;
    const files = req.files as Express.Multer.File[] | undefined;
    const hasFiles = Array.isArray(files) && files.length > 0;
    const hasMessage = typeof message === 'string' && message.trim().length > 0;

    if (!hasMessage && !hasFiles) {
      errorResponse(res, 'বার্তা অথবা ফাইল সংযুক্তি অবশ্যই প্রদান করতে হবে।', 400);
      return;
    }

    if (hasMessage && message.length > 3000) {
      errorResponse(res, 'বার্তা অতিরিক্ত দীর্ঘ (সর্বোচ্চ ৩০০০ অক্ষর অনুমোদিত)।', 400);
      return;
    }

    const result = await aiService.chat(userId, conversationId, message || '', files);
    successResponse(res, result, 'এআই পরামর্শ সফলভাবে প্রদান করা হয়েছে।', 200);
  } catch (err: any) {
    console.error('[AI Chat Error]:', err?.message || err);
    errorResponse(res, err?.message || 'এআই সেবা সাময়িকভাবে অনুপলব্ধ। দয়া করে কিছুক্ষণ পর আবার চেষ্টা করুন।', 500);
  }
}

/**
 * Handle public / guest chat interaction with optional multimodal attachments
 */
export async function publicChat(req: AuthenticatedRequest, res: Response): Promise<void> {
  try {
    const { message } = req.body;
    let history = req.body.history;
    if (typeof history === 'string') {
      try {
        history = JSON.parse(history);
      } catch {
        history = [];
      }
    }

    const files = req.files as Express.Multer.File[] | undefined;
    const hasFiles = Array.isArray(files) && files.length > 0;
    const hasMessage = typeof message === 'string' && message.trim().length > 0;

    if (!hasMessage && !hasFiles) {
      errorResponse(res, 'বার্তা অথবা ফাইল সংযুক্তি অবশ্যই প্রদান করতে হবে।', 400);
      return;
    }

    if (hasMessage && message.length > 1500) {
      errorResponse(res, 'বার্তা অতিরিক্ত দীর্ঘ (সর্বোচ্চ ১৫০০ অক্ষর অনুমোদিত)।', 400);
      return;
    }

    const result = await aiService.publicChat(message || '', history, files);
    successResponse(res, result, 'এআই পরামর্শ সফলভাবে সম্পন্ন হয়েছে।', 200);
  } catch (err: any) {
    console.error('[AI Public Chat Error]:', err?.message || err);
    errorResponse(res, err?.message || 'এআই সেবা সাময়িকভাবে অনুপলব্ধ। দয়া করে কিছুক্ষণ পর আবার চেষ্টা করুন।', 500);
  }
}

/**
 * Download or stream an attachment securely with user ownership verification
 */
export async function getAttachment(req: AuthenticatedRequest, res: Response): Promise<void> {
  try {
    const id = req.params.id as string;
    const userId = req.user?.userId;

    const result = await aiService.getAttachmentById(id, userId);

    if (result.status === 'FORBIDDEN') {
      errorResponse(res, 'এই সংযুক্তিতে প্রবেশের অনুমতি আপনার নেই।', 403);
      return;
    }

    if (result.status === 'NOT_FOUND' || !result.attachment) {
      errorResponse(res, 'সংযুক্তি খুঁজে পাওয়া যায়নি।', 404);
      return;
    }

    if (isRemoteUrl(result.attachment.file_path)) {
      res.redirect(302, result.attachment.file_path);
      return;
    }

    const filePath = path.resolve(result.attachment.file_path);
    if (!fs.existsSync(filePath)) {
      errorResponse(res, 'ফাইলটি সার্ভার ড্রাইভে খুঁজে পাওয়া যায়নি।', 404);
      return;
    }

    res.setHeader('Content-Type', result.attachment.mime_type);
    res.setHeader(
      'Content-Disposition',
      `inline; filename="${encodeURIComponent(result.attachment.original_filename)}"`
    );
    res.sendFile(filePath);
  } catch (err: any) {
    console.error('[Get Attachment Error]:', err?.message || err);
    errorResponse(res, 'ফাইল লোড করতে সমস্যা হয়েছে।', 500);
  }
}

/**
 * List all conversations for authenticated user
 */
export async function getConversations(req: AuthenticatedRequest, res: Response): Promise<void> {
  try {
    const userId = req.user?.userId;
    if (!userId) {
      errorResponse(res, 'অননুমোদিত অনুরোধ।', 401);
      return;
    }

    const conversations = await aiService.getUserConversations(userId);
    successResponse(res, conversations, 'কথোপকথন তালিকা সফলভাবে লোড হয়েছে।', 200);
  } catch (err: any) {
    console.error('[Get Conversations Error]:', err?.message || err);
    errorResponse(res, 'কথোপকথন তালিকা লোড করতে সমস্যা হয়েছে।', 500);
  }
}

/**
 * Create a new conversation
 */
export async function createConversation(req: AuthenticatedRequest, res: Response): Promise<void> {
  try {
    const userId = req.user?.userId;
    if (!userId) {
      errorResponse(res, 'অননুমোদিত অনুরোধ।', 401);
      return;
    }

    const { title } = req.body;
    const conversation = await aiService.createConversation(userId, title);
    successResponse(res, conversation, 'নতুন কথোপকথন শুরু হয়েছে।', 201);
  } catch (err: any) {
    console.error('[Create Conversation Error]:', err?.message || err);
    errorResponse(res, 'নতুন কথোপকথন তৈরিতে সমস্যা হয়েছে।', 500);
  }
}

/**
 * Get single conversation with full message history and attachments
 */
export async function getConversation(req: AuthenticatedRequest, res: Response): Promise<void> {
  try {
    const userId = req.user?.userId;
    if (!userId) {
      errorResponse(res, 'অননুমোদিত অনুরোধ।', 401);
      return;
    }

    const id = req.params.id as string;
    const data = await aiService.getConversationWithMessages(id, userId);

    if (!data) {
      errorResponse(res, 'কথোপকথন খুঁজে পাওয়া যায়নি।', 404);
      return;
    }

    successResponse(res, data, 'কথোপকথন ইতিহাস লোড হয়েছে।', 200);
  } catch (err: any) {
    console.error('[Get Conversation Detail Error]:', err?.message || err);
    errorResponse(res, 'কথোপকথন লোড করতে ব্যর্থ হয়েছে।', 500);
  }
}

/**
 * Rename conversation
 */
export async function renameConversation(req: AuthenticatedRequest, res: Response): Promise<void> {
  try {
    const userId = req.user?.userId;
    if (!userId) {
      errorResponse(res, 'অননুমোদিত অনুরোধ।', 401);
      return;
    }

    const id = req.params.id as string;
    const { title } = req.body;

    if (!title || typeof title !== 'string' || title.trim().length === 0) {
      errorResponse(res, 'শিরোনাম প্রদান করুন।', 400);
      return;
    }

    const updated = await aiService.updateConversationTitle(id, userId, title);
    if (!updated) {
      errorResponse(res, 'কথোপকথন খুঁজে পাওয়া যায়নি অথবা নাম পরিবর্তন ব্যর্থ হয়েছে।', 404);
      return;
    }

    successResponse(res, { id, title: title.trim() }, 'কথোপকথনের শিরোনাম হালনাগাদ করা হয়েছে।', 200);
  } catch (err: any) {
    console.error('[Rename Conversation Error]:', err?.message || err);
    errorResponse(res, 'শিরোনাম পরিবর্তন করতে ব্যর্থ হয়েছে।', 500);
  }
}

/**
 * Delete conversation
 */
export async function deleteConversation(req: AuthenticatedRequest, res: Response): Promise<void> {
  try {
    const userId = req.user?.userId;
    if (!userId) {
      errorResponse(res, 'অননুমোদিত অনুরোধ।', 401);
      return;
    }

    const id = req.params.id as string;
    const deleted = await aiService.deleteConversation(id, userId);

    if (!deleted) {
      errorResponse(res, 'কথোপকথন পাওয়া যায়নি বা মুছে ফেলা সম্ভব হয়নি।', 404);
      return;
    }

    successResponse(res, { id }, 'কথোপকথন সফলভাবে মুছে ফেলা হয়েছে।', 200);
  } catch (err: any) {
    console.error('[Delete Conversation Error]:', err?.message || err);
    errorResponse(res, 'কথোপকথন মুছতে সমস্যা হয়েছে।', 500);
  }
}

/**
 * Clear messages inside a conversation
 */
export async function clearConversation(req: AuthenticatedRequest, res: Response): Promise<void> {
  try {
    const userId = req.user?.userId;
    if (!userId) {
      errorResponse(res, 'অননুমোদিত অনুরোধ।', 401);
      return;
    }

    const id = req.params.id as string;
    const cleared = await aiService.clearConversationMessages(id, userId);

    if (!cleared) {
      errorResponse(res, 'কথোপকথন খুঁজে পাওয়া যায়নি।', 404);
      return;
    }

    successResponse(res, { id }, 'কথোপকথনের সকল বার্তা মুছে ফেলা হয়েছে।', 200);
  } catch (err: any) {
    console.error('[Clear Conversation Error]:', err?.message || err);
    errorResponse(res, 'বার্তা মুছতে সমস্যা হয়েছে।', 500);
  }
}
