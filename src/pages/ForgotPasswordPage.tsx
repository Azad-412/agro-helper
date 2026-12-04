import React from 'react';
import { Link } from 'react-router-dom';
import { PhoneCall, Mail, ArrowLeft, ShieldCheck } from 'lucide-react';
import { Logo } from '../components/common/Logo';
import { useBrand } from '../context/BrandContext';
import { getSettings } from '../services/settingsStorage';

const BENGALI_DIGITS: Record<string, string> = {
  '০': '0',
  '১': '1',
  '২': '2',
  '৩': '3',
  '৪': '4',
  '৫': '5',
  '৬': '6',
  '৭': '7',
  '৮': '8',
  '৯': '9'
};

function toAsciiDigits(value: string): string {
  return value.replace(/[০-৯]/g, (digit) => BENGALI_DIGITS[digit] ?? digit);
}

/**
 * Extracts AgroHelper's own configured support phone number while excluding
 * any reference to the national agricultural call centre (১৬১২৩ / 16123).
 */
function extractAgroHelperSupportPhone(raw?: string | null): { display: string; telHref: string } | null {
  if (!raw) return null;

  const cleaned = raw
    .replace(/\([^)]*(?:১৬১২৩|16123)[^)]*\)/gi, '')
    .replace(/(?:হটলাইন\s*[:：]?\s*)?(?:১৬১২৩|16123)/gi, '')
    .trim()
    .replace(/[,;|/–-]+$/, '')
    .trim();

  if (!cleaned) return null;

  const asciiForTel = toAsciiDigits(cleaned).replace(/[^\d+]/g, '');
  if (!asciiForTel) return null;

  return {
    display: cleaned,
    telHref: `tel:${asciiForTel}`
  };
}

export const ForgotPasswordPage: React.FC = () => {
  const { supportEmail: brandEmail, supportPhone: brandPhone } = useBrand();
  const fallbackGeneral = getSettings().general;

  const configuredPhone = extractAgroHelperSupportPhone(brandPhone || fallbackGeneral.supportPhone);
  const configuredEmail = (brandEmail || fallbackGeneral.supportEmail || '').trim() || null;

  return (
    <div className="py-8 sm:py-12 px-3 sm:px-4 md:px-6 flex items-center justify-center bg-slate-100/80 dark:bg-slate-950 min-h-[calc(100vh-140px)] transition-colors duration-200">
      <div className="w-full max-w-xl bg-white dark:bg-slate-900 rounded-3xl shadow-2xl border border-slate-200/90 dark:border-slate-800 overflow-hidden relative transition-all duration-300">
        
        {/* Subtle decorative background accent */}
        <div className="absolute -top-20 -right-20 w-44 h-44 bg-emerald-500/10 dark:bg-emerald-500/5 rounded-full blur-2xl pointer-events-none" />
        <div className="absolute -bottom-20 -left-20 w-44 h-44 bg-teal-500/10 dark:bg-teal-500/5 rounded-full blur-2xl pointer-events-none" />

        {/* Top Brand Header */}
        <div className="px-6 sm:px-9 pt-7 sm:pt-8 pb-5 border-b border-slate-100 dark:border-slate-800/80 flex flex-col items-center text-center relative z-10">
          <div className="mb-3">
            <Logo size="lg" linkTo="/" />
          </div>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 border border-emerald-200/60 dark:border-emerald-800/60">
            <ShieldCheck className="w-3.5 h-3.5" />
            AgroHelper সহায়তা কেন্দ্র
          </span>
        </div>

        {/* Main Content */}
        <div className="p-6 sm:p-9 space-y-6 relative z-10">
          
          {/* Support Card Banner (Styled like AgroHelper Support Card) */}
          <div className="rounded-2xl bg-gradient-to-br from-emerald-900 via-emerald-950 to-slate-900 p-5 sm:p-6 text-white border border-emerald-700/40 shadow-lg space-y-5">
            <div className="flex items-start gap-3.5 sm:gap-4">
              <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-xl bg-emerald-500/20 text-emerald-300 flex items-center justify-center shrink-0 border border-emerald-500/30">
                <PhoneCall className="w-5 h-5 sm:w-6 sm:h-6" />
              </div>
              <div className="space-y-1.5">
                <h1 className="text-lg sm:text-xl font-bold text-white leading-snug">
                  পাসওয়ার্ড পুনরুদ্ধারে সহায়তা
                </h1>
                <p className="text-xs sm:text-sm text-emerald-100/85 leading-relaxed">
                  পাসওয়ার্ড ভুলে গেলে AgroHelper সহায়তা কেন্দ্রে যোগাযোগ করুন। আপনার অ্যাকাউন্ট যাচাই করে আমাদের সহায়তা দল পাসওয়ার্ড পুনরুদ্ধারে সাহায্য করবে।
                </p>
              </div>
            </div>

            {/* Clickable AgroHelper Support Contact Links */}
            <div className="space-y-3 pt-1">
              {configuredPhone && (
                <a
                  href={configuredPhone.telHref}
                  className="group flex items-center justify-between gap-3.5 p-3.5 sm:p-4 rounded-xl bg-white/10 hover:bg-emerald-500/20 border border-emerald-400/25 hover:border-emerald-400/50 transition-all duration-200"
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <div className="w-10 h-10 rounded-lg bg-emerald-500/20 text-emerald-300 group-hover:bg-emerald-500 group-hover:text-white flex items-center justify-center shrink-0 transition-colors">
                      <PhoneCall className="w-4.5 h-4.5" />
                    </div>
                    <div className="min-w-0">
                      <span className="block text-xs font-semibold text-emerald-200/90">
                        ফোন করুন
                      </span>
                      <span className="block text-base sm:text-lg font-bold text-white tracking-wide font-mono break-all">
                        {configuredPhone.display}
                      </span>
                    </div>
                  </div>
                </a>
              )}

              {configuredEmail && (
                <a
                  href={`mailto:${configuredEmail}`}
                  className="group flex items-center justify-between gap-3.5 p-3.5 sm:p-4 rounded-xl bg-white/10 hover:bg-emerald-500/20 border border-emerald-400/25 hover:border-emerald-400/50 transition-all duration-200"
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <div className="w-10 h-10 rounded-lg bg-emerald-500/20 text-emerald-300 group-hover:bg-emerald-500 group-hover:text-white flex items-center justify-center shrink-0 transition-colors">
                      <Mail className="w-4.5 h-4.5" />
                    </div>
                    <div className="min-w-0">
                      <span className="block text-xs font-semibold text-emerald-200/90">
                        ইমেইল করুন
                      </span>
                      <span className="block text-sm sm:text-base font-bold text-white font-mono break-all">
                        {configuredEmail}
                      </span>
                    </div>
                  </div>
                </a>
              )}
            </div>
          </div>

          {/* Return to Login Button */}
          <div>
            <Link
              to="/login"
              className="w-full py-3 sm:py-3.5 text-xs sm:text-sm font-bold rounded-xl text-white bg-[#059669] hover:bg-[#047857] shadow-md shadow-emerald-700/20 transition-all cursor-pointer flex items-center justify-center gap-2"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>লগইনে ফিরে যান</span>
            </Link>
          </div>

        </div>
      </div>
    </div>
  );
};

export default ForgotPasswordPage;
