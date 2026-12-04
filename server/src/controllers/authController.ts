import { Request, Response, NextFunction } from 'express';
import * as authService from '../services/authService.js';
import { getUserById } from '../services/userService.js';
import { successResponse, errorResponse } from '../utils/response.js';
import { AuthenticatedRequest } from '../middleware/auth.js';

export async function registerFarmer(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { name, phone, password, email, division, district, upazila, unionVillage, farmDetails, mainCrops, landSize } = req.body;
    if (!name || !phone || !password) {
      errorResponse(res, 'নাম, মোবাইল নম্বর এবং পাসওয়ার্ড আবশ্যক।', 400);
      return;
    }

    const result = await authService.registerFarmer({
      name,
      phone,
      password,
      email,
      division,
      district,
      upazila,
      unionVillage,
      farmDetails,
      mainCrops,
      landSize
    });

    successResponse(res, result, 'কৃষক নিবন্ধন সফলভাবে সম্পন্ন হয়েছে।', 201);
  } catch (err: any) {
    next(err);
  }
}

export async function registerExpert(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { name, phone, email, password, qualifications, specialization, currentRoleOrg, yearsExperience, credentials, cropExpertise, username } = req.body;
    if (!name || !phone || !email || !password || !specialization) {
      errorResponse(res, 'নাম, ফোন, ইমেইল, পাসওয়ার্ড এবং বিশেষজ্ঞতা আবশ্যক।', 400);
      return;
    }

    const result = await authService.registerExpert({
      name,
      phone,
      email,
      username,
      password,
      qualifications: qualifications || 'কৃষিবিদ (বিএসসি/এমএসসি)',
      specialization,
      currentRoleOrg,
      yearsExperience: yearsExperience ? parseInt(yearsExperience, 10) : 0,
      credentials,
      cropExpertise
    });

    successResponse(res, result, 'বিশেষজ্ঞ আবেদন দাখিল সফল হয়েছে। অ্যাডমিন অনুমোদনের পর সেবা সচল হবে।', 201);
  } catch (err: any) {
    next(err);
  }
}

export async function login(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { identifier, phone, email, username, password, expectedRole } = req.body;
    const loginId = identifier || phone || email || username;

    if (!loginId || !password) {
      errorResponse(res, 'লগইন আইডি এবং পাসওয়ার্ড আবশ্যক।', 400);
      return;
    }

    const result = await authService.loginUser(loginId, password, expectedRole);
    successResponse(res, result, 'লগইন সফল হয়েছে।');
  } catch (err: any) {
    errorResponse(res, err?.message || 'লগইন ব্যর্থ হয়েছে।', 401);
  }
}

export async function adminLogin(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { username, identifier, password } = req.body;
    const adminId = username || identifier;

    if (!adminId || !password) {
      errorResponse(res, 'অ্যাডমিন ইউজারনেম এবং পাসওয়ার্ড আবশ্যক।', 400);
      return;
    }

    const result = await authService.loginAdmin(adminId, password);
    successResponse(res, result, 'অ্যাডমিন লগইন সফল হয়েছে।');
  } catch (err: any) {
    errorResponse(res, err?.message || 'অ্যাডমিন লগইন ব্যর্থ হয়েছে।', 401);
  }
}

export async function getMe(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.user) {
      errorResponse(res, 'অথেনটিকেশন ব্যর্থ।', 401);
      return;
    }
    const user = await getUserById(req.user.userId);
    successResponse(res, { ...(user || {}), user });
  } catch (err: any) {
    next(err);
  }
}

export async function logout(req: AuthenticatedRequest, res: Response): Promise<void> {
  successResponse(res, { loggedOut: true }, 'সফলভাবে লগআউট সম্পন্ন হয়েছে।');
}

export async function disabledPasswordReset(req: Request, res: Response): Promise<void> {
  errorResponse(
    res,
    'স্বয়ংক্রিয় পাসওয়ার্ড রিসেট সেবা নিষ্ক্রিয় করা হয়েছে। পাসওয়ার্ড পুনরুদ্ধারে AgroHelper সহায়তা কেন্দ্রে যোগাযোগ করুন।',
    410
  );
}

