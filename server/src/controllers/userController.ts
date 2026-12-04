import { Request, Response, NextFunction } from 'express';
import * as userService from '../services/userService.js';
import { successResponse, errorResponse } from '../utils/response.js';
import { AuthenticatedRequest } from '../middleware/auth.js';

export async function getUsers(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { role, status, search } = req.query;
    const users = await userService.getAllUsers({
      role: role as string,
      status: status as string,
      search: search as string
    });
    successResponse(res, users);
  } catch (err: any) {
    next(err);
  }
}

export async function getUserById(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const id = req.params.id as string;
    const user = await userService.getUserById(id);
    if (!user) {
      errorResponse(res, 'ব্যবহারকারী পাওয়া যায়নি।', 404);
      return;
    }
    successResponse(res, user);
  } catch (err: any) {
    next(err);
  }
}

export async function getFarmers(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { search, status } = req.query;
    const farmers = await userService.getAllUsers({
      role: 'farmer',
      status: status as string,
      search: search as string
    });
    successResponse(res, farmers);
  } catch (err: any) {
    next(err);
  }
}

export async function getExperts(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { status, search } = req.query;
    const experts = await userService.getAllUsers({
      role: 'expert',
      status: status as string,
      search: search as string
    });
    successResponse(res, experts);
  } catch (err: any) {
    next(err);
  }
}

export async function getPublicExperts(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const experts = await userService.getPublicVerifiedExperts();
    successResponse(res, experts);
  } catch (err: any) {
    next(err);
  }
}

export async function verifyExpert(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const id = req.params.id as string;
    const { status, rejectionReason } = req.body;
    if (!status || !['verified', 'pending', 'rejected'].includes(status)) {
      errorResponse(res, 'অবৈধ ভেরিফিকেশন স্ট্যাটাস।', 400);
      return;
    }

    const updated = await userService.setExpertVerificationStatus(
      id,
      status,
      rejectionReason,
      req.user?.name || 'আজাদ (সিস্টেম অ্যাডমিন)'
    );

    successResponse(
      res,
      updated,
      status === 'verified'
        ? 'বিশেষজ্ঞের আবেদন সফলভাবে অনুমোদিত হয়েছে।'
        : status === 'rejected'
        ? 'বিশেষজ্ঞের আবেদন বাতিল করা হয়েছে।'
        : 'বিশেষজ্ঞের স্ট্যাটাস অপেক্ষমাণ করা হয়েছে।'
    );
  } catch (err: any) {
    next(err);
  }
}

export async function getUserDetails(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const id = req.params.id as string;
    const details = await userService.getUserCompleteDetails(id);
    if (!details) {
      errorResponse(res, 'ব্যবহারকারী পাওয়া যায়নি।', 404);
      return;
    }
    successResponse(res, details, 'ব্যবহারকারীর বিস্তারিত তথ্য সফলভাবে লোড হয়েছে।');
  } catch (err: any) {
    next(err);
  }
}

export async function resetUserPassword(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const id = req.params.id as string;
    const { newPassword, generateRandom } = req.body;
    const adminActor = {
      id: req.user?.userId || 'user-admin-azad',
      name: req.user?.name || 'আজাদ (সিস্টেম অ্যাডমিন)',
      role: req.user?.role
    };

    const result = await userService.resetUserPassword(id, { newPassword, generateRandom }, adminActor);
    successResponse(res, result, 'পাসওয়ার্ড সফলভাবে রিসেট করা হয়েছে।');
  } catch (err: any) {
    errorResponse(res, err?.message || 'পাসওয়ার্ড রিসেট ব্যর্থ হয়েছে।', 400);
  }
}

export async function updateAccountStatus(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const id = req.params.id as string;
    const { status } = req.body;
    if (!status || !['active', 'inactive', 'suspended'].includes(status)) {
      errorResponse(res, 'অবৈধ অ্যাকাউন্ট স্ট্যাটাস।', 400);
      return;
    }

    const updated = await userService.setUserAccountStatus(
      id,
      status as any,
      req.user?.name || 'আজাদ (সিস্টেম অ্যাডমিন)'
    );

    const statusLabel = status === 'active' ? 'সক্রিয়' : status === 'suspended' ? 'সাময়িক স্থগিত' : 'নিষ্ক্রিয়';
    successResponse(res, updated, `ব্যবহারকারী অ্যাকাউন্ট ${statusLabel} করা হয়েছে।`);
  } catch (err: any) {
    errorResponse(res, err?.message || 'অ্যাকাউন্ট স্ট্যাটাস হালনাগাদ ব্যর্থ হয়েছে।', 400);
  }
}

export async function updateExpertDetails(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const id = req.params.id as string;
    const updated = await userService.updateExpertDetails(
      id,
      req.body,
      req.user?.name || 'আজাদ (সিস্টেম অ্যাডমিন)'
    );
    successResponse(res, updated, 'বিশেষজ্ঞ তথ্য সফলভাবে আপডেট হয়েছে।');
  } catch (err: any) {
    next(err);
  }
}

export async function updateMyProfile(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const userId = req.user?.userId;
    if (!userId) {
      errorResponse(res, 'অননুমোদিত অনুরোধ।', 401);
      return;
    }

    const updated = await userService.updateUserProfile(
      userId,
      req.body,
      req.user?.name
    );
    successResponse(res, updated, 'প্রোফাইল সফলভাবে আপডেট করা হয়েছে।');
  } catch (err: any) {
    next(err);
  }
}

export async function changeMyPassword(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const userId = req.user?.userId;
    if (!userId) {
      errorResponse(res, 'অননুমোদিত অনুরোধ।', 401);
      return;
    }
    const { currentPassword, newPassword } = req.body;
    if (!currentPassword || !newPassword) {
      errorResponse(res, 'বর্তমান ও নতুন পাসওয়ার্ড উভয়ই আবশ্যক।', 400);
      return;
    }
    const result = await userService.changeUserPassword(userId, currentPassword, newPassword);
    successResponse(res, result, result.message);
  } catch (err: any) {
    next(err);
  }
}

export async function updateProfileById(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const targetId = req.params.id as string;
    const currentUserId = req.user?.userId;
    const role = req.user?.role;

    if (currentUserId !== targetId && role !== 'admin') {
      errorResponse(res, 'অন্য ব্যবহারকারীর প্রোফাইল পরিবর্তনের অনুমতি নেই।', 403);
      return;
    }

    const updated = await userService.updateUserProfile(
      targetId,
      req.body,
      req.user?.name
    );
    successResponse(res, updated, 'প্রোফাইল সফলভাবে আপডেট করা হয়েছে।');
  } catch (err: any) {
    next(err);
  }
}

export async function removeUser(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const { id } = req.params;
    const adminActor = {
      id: req.user?.userId || 'user-admin-azad',
      name: req.user?.name || 'আজাদ (সিস্টেম অ্যাডমিন)',
      role: req.user?.role || 'admin'
    };

    const result = await userService.removeUserAccount(id as string, adminActor);
    successResponse(res, result, 'ব্যবহারকারী অ্যাকাউন্ট সফলভাবে অপসারণ করা হয়েছে।');
  } catch (err: any) {
    errorResponse(res, err?.message || 'অ্যাকাউন্ট অপসারণ ব্যর্থ হয়েছে।', 400);
  }
}

export async function permanentlyDeleteFarmer(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const { id } = req.params;
    const adminActor = {
      id: req.user?.userId || 'user-admin-azad',
      name: req.user?.name || 'আজাদ (সিস্টেম অ্যাডমিন)',
      role: req.user?.role
    };

    const result = await userService.permanentlyDeleteFarmer(id as string, adminActor);
    successResponse(res, result, 'কৃষক অ্যাকাউন্ট স্থায়ীভাবে মুছে ফেলা হয়েছে।');
  } catch (err: any) {
    const status = err.message?.includes('অনুমতি') ? 403 : err.message?.includes('পাওয়া যায়নি') ? 404 : 400;
    errorResponse(res, err?.message || 'কৃষক অ্যাকাউন্ট মুছে ফেলা সম্ভব হয়নি।', status);
  }
}

export async function permanentlyDeleteUser(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const { id } = req.params;
    const adminActor = {
      id: req.user?.userId || 'user-admin-azad',
      name: req.user?.name || 'আজাদ (সিস্টেম অ্যাডমিন)',
      role: req.user?.role
    };

    const result = await userService.permanentlyDeleteUserAccount(id as string, adminActor);
    successResponse(res, result, 'ব্যবহারকারী অ্যাকাউন্ট স্থায়ীভাবে মুছে ফেলা হয়েছে।');
  } catch (err: any) {
    const status = err.message?.includes('অনুমতি') ? 403 : err.message?.includes('পাওয়া যায়নি') ? 404 : 400;
    errorResponse(res, err?.message || 'স্থায়ীভাবে মুছে ফেলা সম্ভব হয়নি।', status);
  }
}
