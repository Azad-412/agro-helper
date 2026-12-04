import crypto from 'crypto';
import { queryOne, execute } from '../database/connection.js';
import { hashPassword } from '../utils/hash.js';
import { deliverPasswordResetOtp } from './otpDeliveryService.js';

export interface RequestResetResult {
  success: boolean;
  message: string;
  resendCooldownSeconds: number;
  expiresInMinutes: number;
}

export interface VerifyCodeResult {
  success: boolean;
  message: string;
  resetToken: string;
}

export interface ResetPasswordResult {
  success: boolean;
  message: string;
}

/**
 * 1. Request Password Reset Code
 */
export async function requestPasswordReset(identifier: string): Promise<RequestResetResult> {
  const cleanId = (identifier || '').trim();
  if (!cleanId) {
    throw new Error('অনুগ্রহ করে আপনার রেজিস্টার্ড ইমেইল বা মোবাইল নম্বর দিন।');
  }

  // Find user by phone or email who is a Farmer or Expert and active/pending
  const user = await queryOne<any>(
    `SELECT id, name, phone, email, role, account_status
     FROM users
     WHERE (phone = ? OR LOWER(email) = LOWER(?))
       AND role IN ('farmer', 'expert')`,
    [cleanId, cleanId]
  );

  if (!user) {
    throw new Error('এই ফোন নম্বর বা ইমেইল দিয়ে কোনো কৃষক বা বিশেষজ্ঞ অ্যাকাউন্ট পাওয়া যায়নি।');
  }

  if (user.account_status === 'deleted' || user.account_status === 'archived') {
    throw new Error('এই অ্যাকাউন্টটি অপসারণ করা হয়েছে। কর্তৃপক্ষের সাথে যোগাযোগ করুন।');
  }

  if (user.account_status === 'inactive') {
    throw new Error('এই অ্যাকাউন্টটি সাময়িকভাবে নিষ্ক্রিয় রয়েছে। কর্তৃপক্ষের সাথে যোগাযোগ করুন।');
  }

  // Check 60-second resend cooldown from previous active reset record
  const latestReset = await queryOne<any>(
    `SELECT id, resend_available_at, expires_at, is_used
     FROM password_resets
     WHERE user_id = ? AND is_used = 0
     ORDER BY created_at DESC
     LIMIT 1`,
    [user.id]
  );

  if (latestReset && latestReset.resend_available_at) {
    const resendAvailableTime = new Date(latestReset.resend_available_at).getTime();
    const nowTime = Date.now();
    if (resendAvailableTime > nowTime) {
      const waitSeconds = Math.ceil((resendAvailableTime - nowTime) / 1000);
      throw new Error(`পুনরায় কোড পাঠানোর পূর্বে আরও ${waitSeconds} সেকেন্ড অপেক্ষা করুন।`);
    }
  }

  // Invalidate any previously unused reset codes for this user
  await execute(
    `UPDATE password_resets SET is_used = 1, updated_at = ? WHERE user_id = ? AND is_used = 0`,
    [new Date().toISOString(), user.id]
  );

  // Generate a cryptographically secure random 6-digit code
  const randomInt = crypto.randomInt(100000, 1000000);
  const code = randomInt.toString();
  const codeHash = crypto.createHash('sha256').update(code).digest('hex');

  const resetId = `pr-${Date.now().toString(36)}-${crypto.randomBytes(4).toString('hex')}`;
  const now = new Date();
  const expiresAt = new Date(now.getTime() + 10 * 60 * 1000).toISOString(); // 10 minutes
  const resendAvailableAt = new Date(now.getTime() + 60 * 1000).toISOString(); // 60 seconds cooldown

  await execute(
    `INSERT INTO password_resets (
      id, user_id, identifier, code_hash, reset_token_hash,
      attempts, max_attempts, expires_at, resend_available_at,
      is_verified, is_used, created_at, updated_at
    ) VALUES (?, ?, ?, ?, NULL, 0, 5, ?, ?, 0, 0, ?, ?)`,
    [
      resetId,
      user.id,
      cleanId,
      codeHash,
      expiresAt,
      resendAvailableAt,
      now.toISOString(),
      now.toISOString()
    ]
  );

  // Determine delivery recipient & type
  const isEmail = cleanId.includes('@');
  const recipient = isEmail ? (user.email || cleanId) : (user.phone || cleanId);
  const deliveryType: 'sms' | 'email' = isEmail ? 'email' : 'sms';

  // Deliver code to terminal (and SMS/Email gateway if enabled)
  await deliverPasswordResetOtp({
    recipient,
    type: deliveryType,
    code,
    userName: user.name,
    userRole: user.role
  });

  return {
    success: true,
    message: 'ভেরিফিকেশন কোড সফলভাবে পাঠানো হয়েছে (লোকাল টেস্টের জন্য সার্ভার টার্মিনাল লক্ষ্য করুন)।',
    resendCooldownSeconds: 60,
    expiresInMinutes: 10
  };
}

/**
 * 2. Verify Password Reset Code
 */
export async function verifyPasswordResetCode(identifier: string, code: string): Promise<VerifyCodeResult> {
  const cleanId = (identifier || '').trim();
  const cleanCode = (code || '').trim();

  if (!cleanId) {
    throw new Error('অনুগ্রহ করে আপনার রেজিস্টার্ড ইমেইল বা মোবাইল নম্বর দিন।');
  }

  if (!cleanCode || cleanCode.length < 4 || cleanCode.length > 8) {
    throw new Error('অনুগ্রহ করে সঠিক ৬-ডিজিটের ভেরিফিকেশন কোড দিন।');
  }

  const user = await queryOne<any>(
    `SELECT id, name, role
     FROM users
     WHERE (phone = ? OR LOWER(email) = LOWER(?))
       AND role IN ('farmer', 'expert')`,
    [cleanId, cleanId]
  );

  if (!user) {
    throw new Error('ব্যবহারকারীর তথ্য পাওয়া যায়নি। অনুগ্রহ করে পুনরায় কোড পাঠান।');
  }

  // Find latest active reset session
  const resetRecord = await queryOne<any>(
    `SELECT *
     FROM password_resets
     WHERE user_id = ? AND is_used = 0
     ORDER BY created_at DESC
     LIMIT 1`,
    [user.id]
  );

  if (!resetRecord) {
    throw new Error('কোনো সক্রিয় ভেরিফিকেশন সেশন পাওয়া যায়নি। অনুগ্রহ করে আবার কোড পাঠান।');
  }

  // Check expiration
  if (new Date(resetRecord.expires_at).getTime() < Date.now()) {
    await execute('UPDATE password_resets SET is_used = 1, updated_at = ? WHERE id = ?', [
      new Date().toISOString(),
      resetRecord.id
    ]);
    throw new Error('কোডের মেয়াদ (১০ মিনিট) শেষ হয়ে গেছে। অনুগ্রহ করে আবার কোড পাঠান।');
  }

  // Check attempts limit
  if (resetRecord.attempts >= resetRecord.max_attempts) {
    await execute('UPDATE password_resets SET is_used = 1, updated_at = ? WHERE id = ?', [
      new Date().toISOString(),
      resetRecord.id
    ]);
    throw new Error('সর্বোচ্চ চেষ্টার সীমা (৫ বার) অতিক্রম করেছে। এই কোডটি বাতিল করা হয়েছে, নতুন কোড পাঠান।');
  }

  // Hash input code and compare
  const inputHash = crypto.createHash('sha256').update(cleanCode).digest('hex');
  if (inputHash !== resetRecord.code_hash) {
    const updatedAttempts = resetRecord.attempts + 1;
    const remainingAttempts = resetRecord.max_attempts - updatedAttempts;

    if (remainingAttempts <= 0) {
      await execute(
        'UPDATE password_resets SET attempts = ?, is_used = 1, updated_at = ? WHERE id = ?',
        [updatedAttempts, new Date().toISOString(), resetRecord.id]
      );
      throw new Error('ভুল কোড। সর্বোচ্চ চেষ্টার সীমা অতিক্রম করায় কোডটি বাতিল করা হয়েছে। নতুন কোড পাঠান।');
    }

    await execute(
      'UPDATE password_resets SET attempts = ?, updated_at = ? WHERE id = ?',
      [updatedAttempts, new Date().toISOString(), resetRecord.id]
    );

    throw new Error(`ভেরিফিকেশন কোডটি সঠিক নয়। আর ${remainingAttempts} বার চেষ্টা করা যাবে।`);
  }

  // Code matches! Generate single-use reset grant token
  const rawResetToken = crypto.randomBytes(32).toString('hex');
  const tokenHash = crypto.createHash('sha256').update(rawResetToken).digest('hex');

  await execute(
    `UPDATE password_resets
     SET is_verified = 1, reset_token_hash = ?, attempts = attempts + 1, updated_at = ?
     WHERE id = ?`,
    [tokenHash, new Date().toISOString(), resetRecord.id]
  );

  return {
    success: true,
    message: 'কোড সফলভাবে যাচাই করা হয়েছে। এবার আপনার নতুন পাসওয়ার্ড নির্ধারণ করুন।',
    resetToken: rawResetToken
  };
}

/**
 * 3. Reset Password Using Single-Use Reset Token
 */
export async function resetPasswordWithToken(resetToken: string, newPassword: string): Promise<ResetPasswordResult> {
  const cleanToken = (resetToken || '').trim();
  const password = (newPassword || '').trim();

  if (!cleanToken) {
    throw new Error('পাসওয়ার্ড রিসেট টোকেন অনুপস্থিত। পুনরায় প্রক্রিয়াটি সম্পন্ন করুন।');
  }

  if (!password || password.length < 6) {
    throw new Error('নতুন পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের হতে হবে।');
  }

  const tokenHash = crypto.createHash('sha256').update(cleanToken).digest('hex');

  // Find verified, unused reset record matching the token
  const resetRecord = await queryOne<any>(
    `SELECT *
     FROM password_resets
     WHERE reset_token_hash = ?
       AND is_verified = 1
       AND is_used = 0
     LIMIT 1`,
    [tokenHash]
  );

  if (!resetRecord) {
    throw new Error('অবৈধ বা ইতিমধ্যে ব্যবহৃত পাসওয়ার্ড রিসেট টোকেন। অনুগ্রহ করে নতুন করে কোড পাঠান।');
  }

  // Check expiration (10 min grant window from creation)
  if (new Date(resetRecord.expires_at).getTime() < Date.now()) {
    await execute('UPDATE password_resets SET is_used = 1, updated_at = ? WHERE id = ?', [
      new Date().toISOString(),
      resetRecord.id
    ]);
    throw new Error('রিসেট সেশনের মেয়াদ উত্তীর্ণ হয়ে গেছে। অনুগ্রহ করে আবার কোড পাঠিয়ে চেষ্টা করুন।');
  }

  // Hash new password using project bcrypt utility
  const newPasswordHash = await hashPassword(password);
  const now = new Date().toISOString();

  // Update password in users table
  await execute(
    'UPDATE users SET password_hash = ?, updated_at = ? WHERE id = ?',
    [newPasswordHash, now, resetRecord.user_id]
  );

  // Invalidate reset grant token so it can NEVER be reused
  await execute(
    'UPDATE password_resets SET is_used = 1, updated_at = ? WHERE id = ?',
    [now, resetRecord.id]
  );

  return {
    success: true,
    message: 'পাসওয়ার্ড সফলভাবে পরিবর্তন করা হয়েছে। আপনার নতুন পাসওয়ার্ড দিয়ে লগইন করুন।'
  };
}
