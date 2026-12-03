import { Request, Response, NextFunction } from 'express';
import { verifyToken, TokenPayload } from '../utils/token.js';
import { errorResponse } from '../utils/response.js';
import { queryOne } from '../database/connection.js';

export interface AuthenticatedRequest extends Request {
  user?: TokenPayload & {
    accountStatus?: string;
    isVerifiedExpert?: boolean;
  };
}

export async function authenticate(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  let token: string | undefined;
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    token = authHeader.split(' ')[1];
  } else if (typeof req.query.token === 'string') {
    token = req.query.token;
  }

  if (!token) {
    errorResponse(res, 'অথেনটিকেশন টোকেন অনুপস্থিত বা অবৈধ।', 401);
    return;
  }
  try {
    const decoded = verifyToken(token);

    // Verify user still exists in database and is active
    const user = await queryOne<{ id: string; role: string; account_status: string }>(
      'SELECT id, role, account_status FROM users WHERE id = ?',
      [decoded.userId]
    );

    if (!user) {
      errorResponse(res, 'ব্যবহারকারী পাওয়া যায়নি। সেশনটি বাতিল হয়েছে।', 401);
      return;
    }

    if (user.account_status === 'deleted' || user.account_status === 'archived') {
      errorResponse(res, 'এই অ্যাকাউন্টটি অপসারণ করা হয়েছে।', 403);
      return;
    }

    if (user.account_status === 'inactive') {
      errorResponse(res, 'এই অ্যাকাউন্টটি নিষ্ক্রিয় করা হয়েছে। অ্যাডমিনের সাথে যোগাযোগ করুন।', 403);
      return;
    }

    // Check expert verification status if user is an expert
    let isVerifiedExpert = false;
    if (user.role === 'expert') {
      const expertProfile = await queryOne<{ status: string }>(
        'SELECT status FROM expert_profiles WHERE user_id = ?',
        [user.id]
      );
      isVerifiedExpert = expertProfile?.status === 'verified';
    }

    req.user = {
      ...decoded,
      accountStatus: user.account_status,
      isVerifiedExpert
    };

    next();
  } catch (err: any) {
    errorResponse(res, 'টোকেনের মেয়াদ শেষ বা অবৈধ। দয়া করে পুনরায় লগইন করুন।', 401);
  }
}

export async function optionalAuthenticate(
  req: AuthenticatedRequest,
  _res: Response,
  next: NextFunction
): Promise<void> {
  let token: string | undefined;
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    token = authHeader.split(' ')[1];
  } else if (typeof req.query.token === 'string') {
    token = req.query.token;
  }

  if (!token) {
    return next();
  }

  try {
    const decoded = verifyToken(token);
    const user = await queryOne<{ id: string; role: string; account_status: string }>(
      'SELECT id, role, account_status FROM users WHERE id = ?',
      [decoded.userId]
    );

    if (user && user.account_status === 'active') {
      req.user = {
        ...decoded,
        accountStatus: user.account_status
      };
    }
  } catch {
    // Ignore invalid token in optional auth
  }

  next();
}

export function requireRole(...allowedRoles: Array<'farmer' | 'expert' | 'admin'>) {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction): void => {
    if (!req.user) {
      errorResponse(res, 'প্রবেশাধিকার সংরক্ষিত। অনুগ্রহ করে প্রথমে লগইন করুন।', 401);
      return;
    }

    if (!allowedRoles.includes(req.user.role)) {
      errorResponse(
        res,
        `প্রবেশাধিকার সংরক্ষিত। আপনার ভূমিকা (${req.user.role}) এই পেজ বা অ্যাকশনটি ব্যবহারের জন্য অনুমোদিত নয়।`,
        403
      );
      return;
    }

    next();
  };
}

export function requireVerifiedExpert(req: AuthenticatedRequest, res: Response, next: NextFunction): void {
  if (!req.user) {
    errorResponse(res, 'অনুগ্রহ করে প্রথমে লগইন করুন।', 401);
    return;
  }

  if (req.user.role !== 'expert') {
    errorResponse(res, 'শুধুমাত্র কৃষি বিশেষজ্ঞরা এই সেবা ব্যবহার করতে পারেন।', 403);
    return;
  }

  if (!req.user.isVerifiedExpert) {
    errorResponse(
      res,
      'আপনার বিশেষজ্ঞ আবেদনটি এখনো অ্যাডমিন কর্তৃক অনুমোদিত হয়নি। অনুমোদন সম্পন্ন হলে এই সেবা সচল হবে।',
      403
    );
    return;
  }

  next();
}
