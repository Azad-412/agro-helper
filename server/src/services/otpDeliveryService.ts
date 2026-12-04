export interface OtpDeliveryOptions {
  recipient: string; // phone or email
  type: 'sms' | 'email';
  code: string;
  userName: string;
  userRole: 'farmer' | 'expert';
}

export interface OtpDeliveryResult {
  delivered: boolean;
  channel: 'terminal' | 'sms' | 'email' | 'none';
  message: string;
}

/**
 * Modular OTP delivery service for AgroHelper.
 * In local/dev environments or when ENABLE_TERMINAL_OTP is enabled,
 * prints the verification code ONLY to the backend server terminal.
 * Real SMS/Email gateway integrations can be plugged here for production.
 */
export async function deliverPasswordResetOtp(options: OtpDeliveryOptions): Promise<OtpDeliveryResult> {
  const isTerminalEnabled =
    process.env.ENABLE_TERMINAL_OTP === 'true' ||
    process.env.NODE_ENV !== 'production';

  if (!isTerminalEnabled) {
    // In production without terminal OTP, this would route to an external SMS/Email gateway
    console.warn(`[OTP Service] Production mode active and external SMS/Email gateway is not configured for ${options.recipient}`);
    return {
      delivered: false,
      channel: 'none',
      message: 'উৎপাদন পরিবেশে এসএমএস/ইমেইল গেটওয়ে কনফিগার করা নেই।'
    };
  }

  // Print clearly and safely to the running server terminal
  const roleLabel = options.userRole === 'expert' ? 'কৃষি বিশেষজ্ঞ (Expert)' : 'কৃষক (Farmer)';
  const border = '═'.repeat(64);

  console.log(`\n${border}`);
  console.log(`🔔 [AgroHelper Local Security Test] এককালীন পাসওয়ার্ড রিসেট কোড`);
  console.log(`${border}`);
  console.log(`👤 ব্যবহারকারীর নাম : ${options.userName} (${roleLabel})`);
  console.log(`📱 গন্তব্য (${options.type.toUpperCase()})   : ${options.recipient}`);
  console.log(`🔑 ভেরিফিকেশন কোড (OTP):  >>>  ${options.code}  <<<`);
  console.log(`⏱️ কোডের মেয়াদ        : ১০ মিনিট (১ বার ব্যবহারযোগ্য, সর্বোচ্চ ৫ বার চেষ্টা)`);
  console.log(`⚠️ দ্রষ্টব্য            : এই কোডটি কেবল লোকাল টেস্টের জন্য টার্মিনালে প্রদর্শিত`);
  console.log(`${border}\n`);

  return {
    delivered: true,
    channel: 'terminal',
    message: 'লোকাল টেস্ট মোডে সার্ভার টার্মিনালে কোড সফলভাবে তৈরি ও প্রদর্শিত হয়েছে।'
  };
}
