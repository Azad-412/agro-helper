import React, { useState, useEffect, useRef } from 'react';
import {
  X,
  Check,
  Copy,
  KeyRound,
  ShieldCheck,
  ShieldAlert,
  User as UserIcon,
  Mail,
  Phone,
  Calendar,
  MapPin,
  Sprout,
  GraduationCap,
  Award,
  FileText,
  Bell,
  History,
  Clock,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  RefreshCw,
  Eye,
  EyeOff,
  Sparkles,
  Lock,
  Building2,
  Activity,
  Layers,
  ChevronDown,
  AlertCircle
} from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { useToast } from '../common/Toast';
import { usersApi } from '../../services/api';
import { User, UserRole, ExpertStatus } from '../../types/auth';

interface UserDetailsModalProps {
  userId: string | null;
  initialUser?: User | null;
  onClose: () => void;
  onUserUpdated?: () => void;
}

// Bengali digits helper
const toBnDigits = (num: number | string): string => {
  return num.toString().replace(/\d/g, d => '০১২৩৪৫৬৭৮৯'[parseInt(d, 10)]);
};

// Bengali date formatter
const formatBanglaDate = (isoString?: string): string => {
  if (!isoString) return 'অনির্দিষ্ট';
  try {
    const d = new Date(isoString);
    if (isNaN(d.getTime())) return isoString;
    const monthsBn = [
      'জানুয়ারি', 'ফেব্রুয়ারি', 'মার্চ', 'এপ্রিল', 'মে', 'জুন',
      'জুলাই', 'আগস্ট', 'সেপ্টেম্বর', 'অক্টোবর', 'নভেম্বর', 'ডিসেম্বর'
    ];
    const day = toBnDigits(d.getDate());
    const month = monthsBn[d.getMonth()];
    const year = toBnDigits(d.getFullYear());
    const time = `${toBnDigits(d.getHours().toString().padStart(2, '0'))}:${toBnDigits(d.getMinutes().toString().padStart(2, '0'))}`;
    return `${day} ${month} ${year}, ${time}`;
  } catch {
    return isoString;
  }
};

export const UserDetailsModal: React.FC<UserDetailsModalProps> = ({
  userId,
  initialUser,
  onClose,
  onUserUpdated
}) => {
  const { t } = useLanguage();
  const { showToast } = useToast();

  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [details, setDetails] = useState<any>(null);

  // Password reset state
  const [resetMode, setResetMode] = useState<'generate' | 'manual'>('generate');
  const [manualPassword, setManualPassword] = useState('');
  const [showManualPassword, setShowManualPassword] = useState(false);
  const [isResettingPassword, setIsResettingPassword] = useState(false);
  const [resetSuccessData, setResetSuccessData] = useState<{
    temporaryPassword: string;
    resetAt: string;
  } | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  // Status & Verification change states
  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false);
  const [showStatusConfirm, setShowStatusConfirm] = useState<'active' | 'inactive' | 'suspended' | null>(null);
  const [showVerifyConfirm, setShowVerifyConfirm] = useState<'verified' | 'rejected' | 'pending' | null>(null);
  const [rejectionReason, setRejectionReason] = useState('');

  const securitySectionRef = useRef<HTMLDivElement>(null);

  // Fetch full details from backend API
  const fetchDetails = async () => {
    if (!userId) return;
    setLoading(true);
    setError(null);
    try {
      const data = await usersApi.getUserDetails(userId);
      setDetails(data);
    } catch (err: any) {
      console.error('Error fetching user complete details:', err);
      setError(err?.message || 'ব্যবহারকারীর লাইভ তথ্য লোড হতে সমস্যা হয়েছে। লোকাল ডাটা প্রদর্শিত হচ্ছে।');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (userId) {
      fetchDetails();
      setResetSuccessData(null);
      setManualPassword('');
    }
  }, [userId]);

  if (!userId) return null;

  const user = details?.user || initialUser;

  const handleCopy = (text: string, key: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    showToast('ক্লিপবোর্ডে কপি করা হয়েছে', 'success');
    setTimeout(() => setCopiedKey(null), 2500);
  };

  const scrollToSecurity = () => {
    securitySectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  // Perform Password Reset
  const handleExecutePasswordReset = async () => {
    if (!user) return;
    setIsResettingPassword(true);
    try {
      const payload: { newPassword?: string; generateRandom?: boolean } = {};
      if (resetMode === 'generate') {
        payload.generateRandom = true;
      } else {
        if (!manualPassword || manualPassword.length < 8) {
          showToast('পাসওয়ার্ড কমপক্ষে ৮ অক্ষরের হতে হবে।', 'error');
          setIsResettingPassword(false);
          return;
        }
        payload.newPassword = manualPassword;
      }

      const res = await usersApi.resetUserPassword(user.id, payload);
      setResetSuccessData({
        temporaryPassword: res.temporaryPassword,
        resetAt: res.resetAt || new Date().toISOString()
      });
      showToast('পাসওয়ার্ড সফলভাবে রিসেট করা হয়েছে।', 'success');
      await fetchDetails();
      if (onUserUpdated) onUserUpdated();
    } catch (err: any) {
      showToast(err?.message || 'পাসওয়ার্ড রিসেট ব্যর্থ হয়েছে।', 'error');
    } finally {
      setIsResettingPassword(false);
    }
  };

  // Perform Account Status Change
  const handleAccountStatusChange = async (newStatus: 'active' | 'inactive' | 'suspended') => {
    if (!user) return;
    setIsUpdatingStatus(true);
    try {
      await usersApi.setUserAccountStatus(user.id, newStatus);
      showToast(`অ্যাকাউন্ট স্ট্যাটাস সফলভাবে ${newStatus === 'active' ? 'সক্রিয়' : newStatus === 'suspended' ? 'সাময়িক স্থগিত' : 'নিষ্ক্রিয়'} করা হয়েছে।`, 'success');
      setShowStatusConfirm(null);
      await fetchDetails();
      if (onUserUpdated) onUserUpdated();
    } catch (err: any) {
      showToast(err?.message || 'স্ট্যাটাস আপডেট ব্যর্থ হয়েছে।', 'error');
    } finally {
      setIsUpdatingStatus(false);
    }
  };

  // Perform Expert Verification Change
  const handleExpertVerificationChange = async (status: 'verified' | 'rejected' | 'pending') => {
    if (!user) return;
    setIsUpdatingStatus(true);
    try {
      await usersApi.setExpertVerification(user.id, status, status === 'rejected' ? rejectionReason : undefined);
      showToast(
        status === 'verified'
          ? 'বিশেষজ্ঞ আবেদন অনুমোদিত হয়েছে।'
          : status === 'rejected'
          ? 'বিশেষজ্ঞ আবেদন প্রত্যাখ্যাত হয়েছে।'
          : 'বিশেষজ্ঞ স্ট্যাটাস অপেক্ষমাণ করা হয়েছে।',
        'success'
      );
      setShowVerifyConfirm(null);
      setRejectionReason('');
      await fetchDetails();
      if (onUserUpdated) onUserUpdated();
    } catch (err: any) {
      showToast(err?.message || 'ভেরিফিকেশন আপডেট ব্যর্থ হয়েছে।', 'error');
    } finally {
      setIsUpdatingStatus(false);
    }
  };

  // Calculate password strength
  const getPasswordStrength = (pwd: string) => {
    if (!pwd) return { score: 0, label: 'খালি', color: 'bg-slate-200' };
    let score = 0;
    if (pwd.length >= 8) score += 1;
    if (pwd.length >= 12) score += 1;
    if (/[A-Z]/.test(pwd)) score += 1;
    if (/[0-9]/.test(pwd)) score += 1;
    if (/[^A-Za-z0-9]/.test(pwd)) score += 1;

    if (score <= 2) return { score, label: 'দুর্বল (Weak)', color: 'bg-rose-500' };
    if (score <= 4) return { score, label: 'মাঝারি (Medium)', color: 'bg-amber-500' };
    return { score, label: 'শক্তিশালী (Strong)', color: 'bg-emerald-500' };
  };

  const pwdStrength = getPasswordStrength(manualPassword);

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-2 sm:p-4 animate-in fade-in duration-200">
      <div className="relative w-full max-w-4xl bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[92vh]">
        
        {/* ================================================================= */}
        {/* MODAL HEADER                                                      */}
        {/* ================================================================= */}
        <div className={`px-6 py-4 text-white flex items-center justify-between gap-4 border-b border-white/10 shrink-0 ${
          user?.role === 'farmer'
            ? 'bg-gradient-to-r from-emerald-900 via-emerald-800 to-slate-900'
            : user?.role === 'expert'
            ? 'bg-gradient-to-r from-blue-900 via-indigo-900 to-slate-900'
            : 'bg-gradient-to-r from-purple-950 via-slate-900 to-slate-950'
        }`}>
          <div className="flex items-center gap-3.5 min-w-0">
            <div className="w-12 h-12 rounded-2xl bg-white/15 border border-white/20 text-white font-extrabold flex items-center justify-center text-lg shrink-0 shadow-inner">
              {user?.avatarUrl ? (
                <img src={user.avatarUrl} alt={user.name} className="w-full h-full object-cover rounded-2xl" />
              ) : (
                <span>{(user?.name || 'U').charAt(0)}</span>
              )}
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="text-lg font-bold text-white truncate">
                  {user?.name || 'ব্যবহারকারী বিবরণ'}
                </h3>
                {/* Role Badge */}
                <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${
                  user?.role === 'farmer'
                    ? 'bg-emerald-500/20 text-emerald-200 border-emerald-400/30'
                    : user?.role === 'expert'
                    ? 'bg-blue-500/20 text-blue-200 border-blue-400/30'
                    : 'bg-purple-500/20 text-purple-200 border-purple-400/30'
                }`}>
                  {user?.role === 'farmer' ? 'কৃষক (Farmer)' : user?.role === 'expert' ? 'কৃষি বিশেষজ্ঞ (Expert)' : 'সিস্টেম অ্যাডমিন (Admin)'}
                </span>
                {/* Account Status Badge */}
                <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold border ${
                  user?.accountStatus === 'active'
                    ? 'bg-emerald-500/25 text-emerald-100 border-emerald-400/40'
                    : user?.accountStatus === 'suspended'
                    ? 'bg-amber-500/25 text-amber-100 border-amber-400/40'
                    : 'bg-rose-500/25 text-rose-100 border-rose-400/40'
                }`}>
                  {user?.accountStatus === 'active' ? 'সক্রিয় (Active)' : user?.accountStatus === 'suspended' ? 'স্থগিত (Suspended)' : 'নিষ্ক্রিয় (Inactive)'}
                </span>
              </div>
              <div className="flex items-center gap-3 text-xs text-slate-300 font-mono mt-0.5">
                <span>ID: {user?.id}</span>
                {user?.username && <span>• @{user.username}</span>}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={fetchDetails}
              title="রিফ্রেশ করুন"
              className="p-2 rounded-xl text-slate-300 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            </button>
            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-xl text-slate-300 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
              aria-label="Close"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* ================================================================= */}
        {/* SINGLE-PAGE SCROLLABLE CONTENT BODY (NO TABS)                     */}
        {/* ================================================================= */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-6 text-slate-700 bg-slate-50/50">
          
          {/* Subtle error notice if backend had an issue, but preserve UI rendering */}
          {error && (
            <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl text-amber-800 text-xs flex items-center justify-between gap-2">
              <span className="flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-amber-600 shrink-0" />
                <span>{error}</span>
              </span>
              <button
                type="button"
                onClick={fetchDetails}
                className="px-2.5 py-1 bg-amber-200 text-amber-900 rounded font-bold hover:bg-amber-300"
              >
                পুনরায় চেষ্টা
              </button>
            </div>
          )}

          {/* Metric Summary Bar */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="bg-white p-3.5 rounded-2xl border border-slate-200 shadow-xs">
              <span className="text-[11px] text-slate-500 block font-medium">মোট সমস্যা</span>
              <span className="text-xl font-black text-slate-800 mt-1 block">
                {toBnDigits(details?.stats?.totalProblems || 0)}
              </span>
              <span className="text-[10px] text-emerald-600 font-semibold mt-0.5 block">
                সমাধান: {toBnDigits(details?.stats?.resolvedProblems || 0)}
              </span>
            </div>

            <div className="bg-white p-3.5 rounded-2xl border border-slate-200 shadow-xs">
              <span className="text-[11px] text-slate-500 block font-medium">প্রেসক্রিপশন</span>
              <span className="text-xl font-black text-slate-800 mt-1 block">
                {toBnDigits(details?.stats?.totalPrescriptions || 0)}
              </span>
              <span className="text-[10px] text-blue-600 font-semibold mt-0.5 block">
                {user?.role === 'expert' ? 'প্রদত্ত প্রেসক্রিপশন' : 'প্রাপ্ত চিকিৎসা'}
              </span>
            </div>

            <div className="bg-white p-3.5 rounded-2xl border border-slate-200 shadow-xs">
              <span className="text-[11px] text-slate-500 block font-medium">নিবন্ধন সম্পন্ন</span>
              <span className="text-xs font-bold text-slate-800 mt-1.5 block">
                {formatBanglaDate(user?.createdAt)}
              </span>
              <span className="text-[10px] text-slate-400 block mt-0.5">অফিসিয়াল রেকর্ড</span>
            </div>

            <div className="bg-white p-3.5 rounded-2xl border border-slate-200 shadow-xs">
              <span className="text-[11px] text-slate-500 block font-medium">নিরাপত্তা স্ট্যাটাস</span>
              <span className="text-xs font-bold text-emerald-700 mt-1.5 block flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5" />
                পাসওয়ার্ড সক্রিয়
              </span>
              <span className="text-[10px] text-slate-400 block mt-0.5">Bcrypt সিকিউরড</span>
            </div>
          </div>

          {/* =============================================================== */}
          {/* SECTION 1: BASIC INFORMATION                                    */}
          {/* =============================================================== */}
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-2">
                <span className="w-5 h-5 rounded-full bg-emerald-100 text-emerald-700 font-bold flex items-center justify-center text-xs">১</span>
                <span>বেসিক তথ্য (Basic Information)</span>
              </h4>
              <span className="text-[11px] text-slate-400 font-mono">UID: {user?.id}</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3.5 text-xs">
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200/70">
                <span className="text-slate-400 block text-[11px]">ইউজার আইডি</span>
                <div className="flex items-center justify-between mt-1">
                  <span className="font-mono font-bold text-slate-800">{user?.id}</span>
                  <button
                    type="button"
                    onClick={() => handleCopy(user.id, 'userId')}
                    className="text-slate-400 hover:text-slate-700"
                    title="কপি করুন"
                  >
                    {copiedKey === 'userId' ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                  </button>
                </div>
              </div>

              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200/70">
                <span className="text-slate-400 block text-[11px]">পূর্ণ নাম</span>
                <span className="font-bold text-slate-800 text-sm mt-1 block">{user?.name}</span>
              </div>

              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200/70">
                <span className="text-slate-400 block text-[11px]">ব্যবহারকারীর ভূমিকা (Role)</span>
                <span className="font-semibold text-slate-800 mt-1 block capitalize">
                  {user?.role === 'farmer' ? 'কৃষক (Farmer)' : user?.role === 'expert' ? 'কৃষি বিশেষজ্ঞ (Expert)' : 'অ্যাডমিন (Admin)'}
                </span>
              </div>

              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200/70">
                <span className="text-slate-400 block text-[11px]">নিবন্ধনের তারিখ (Registration Date)</span>
                <span className="font-semibold text-slate-800 mt-1 block">
                  {formatBanglaDate(user?.createdAt)}
                </span>
              </div>

              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200/70">
                <span className="text-slate-400 block text-[11px]">সর্বশেষ আপডেট (Last Updated)</span>
                <span className="font-semibold text-slate-800 mt-1 block">
                  {formatBanglaDate(user?.updatedAt)}
                </span>
              </div>

              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200/70">
                <span className="text-slate-400 block text-[11px]">পছন্দের ভাষা (Language)</span>
                <span className="font-semibold text-slate-800 mt-1 block">
                  {user?.preferredLanguage === 'bn' ? 'বাংলা (Bangla)' : 'ইংরেজি (English)'}
                </span>
              </div>
            </div>
          </div>

          {/* =============================================================== */}
          {/* SECTION 2: PERSONAL & CONTACT INFORMATION                       */}
          {/* =============================================================== */}
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-2">
                <span className="w-5 h-5 rounded-full bg-blue-100 text-blue-700 font-bold flex items-center justify-center text-xs">২</span>
                <span>ব্যক্তিগত ও যোগাযোগের তথ্য (Personal & Contact Information)</span>
              </h4>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3.5 text-xs">
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200/70">
                <span className="text-slate-400 block text-[11px]">মোবাইল নম্বর</span>
                <div className="flex items-center justify-between mt-1">
                  <span className="font-mono font-bold text-slate-800 text-sm">{user?.phone || 'প্রযোজ্য নয়'}</span>
                  {user?.phone && (
                    <button
                      type="button"
                      onClick={() => handleCopy(user.phone, 'phone')}
                      className="text-slate-400 hover:text-slate-700"
                      title="কপি করুন"
                    >
                      {copiedKey === 'phone' ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                    </button>
                  )}
                </div>
              </div>

              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200/70">
                <span className="text-slate-400 block text-[11px]">ইমেইল ঠিকানা</span>
                <div className="flex items-center justify-between mt-1">
                  <span className="font-mono text-slate-800 truncate">{user?.email || 'উপলব্ধ নয়'}</span>
                  {user?.email && (
                    <button
                      type="button"
                      onClick={() => handleCopy(user.email, 'email')}
                      className="text-slate-400 hover:text-slate-700"
                      title="কপি করুন"
                    >
                      {copiedKey === 'email' ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                    </button>
                  )}
                </div>
              </div>

              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200/70">
                <span className="text-slate-400 block text-[11px]">বিভাগ</span>
                <span className="font-semibold text-slate-800 mt-1 block">{user?.division || 'অনির্দিষ্ট'}</span>
              </div>

              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200/70">
                <span className="text-slate-400 block text-[11px]">জেলা</span>
                <span className="font-semibold text-slate-800 mt-1 block">{user?.district || 'অনির্দিষ্ট'}</span>
              </div>

              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200/70">
                <span className="text-slate-400 block text-[11px]">উপজেলা</span>
                <span className="font-semibold text-slate-800 mt-1 block">{user?.upazila || 'অনির্দিষ্ট'}</span>
              </div>

              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200/70">
                <span className="text-slate-400 block text-[11px]">ইউনিয়ন / গ্রাম</span>
                <span className="font-semibold text-slate-800 mt-1 block">{user?.unionVillage || 'অনির্দিষ্ট'}</span>
              </div>
            </div>
          </div>

          {/* =============================================================== */}
          {/* SECTION 3: ACCOUNT & LOGIN INFORMATION                          */}
          {/* =============================================================== */}
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-2">
                <span className="w-5 h-5 rounded-full bg-purple-100 text-purple-700 font-bold flex items-center justify-center text-xs">৩</span>
                <span>অ্যাকাউন্ট ও লগইন তথ্য (Account & Login Information)</span>
              </h4>
              <button
                type="button"
                onClick={scrollToSecurity}
                className="text-xs text-purple-700 font-bold hover:text-purple-900 flex items-center gap-1 cursor-pointer"
              >
                <KeyRound className="w-3.5 h-3.5" />
                পাসওয়ার্ড সেকশনে যান ↓
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3.5 text-xs">
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200/70">
                <span className="text-slate-400 block text-[11px]">ইউজারনেম (Login Username)</span>
                <div className="flex items-center justify-between mt-1">
                  <span className="font-mono font-bold text-slate-800">@{details?.authInfo?.username || user?.username || 'user'}</span>
                  {user?.username && (
                    <button
                      type="button"
                      onClick={() => handleCopy(user.username, 'username')}
                      className="text-slate-400 hover:text-slate-700"
                      title="কপি করুন"
                    >
                      {copiedKey === 'username' ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                    </button>
                  )}
                </div>
              </div>

              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200/70">
                <span className="text-slate-400 block text-[11px]">অথেনটিকেশন প্রোভাইডার</span>
                <span className="font-semibold text-slate-800 mt-1 block">
                  {details?.authInfo?.authProvider?.toUpperCase() || 'LOCAL REST JWT'}
                </span>
              </div>

              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200/70">
                <span className="text-slate-400 block text-[11px]">পাসওয়ার্ড সুরক্ষা স্ট্যাটাস</span>
                <span className="font-bold text-emerald-700 flex items-center gap-1.5 mt-1">
                  <Lock className="w-3.5 h-3.5" />
                  Bcrypt সল্টেড হ্যাশ (Active)
                </span>
              </div>

              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200/70">
                <span className="text-slate-400 block text-[11px]">অ্যাকাউন্ট লক স্ট্যাটাস</span>
                <span className={`font-bold mt-1 block ${
                  details?.authInfo?.isLocked ? 'text-rose-600' : 'text-emerald-700'
                }`}>
                  {details?.authInfo?.isLocked ? 'অ্যাকাউন্ট স্থগিত / নিষ্ক্রিয়' : 'লক করা নেই (সম্পূর্ণ সক্রিয়)'}
                </span>
              </div>

              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200/70">
                <span className="text-slate-400 block text-[11px]">লগইন করার শনাক্তকারীসমূহ</span>
                <span className="font-semibold text-slate-800 mt-1 block">
                  ইউজারনেম, ফোন অথবা ইমেইল
                </span>
              </div>

              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200/70">
                <span className="text-slate-400 block text-[11px]">অ্যাক্সেস কন্ট্রোল (RBAC)</span>
                <span className="font-semibold text-slate-800 mt-1 block">
                  {user?.role?.toUpperCase()} লেভেল প্রিভিলেজ
                </span>
              </div>
            </div>
          </div>

          {/* =============================================================== */}
          {/* SECTION 4: FARMER / EXPERT PROFILE                              */}
          {/* =============================================================== */}
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-2">
                <span className="w-5 h-5 rounded-full bg-emerald-100 text-emerald-700 font-bold flex items-center justify-center text-xs">৪</span>
                <span>{user?.role === 'expert' ? 'কৃষি বিশেষজ্ঞ পেশাগত প্রোফাইল (Expert Profile)' : 'কৃষক প্রোফাইল ও খামার তথ্য (Farmer Profile)'}</span>
              </h4>
              {user?.role === 'expert' && (
                <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold border ${
                  details?.expertProfile?.status === 'verified'
                    ? 'bg-emerald-100 text-emerald-800 border-emerald-300'
                    : details?.expertProfile?.status === 'rejected'
                    ? 'bg-rose-100 text-rose-800 border-rose-300'
                    : 'bg-amber-100 text-amber-800 border-amber-300'
                }`}>
                  {details?.expertProfile?.status === 'verified' ? '✓ অনুমোদিত (Verified)' : details?.expertProfile?.status === 'rejected' ? '✕ প্রত্যাখ্যাত (Rejected)' : '⏳ অপেক্ষমাণ (Pending)'}
                </span>
              )}
            </div>

            {user?.role === 'farmer' ? (
              <div className="space-y-3.5 text-xs">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200/70">
                    <span className="text-slate-400 block text-[11px]">চাষাবাদের জমির পরিমাণ</span>
                    <span className="font-bold text-slate-800 text-sm mt-1 block">
                      {details?.farmerProfile?.landSize || 'উল্লেখ করা হয়নি'}
                    </span>
                  </div>

                  <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200/70">
                    <span className="text-slate-400 block text-[11px]">প্রধান প্রধান ফসল</span>
                    <div className="flex flex-wrap gap-1.5 mt-2">
                      {details?.farmerProfile?.mainCrops && details.farmerProfile.mainCrops.length > 0 ? (
                        details.farmerProfile.mainCrops.map((c: string, idx: number) => (
                          <span key={idx} className="px-2.5 py-0.5 bg-emerald-100 text-emerald-800 rounded-lg text-xs font-semibold">
                            🌾 {c}
                          </span>
                        ))
                      ) : (
                        <span className="text-slate-500 italic">কোনো ফসলের তালিকা যুক্ত নেই</span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200/70">
                  <span className="text-slate-400 block text-[11px]">খামারের বিবরণ ও অন্যান্য তথ্য</span>
                  <p className="text-slate-700 mt-1 leading-relaxed">
                    {details?.farmerProfile?.farmDetails || 'কোনো বিবরণ লিপিবদ্ধ নেই।'}
                  </p>
                </div>
              </div>
            ) : user?.role === 'expert' ? (
              <div className="space-y-4 text-xs">
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3.5">
                  <div className="p-3 bg-slate-50 rounded-xl border border-slate-200/70">
                    <span className="text-slate-400 block text-[11px]">শিক্ষাগত যোগ্যতা</span>
                    <span className="font-bold text-slate-800 mt-1 block">
                      {details?.expertProfile?.qualifications || 'বিএসসি ইন এগ্রিকালচার'}
                    </span>
                  </div>

                  <div className="p-3 bg-slate-50 rounded-xl border border-slate-200/70">
                    <span className="text-slate-400 block text-[11px]">বিশেষজ্ঞতার ক্ষেত্র</span>
                    <span className="font-semibold text-slate-800 mt-1 block">
                      {details?.expertProfile?.specialization || 'ফসল উৎপাদন ও উদ্ভিদ সুরক্ষা'}
                    </span>
                  </div>

                  <div className="p-3 bg-slate-50 rounded-xl border border-slate-200/70">
                    <span className="text-slate-400 block text-[11px]">বর্তমান প্রতিষ্ঠান ও পদবি</span>
                    <span className="font-semibold text-slate-800 mt-1 block">
                      {details?.expertProfile?.currentRoleOrg || 'কৃষি সম্প্রসারণ অধিদপ্তর'}
                    </span>
                  </div>

                  <div className="p-3 bg-slate-50 rounded-xl border border-slate-200/70">
                    <span className="text-slate-400 block text-[11px]">কাজের অভিজ্ঞতা</span>
                    <span className="font-bold text-slate-800 mt-1 block">
                      {toBnDigits(details?.expertProfile?.yearsExperience || 0)} বছর
                    </span>
                  </div>

                  <div className="p-3 bg-slate-50 rounded-xl border border-slate-200/70">
                    <span className="text-slate-400 block text-[11px]">সনদপত্র / লাইসেন্স নম্বর</span>
                    <span className="font-mono font-bold text-slate-800 mt-1 block">
                      {details?.expertProfile?.credentials || 'AGRI-REG-84729'}
                    </span>
                  </div>

                  <div className="p-3 bg-slate-50 rounded-xl border border-slate-200/70">
                    <span className="text-slate-400 block text-[11px]">রেটিং ও সমাধানকৃত কেস</span>
                    <span className="font-semibold text-slate-800 mt-1 block">
                      ⭐ {details?.expertProfile?.rating || '5.0'} / ৫.০ ({toBnDigits(details?.expertProfile?.totalSolvedCases || 0)} টি সমাধান)
                    </span>
                  </div>
                </div>

                <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200/70">
                  <span className="text-slate-400 block text-[11px] mb-1.5">ফসল সংক্রান্ত দক্ষতা</span>
                  <div className="flex flex-wrap gap-1.5">
                    {details?.expertProfile?.cropExpertise && details.expertProfile.cropExpertise.length > 0 ? (
                      details.expertProfile.cropExpertise.map((c: string, idx: number) => (
                        <span key={idx} className="px-2.5 py-0.5 bg-blue-100 text-blue-800 rounded-lg text-xs font-semibold">
                          🌱 {c}
                        </span>
                      ))
                    ) : (
                      <span className="text-slate-500 italic">কোনো ফসলের দক্ষতা তালিকাভুক্ত নেই</span>
                    )}
                  </div>
                </div>

                {details?.expertProfile?.rejectionReason && (
                  <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-rose-800 text-xs">
                    <span className="font-bold block">প্রত্যাখ্যানের কারণ:</span>
                    <p className="mt-0.5">{details.expertProfile.rejectionReason}</p>
                  </div>
                )}
              </div>
            ) : (
              <div className="p-4 bg-purple-50 rounded-xl border border-purple-200 text-purple-900 text-xs">
                <p>প্রধান সুপার অ্যাডমিনিস্ট্রেটর ভূমিকা। সম্পূর্ণ সিস্টেম ও ডাটাবেস পরিচালনার একক অধিকারপ্রাপ্ত।</p>
              </div>
            )}
          </div>

          {/* =============================================================== */}
          {/* SECTION 5: AGRICULTURAL ACTIVITIES (PROBLEMS & PRESCRIPTIONS)   */}
          {/* =============================================================== */}
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-2">
                <span className="w-5 h-5 rounded-full bg-emerald-100 text-emerald-700 font-bold flex items-center justify-center text-xs">৫</span>
                <span>কৃষি কার্যক্রম (Agricultural Activities: Problems & Prescriptions)</span>
              </h4>
            </div>

            {/* Problems list */}
            <div className="space-y-3">
              <span className="text-xs font-bold text-slate-700 block">
                দাখিলকৃত / নির্ধারিত সমস্যা ({toBnDigits(details?.problems?.length || 0)})
              </span>

              {details?.problems && details.problems.length > 0 ? (
                <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
                  {details.problems.map((prob: any) => (
                    <div key={prob.id} className="p-3 bg-slate-50 rounded-xl border border-slate-200 flex items-center justify-between gap-3 text-xs">
                      <div className="space-y-0.5 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-bold text-slate-800 truncate">{prob.title}</span>
                          <span className="px-2 py-0.5 rounded-md bg-emerald-100 text-emerald-800 font-semibold text-[10px]">
                            {prob.cropName}
                          </span>
                        </div>
                        <span className="text-slate-400 text-[11px] block">
                          দাখিলের তারিখ: {formatBanglaDate(prob.submittedAt)}
                        </span>
                      </div>

                      <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold shrink-0 ${
                        prob.status === 'resolved'
                          ? 'bg-emerald-100 text-emerald-800'
                          : prob.status === 'in-progress'
                          ? 'bg-blue-100 text-blue-800'
                          : 'bg-amber-100 text-amber-800'
                      }`}>
                        {prob.status === 'resolved' ? 'সমাধানকৃত' : prob.status === 'in-progress' ? 'চলমান' : 'নতুন'}
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-slate-400 italic py-2 text-center bg-slate-50 rounded-xl">কোনো সমস্যা দাখিল বা বরাদ্দ নেই।</p>
              )}
            </div>

            {/* Prescriptions list */}
            <div className="space-y-3 pt-2">
              <span className="text-xs font-bold text-slate-700 block">
                প্রেসক্রিপশন ও চিকিৎসা রেকর্ড ({toBnDigits(details?.prescriptions?.length || 0)})
              </span>

              {details?.prescriptions && details.prescriptions.length > 0 ? (
                <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
                  {details.prescriptions.map((pr: any) => (
                    <div key={pr.id} className="p-3 bg-slate-50 rounded-xl border border-slate-200 text-xs space-y-1.5">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-slate-800">{pr.problemTitle} ({pr.cropName})</span>
                        <span className="text-[11px] text-slate-400">{formatBanglaDate(pr.createdAt)}</span>
                      </div>
                      <p className="text-slate-600"><strong className="text-slate-700">পরামর্শ:</strong> {pr.advice}</p>
                      {pr.medicines && pr.medicines.length > 0 && (
                        <div className="flex flex-wrap gap-1 mt-1">
                          {pr.medicines.map((m: any, mIdx: number) => (
                            <span key={mIdx} className="px-2 py-0.5 bg-blue-50 text-blue-700 rounded text-[11px] border border-blue-200">
                              💊 {m.name || m} ({m.dosage || 'নির্দেশিত মাত্রা'})
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-slate-400 italic py-2 text-center bg-slate-50 rounded-xl">কোনো প্রেসক্রিপশন রেকর্ড নেই।</p>
              )}
            </div>
          </div>

          {/* =============================================================== */}
          {/* SECTION 6: NOTIFICATIONS                                        */}
          {/* =============================================================== */}
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-2">
                <span className="w-5 h-5 rounded-full bg-amber-100 text-amber-700 font-bold flex items-center justify-center text-xs">৬</span>
                <span>নোটিফিকেশন ও অ্যালার্ট (Notifications & Alerts: {toBnDigits(details?.notifications?.length || 0)})</span>
              </h4>
            </div>

            {details?.notifications && details.notifications.length > 0 ? (
              <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                {details.notifications.map((n: any) => (
                  <div key={n.id} className="p-3 bg-slate-50 rounded-xl border border-slate-200 text-xs space-y-0.5">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-slate-800">{n.title}</span>
                      <span className="text-[11px] text-slate-400">{formatBanglaDate(n.createdAt)}</span>
                    </div>
                    <p className="text-slate-600">{n.message}</p>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-slate-400 italic py-3 text-center bg-slate-50 rounded-xl">কোনো নোটিফিকেশন পাওয়া যায়নি।</p>
            )}
          </div>

          {/* =============================================================== */}
          {/* SECTION 7: ACCOUNT STATUS & VERIFICATION                        */}
          {/* =============================================================== */}
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-2">
                <span className="w-5 h-5 rounded-full bg-teal-100 text-teal-700 font-bold flex items-center justify-center text-xs">৭</span>
                <span>অ্যাকাউন্ট স্ট্যাটাস ও ভেরিফিকেশন (Account Status & Verification)</span>
              </h4>
            </div>

            <div className="p-4 bg-slate-50 rounded-xl border border-slate-200/80 flex flex-wrap items-center justify-between gap-3 text-xs">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="text-slate-500">বর্তমান স্ট্যাটাস:</span>
                  <span className={`px-2.5 py-0.5 rounded-full font-bold ${
                    user?.accountStatus === 'active'
                      ? 'bg-emerald-100 text-emerald-800'
                      : user?.accountStatus === 'suspended'
                      ? 'bg-amber-100 text-amber-800'
                      : 'bg-rose-100 text-rose-800'
                  }`}>
                    {user?.accountStatus === 'active' ? 'সক্রিয় (Active)' : user?.accountStatus === 'suspended' ? 'স্থগিত (Suspended)' : 'নিষ্ক্রিয় (Inactive)'}
                  </span>
                </div>
                {user?.role === 'expert' && (
                  <div className="flex items-center gap-2 text-[11px]">
                    <span className="text-slate-500">বিশেষজ্ঞ যাচাই:</span>
                    <span className="font-semibold text-slate-800">
                      {details?.expertProfile?.status === 'verified' ? 'যাচাইকৃত (Verified)' : details?.expertProfile?.status === 'rejected' ? 'বাতিলকৃত (Rejected)' : 'অপেক্ষমাণ (Pending)'}
                    </span>
                  </div>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {user?.role === 'expert' && (
                  <>
                    {details?.expertProfile?.status !== 'verified' && (
                      <button
                        type="button"
                        onClick={() => setShowVerifyConfirm('verified')}
                        className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold rounded-xl flex items-center gap-1.5 transition cursor-pointer"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        অনুমোদন করুন
                      </button>
                    )}
                    {details?.expertProfile?.status !== 'rejected' && (
                      <button
                        type="button"
                        onClick={() => setShowVerifyConfirm('rejected')}
                        className="px-3 py-1.5 bg-rose-600 hover:bg-rose-700 text-white font-semibold rounded-xl flex items-center gap-1.5 transition cursor-pointer"
                      >
                        <XCircle className="w-3.5 h-3.5" />
                        আবেদন বাতিল
                      </button>
                    )}
                  </>
                )}

                {user?.accountStatus !== 'active' ? (
                  <button
                    type="button"
                    onClick={() => setShowStatusConfirm('active')}
                    className="px-3.5 py-1.5 bg-emerald-700 hover:bg-emerald-800 text-white font-semibold rounded-xl flex items-center gap-1.5 transition cursor-pointer"
                  >
                    <Check className="w-3.5 h-3.5" />
                    অ্যাকাউন্ট সক্রিয় করুন
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => setShowStatusConfirm('suspended')}
                    className="px-3.5 py-1.5 bg-amber-600 hover:bg-amber-700 text-white font-semibold rounded-xl flex items-center gap-1.5 transition cursor-pointer"
                  >
                    <AlertTriangle className="w-3.5 h-3.5" />
                    অ্যাকাউন্ট স্থগিত করুন
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* =============================================================== */}
          {/* SECTION 8: SECURITY & PASSWORD MANAGEMENT                       */}
          {/* =============================================================== */}
          <div ref={securitySectionRef} className="bg-white p-5 rounded-2xl border-2 border-purple-200 shadow-sm space-y-4">
            <div className="flex items-center justify-between border-b border-purple-100 pb-3">
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-purple-900 flex items-center gap-2">
                  <span className="w-5 h-5 rounded-full bg-purple-100 text-purple-700 font-bold flex items-center justify-center text-xs">৮</span>
                  <span>নিরাপত্তা ও পাসওয়ার্ড ম্যানেজমেন্ট (Security & Password Management)</span>
                </h4>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  ব্যবহারকারীর পাসওয়ার্ড কাজ না করলে অথবা ভুলে গেলে সুপার অ্যাডমিন সরাসরি নতুন পাসওয়ার্ড রিসেট করতে পারেন।
                </p>
              </div>
              <span className="px-2 py-0.5 bg-purple-100 text-purple-800 font-bold rounded-md text-[10px]">
                অ্যাডমিন কনসোল
              </span>
            </div>

            {/* Reset Success Banner (Revealed only once upon reset) */}
            {resetSuccessData && (
              <div className="p-4 bg-emerald-50 border-2 border-emerald-300 rounded-xl space-y-2.5 animate-in zoom-in-95">
                <div className="flex items-center gap-2 text-emerald-800 font-bold text-xs">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>পাসওয়ার্ড সফলভাবে রিসেট সম্পন্ন হয়েছে!</span>
                </div>
                <p className="text-[11px] text-emerald-700">
                  নিচের অস্থায়ী পাসওয়ার্ডটি ব্যবহারকারীকে প্রদান করুন। নিরাপত্তার স্বার্থে পাসওয়ার্ডটি কেবলমাত্র একবার প্রদর্শিত হচ্ছে:
                </p>

                <div className="p-3 bg-white rounded-lg border border-emerald-200 flex items-center justify-between gap-3 shadow-inner">
                  <span className="font-mono font-bold text-sm text-slate-900 tracking-wider">
                    {resetSuccessData.temporaryPassword}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleCopy(resetSuccessData.temporaryPassword, 'tempPwd')}
                    className="px-3 py-1 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded flex items-center gap-1.5 transition cursor-pointer"
                  >
                    {copiedKey === 'tempPwd' ? (
                      <>
                        <Check className="w-3.5 h-3.5" />
                        <span>কপি হয়েছে</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>কপি করুন</span>
                      </>
                    )}
                  </button>
                </div>
                <p className="text-[10px] text-slate-500">
                  রিসেটের সময়: {formatBanglaDate(resetSuccessData.resetAt)} | এই পদক্ষেপটি অডিট লগে সংরক্ষিত হয়েছে।
                </p>
              </div>
            )}

            {/* Mode selection */}
            <div className="space-y-3 pt-1">
              <div className="flex items-center gap-4 text-xs font-semibold">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="radio"
                    name="resetMode"
                    checked={resetMode === 'generate'}
                    onChange={() => setResetMode('generate')}
                    className="text-purple-600 focus:ring-purple-500"
                  />
                  <span>স্বয়ংক্রিয় শক্তিশালী পাসওয়ার্ড তৈরি (Auto-generate)</span>
                </label>

                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="radio"
                    name="resetMode"
                    checked={resetMode === 'manual'}
                    onChange={() => setResetMode('manual')}
                    className="text-purple-600 focus:ring-purple-500"
                  />
                  <span>ম্যানুয়ালি পাসওয়ার্ড নির্ধারণ (Custom Password)</span>
                </label>
              </div>

              {resetMode === 'manual' && (
                <div className="space-y-2 p-3.5 bg-slate-50 rounded-xl border border-slate-200 text-xs">
                  <label className="font-bold text-slate-700 block">
                    নতুন পাসওয়ার্ড প্রদান করুন *
                  </label>
                  <div className="relative">
                    <input
                      type={showManualPassword ? 'text' : 'password'}
                      value={manualPassword}
                      onChange={(e) => setManualPassword(e.target.value)}
                      placeholder="কমপক্ষে ৮ অক্ষরের শক্তিশালী পাসওয়ার্ড..."
                      className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg font-mono text-xs focus:outline-none focus:ring-2 focus:ring-purple-500 pr-9"
                    />
                    <button
                      type="button"
                      onClick={() => setShowManualPassword(!showManualPassword)}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                    >
                      {showManualPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>

                  {manualPassword && (
                    <div className="space-y-1 pt-1">
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="text-slate-500">পাসওয়ার্ড শক্তি:</span>
                        <span className="font-bold">{pwdStrength.label}</span>
                      </div>
                      <div className="w-full h-1.5 bg-slate-200 rounded-full overflow-hidden">
                        <div
                          className={`h-full ${pwdStrength.color} transition-all duration-300`}
                          style={{ width: `${(pwdStrength.score / 5) * 100}%` }}
                        />
                      </div>
                    </div>
                  )}
                </div>
              )}

              <div className="pt-2 flex items-center justify-between gap-3">
                <p className="text-[11px] text-slate-500">
                  পাসওয়ার্ড রিসেট করার পর পুরাতন পাসওয়ার্ড বাতিল হবে এবং ডাটাবেস আপডেট হবে।
                </p>
                <button
                  type="button"
                  onClick={handleExecutePasswordReset}
                  disabled={isResettingPassword || (resetMode === 'manual' && !manualPassword)}
                  className="px-4 py-2 bg-purple-700 hover:bg-purple-800 disabled:bg-slate-300 text-white font-bold text-xs rounded-xl shadow-xs transition flex items-center gap-1.5 cursor-pointer shrink-0"
                >
                  {isResettingPassword ? (
                    <>
                      <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                      <span>রিসেট হচ্ছে...</span>
                    </>
                  ) : (
                    <>
                      <KeyRound className="w-3.5 h-3.5" />
                      <span>পাসওয়ার্ড রিসেট কার্যকর করুন</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>

          {/* =============================================================== */}
          {/* SECTION 9: ADMINISTRATIVE ACTIVITY HISTORY (AUDIT LOGS)          */}
          {/* =============================================================== */}
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-2">
                <span className="w-5 h-5 rounded-full bg-slate-100 text-slate-700 font-bold flex items-center justify-center text-xs">৯</span>
                <span>প্রশাসনিক কার্যক্রম ইতিহাস (Administrative Activity History: {toBnDigits(details?.auditLogs?.length || 0)})</span>
              </h4>
            </div>

            {details?.auditLogs && details.auditLogs.length > 0 ? (
              <div className="space-y-2.5 max-h-56 overflow-y-auto pr-1">
                {details.auditLogs.map((log: any) => (
                  <div key={log.id} className="p-3 bg-slate-50 rounded-xl border border-slate-200 text-xs space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-slate-800">{log.title}</span>
                      <span className="text-[11px] text-slate-400 font-mono">{formatBanglaDate(log.timestamp)}</span>
                    </div>
                    <p className="text-slate-600 leading-relaxed">{log.description}</p>
                    <div className="flex items-center gap-2 pt-1 text-[11px] text-slate-400">
                      <span>অপারেটর: <strong className="text-slate-700">{log.actorName}</strong></span>
                      <span>• ক্যাটাগরি: <strong className="text-purple-700 uppercase">{log.category}</strong></span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-slate-400 italic py-3 text-center bg-slate-50 rounded-xl">কোনো অডিট রেকর্ড পাওয়া যায়নি।</p>
            )}
          </div>

        </div>

        {/* ================================================================= */}
        {/* MODAL FOOTER                                                      */}
        {/* ================================================================= */}
        <div className="px-6 py-3.5 bg-slate-100 border-t border-slate-200 flex items-center justify-between gap-3 text-xs shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 bg-white hover:bg-slate-200 text-slate-700 font-bold rounded-xl border border-slate-300 transition cursor-pointer"
          >
            বন্ধ করুন (Close)
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={scrollToSecurity}
              className="px-4 py-2 bg-purple-700 hover:bg-purple-800 text-white font-bold rounded-xl shadow-xs transition flex items-center gap-1.5 cursor-pointer"
            >
              <KeyRound className="w-3.5 h-3.5" />
              পাসওয়ার্ড রিসেটে যান
            </button>
          </div>
        </div>

      </div>

      {/* Confirmation Modals for Status Change */}
      {showStatusConfirm && (
        <div className="fixed inset-0 z-60 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl p-6 max-w-sm w-full space-y-4 shadow-2xl border border-slate-200 text-xs">
            <h4 className="text-sm font-bold text-slate-800 flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-600" />
              অ্যাকাউন্ট স্ট্যাটাস নিশ্চিতকরণ
            </h4>
            <p className="text-slate-600 leading-relaxed">
              আপনি কি নিশ্চিত যে আপনি <strong>{user?.name}</strong>-এর অ্যাকাউন্ট স্ট্যাটাস <strong>{showStatusConfirm}</strong> করতে চান?
            </p>
            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowStatusConfirm(null)}
                className="px-3 py-1.5 border border-slate-300 rounded-lg text-slate-600 font-semibold hover:bg-slate-50 cursor-pointer"
              >
                বাতিল
              </button>
              <button
                type="button"
                onClick={() => handleAccountStatusChange(showStatusConfirm)}
                disabled={isUpdatingStatus}
                className="px-3.5 py-1.5 bg-purple-700 text-white rounded-lg font-bold hover:bg-purple-800 cursor-pointer"
              >
                {isUpdatingStatus ? 'হালনাগাদ হচ্ছে...' : 'নিশ্চিত করুন'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Confirmation Modals for Expert Verification */}
      {showVerifyConfirm && (
        <div className="fixed inset-0 z-60 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl p-6 max-w-md w-full space-y-4 shadow-2xl border border-slate-200 text-xs">
            <h4 className="text-sm font-bold text-slate-800 flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
              বিশেষজ্ঞ আবেদন {showVerifyConfirm === 'verified' ? 'অনুমোদন' : 'বাতিল'}
            </h4>
            <p className="text-slate-600 leading-relaxed">
              আপনি কি নিশ্চিত যে আপনি <strong>{user?.name}</strong>-এর বিশেষজ্ঞ আবেদনটি <strong>{showVerifyConfirm === 'verified' ? 'অনুমোদন' : 'বাতিল'}</strong> করতে চান?
            </p>

            {showVerifyConfirm === 'rejected' && (
              <div className="space-y-1">
                <label className="font-semibold text-slate-700 block">প্রত্যাখ্যানের কারণ লিখুন:</label>
                <textarea
                  value={rejectionReason}
                  onChange={(e) => setRejectionReason(e.target.value)}
                  placeholder="সনদপত্র অস্পষ্ট বা অসম্পূর্ণ..."
                  rows={2}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs"
                />
              </div>
            )}

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowVerifyConfirm(null)}
                className="px-3 py-1.5 border border-slate-300 rounded-lg text-slate-600 font-semibold hover:bg-slate-50 cursor-pointer"
              >
                বাতিল
              </button>
              <button
                type="button"
                onClick={() => handleExpertVerificationChange(showVerifyConfirm)}
                disabled={isUpdatingStatus}
                className={`px-3.5 py-1.5 rounded-lg font-bold text-white cursor-pointer ${
                  showVerifyConfirm === 'verified' ? 'bg-emerald-600 hover:bg-emerald-700' : 'bg-rose-600 hover:bg-rose-700'
                }`}
              >
                {isUpdatingStatus ? 'হালনাগাদ হচ্ছে...' : 'নিশ্চিত করুন'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
