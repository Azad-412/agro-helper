import { Request, Response, NextFunction } from 'express';
import { errorResponse } from '../utils/response.js';

export function errorHandler(
  err: any,
  req: Request,
  res: Response,
  next: NextFunction
): void {
  console.error('[Unhandled Error]', err);

  const statusCode = err.statusCode || err.status || 500;
  const message = err.message || 'সার্ভারে অভ্যন্তরীণ ত্রুটি দেখা দিয়েছে। কিছুক্ষণ পর পুনরায় চেষ্টা করুন।';

  errorResponse(
    res,
    process.env.NODE_ENV === 'production' && statusCode === 500
      ? 'সার্ভারে অভ্যন্তরীণ ত্রুটি দেখা দিয়েছে।'
      : message,
    statusCode,
    err.errors
  );
}

export function notFoundHandler(req: Request, res: Response): void {
  errorResponse(res, `রিকোয়েস্টকৃত এন্ডপয়েন্ট ${req.method} ${req.originalUrl} পাওয়া যায়নি।`, 404);
}
