import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { 
  X, 
  Lock, 
  Eye, 
  EyeOff, 
  Phone, 
  CheckCircle2, 
  AlertCircle, 
  ArrowRight, 
  GraduationCap, 
  Tractor, 
  Sparkles
} from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { useAuth } from '../../context/AuthContext';
import { Button } from '../common/Button';
import { useToast } from '../common/Toast';
import { Logo } from '../common/Logo';

export interface UnifiedAuthCardProps {
  onClose: () => void;
  initialTab?: 'login' | 'register';
  initialRole?: 'farmer' | 'expert';
  isStandalone?: boolean;
}

const DIVISIONS = [
  { value: 'Rajshahi', labelBn: 'রাজশাহী', labelEn: 'Rajshahi' },
  { value: 'Rangpur', labelBn: 'রংপুর', labelEn: 'Rangpur' },
  { value: 'Dhaka', labelBn: 'ঢাকা', labelEn: 'Dhaka' },
  { value: 'Chattogram', labelBn: 'চট্টগ্রাম', labelEn: 'Chattogram' },
  { value: 'Khulna', labelBn: 'খুলনা', labelEn: 'Khulna' },
  { value: 'Barishal', labelBn: 'বরিশাল', labelEn: 'Barishal' },
  { value: 'Sylhet', labelBn: 'সিলেট', labelEn: 'Sylhet' },
  { value: 'Mymensingh', labelBn: 'ময়মনসিংহ', labelEn: 'Mymensingh' },
];

export const UnifiedAuthCard: React.FC<UnifiedAuthCardProps> = ({
  onClose,
  initialTab = 'login',
  initialRole = 'farmer',
  isStandalone = false
}) => {
  const { t, language } = useLanguage();
  const { login, loginAdmin, registerFarmer, registerExpert } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const { showToast } = useToast();

  const [activeTab, setActiveTab] = useState<'login' | 'register'>(initialTab);
  const [registerRole, setRegisterRole] = useState<'farmer' | 'expert'>(initialRole);

  // Login form state
  const [loginId, setLoginId] = useState('');
  const [loginPass, setLoginPass] = useState('');
  const [showLoginPass, setShowLoginPass] = useState(false);
  const [loginError, setLoginError] = useState<string | null>(null);

  // Farmer register state
  const [farmerForm, setFarmerForm] = useState({
    name: '',
    phone: '',
    password: '',
    confirmPassword: '',
    preferredLanguage: 'bn' as 'bn' | 'en',
    division: 'Rajshahi',
    district: 'বগুড়া',
    upazila: 'শিবগঞ্জ',
    unionVillage: '',
    email: '',
    farmDetails: ''
  });

  // Expert register state
  const [expertForm, setExpertForm] = useState({
    name: '',
    phone: '',
    email: '',
    password: '',
    confirmPassword: '',
    qualifications: 'বিএসসি ইন এগ্রিকালচার (কৃষিবিদ)',
    specialization: '',
    currentRoleOrg: '',
    yearsExperience: 5,
    cropExpertise: ['rice', 'tomato', 'potato'],
    credentials: ''
  });

  // Password visibility states for register
  const [showRegPass, setShowRegPass] = useState(false);
  const [showRegConfirmPass, setShowRegConfirmPass] = useState(false);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [regError, setRegError] = useState<string | null>(null);

  // Keyboard shortcut: Escape key closes modal
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  // Handle Login: Authoritative Backend Role Detection
  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError(null);

    const trimmedId = loginId.trim();
    if (!trimmedId || !loginPass) {
      setLoginError(t('মোবাইল নম্বর অথবা ইমেইল এবং পাসওয়ার্ড আবশ্যক', 'Phone/email and password required'));
      return;
    }

    setIsSubmitting(true);
    try {
      let loggedUser;
      try {
        loggedUser = await login(trimmedId, loginPass);
      } catch (err: unknown) {
        // Fallback to loginAdmin if user typed admin credentials like "Azad"
        try {
          loggedUser = await loginAdmin(trimmedId, loginPass);
        } catch {
          throw err;
        }
      }

      showToast(t(`স্বাগতম ${loggedUser.name}! সফলভাবে লগইন হয়েছে।`, `Welcome ${loggedUser.name}! Logged in.`), 'success');
      onClose();

      // Authoritative Role Redirection with Deep-Link Return Path Support
      const rawFrom = (location.state as any)?.from;
      const targetFrom = typeof rawFrom === 'string' ? rawFrom : rawFrom?.pathname;
      const savedRedirect = typeof sessionStorage !== 'undefined' ? sessionStorage.getItem('agrohelper_login_redirect') : null;
      const pendingRedirect = targetFrom || savedRedirect;

      if (pendingRedirect && (loggedUser.role === 'farmer' || loggedUser.role === 'admin')) {
        if (typeof sessionStorage !== 'undefined') {
          sessionStorage.removeItem('agrohelper_login_redirect');
        }
        navigate(pendingRedirect);
      } else if (loggedUser.role === 'admin') {
        navigate('/admin/dashboard');
      } else if (loggedUser.role === 'expert') {
        navigate('/dashboard/expert');
      } else {
        navigate('/dashboard/farmer');
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : t('লগইন ব্যর্থ হয়েছে। তথ্য যাচাই করুন।', 'Login failed. Please verify credentials.');
      setLoginError(msg);
      showToast(msg, 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Handle Farmer Register
  const handleFarmerSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setRegError(null);

    if (!farmerForm.name.trim() || !farmerForm.phone.trim() || !farmerForm.password) {
      setRegError(t('অনুগ্রহ করে নাম, ফোন নম্বর ও পাসওয়ার্ড পূরণ করুন', 'Please fill name, phone, and password'));
      return;
    }
    if (farmerForm.password !== farmerForm.confirmPassword) {
      setRegError(t('পাসওয়ার্ড দুটি মেলেনি', 'Passwords do not match'));
      return;
    }

    setIsSubmitting(true);
    try {
      await registerFarmer({
        name: farmerForm.name,
        phone: farmerForm.phone,
        password: farmerForm.password,
        preferredLanguage: farmerForm.preferredLanguage,
        division: farmerForm.division,
        district: farmerForm.district,
        upazila: farmerForm.upazila,
        unionVillage: farmerForm.unionVillage,
        email: farmerForm.email,
        farmDetails: farmerForm.farmDetails
      });

      showToast(t('কৃষক নিবন্ধন সফল হয়েছে! স্বাগতম AgroHelper-এ।', 'Farmer registration successful!'), 'success');
      onClose();

      const rawFrom = (location.state as any)?.from;
      const targetFrom = typeof rawFrom === 'string' ? rawFrom : rawFrom?.pathname;
      const savedRedirect = typeof sessionStorage !== 'undefined' ? sessionStorage.getItem('agrohelper_login_redirect') : null;
      const pendingRedirect = targetFrom || savedRedirect;

      if (pendingRedirect) {
        if (typeof sessionStorage !== 'undefined') {
          sessionStorage.removeItem('agrohelper_login_redirect');
        }
        navigate(pendingRedirect);
      } else {
        navigate('/dashboard/farmer');
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : t('নিবন্ধন সম্পন্ন করা যায়নি', 'Registration failed');
      setRegError(msg);
      showToast(msg, 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Handle Expert Register
  const handleExpertSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setRegError(null);

    if (!expertForm.name.trim() || !expertForm.phone.trim() || !expertForm.email.trim() || !expertForm.password) {
      setRegError(t('নাম, ফোন, ইমেইল ও পাসওয়ার্ড আবশ্যক', 'Name, phone, email, and password required'));
      return;
    }
    if (expertForm.password !== expertForm.confirmPassword) {
      setRegError(t('পাসওয়ার্ড দুটি মেলেনি', 'Passwords do not match'));
      return;
    }

    setIsSubmitting(true);
    try {
      await registerExpert({
        name: expertForm.name,
        phone: expertForm.phone,
        email: expertForm.email,
        password: expertForm.password,
        qualifications: expertForm.qualifications,
        specialization: expertForm.specialization,
        currentRoleOrg: expertForm.currentRoleOrg,
        yearsExperience: Number(expertForm.yearsExperience) || 0,
        cropExpertise: expertForm.cropExpertise,
        credentials: expertForm.credentials
      });

      showToast(t('বিশেষজ্ঞ আবেদন জমা হয়েছে! অ্যাকাউন্টটি যাচাই প্রক্রিয়াধীন।', 'Expert application submitted! Pending Verification.'), 'success');
      onClose();
      navigate('/dashboard/expert');
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : t('বিশেষজ্ঞ আবেদন ব্যর্থ হয়েছে', 'Expert application failed');
      setRegError(msg);
      showToast(msg, 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className={`relative w-full max-w-4xl xl:max-w-5xl bg-white dark:bg-slate-900 rounded-3xl shadow-2xl border border-slate-200/90 dark:border-slate-800 overflow-hidden flex flex-col lg:flex-row transition-all duration-300 ${isStandalone ? 'my-auto' : 'my-4'}`}>
      
      {/* Mobile-only close button */}
      <button
        type="button"
        onClick={onClose}
        className="lg:hidden absolute top-4 right-4 z-20 w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-500 hover:text-slate-800 dark:text-slate-300 flex items-center justify-center cursor-pointer border border-slate-200 dark:border-slate-700 transition-colors"
        aria-label="Close"
      >
        <X className="w-4 h-4" />
      </button>

      {/* ================= LEFT SIDE: FORM & ACTIONS (60% on Desktop) ================= */}
      <div className="w-full lg:w-[60%] flex flex-col max-h-[92vh] overflow-hidden">
        
        {/* Header & Tabs */}
        <div className="p-5 sm:p-7 pb-3 sm:pb-4 border-b border-slate-100 dark:border-slate-800/80 bg-white dark:bg-slate-900">
          
          {/* Brand Logo & Title from Centralized BrandContext */}
          <div className="mb-5">
            <Logo size="lg" linkTo="/" />
          </div>

          {/* Tab Switcher: Login vs Register */}
          <div className="grid grid-cols-2 p-1 bg-slate-100 dark:bg-slate-800/90 rounded-full max-w-sm">
            <button
              type="button"
              onClick={() => {
                setActiveTab('login');
                setLoginError(null);
              }}
              className={`py-2 text-xs font-bold rounded-full transition-all cursor-pointer ${
                activeTab === 'login'
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs border border-slate-900/10 dark:border-slate-700'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {t('লগইন (Sign In)', 'Sign In')}
            </button>
            <button
              type="button"
              onClick={() => {
                setActiveTab('register');
                setRegError(null);
              }}
              className={`py-2 text-xs font-bold rounded-full transition-all cursor-pointer ${
                activeTab === 'register'
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs border border-slate-900/10 dark:border-slate-700'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {t('নিবন্ধন করুন (Register)', 'Register')}
            </button>
          </div>

        </div>

        {/* Scrollable Form Content */}
        <div className="p-5 sm:p-7 overflow-y-auto flex-1 space-y-4">
          
          {/* ================= TAB 1: LOGIN ================= */}
          {activeTab === 'login' && (
            <div className="space-y-4">
              
              {loginError && (
                <div className="p-3 rounded-2xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900/60 text-xs text-rose-800 dark:text-rose-300 flex items-start gap-2.5 animate-in fade-in">
                  <AlertCircle className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" />
                  <span className="leading-snug">{loginError}</span>
                </div>
              )}

              <form onSubmit={handleLoginSubmit} className="space-y-4">
                {/* Phone / Email */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1.5">
                    {t('মোবাইল নম্বর অথবা ইমেইল', 'Phone Number or Email')} *
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                      <Phone className="w-4 h-4" />
                    </div>
                    <input
                      type="text"
                      value={loginId}
                      onChange={(e) => setLoginId(e.target.value)}
                      placeholder={t('017XXXXXXXX বা ইমেইল বা ইউজারনেম', '017XXXXXXXX or email or username')}
                      autoComplete="username"
                      required
                      className="w-full pl-10 pr-4 py-3 text-xs sm:text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-hidden focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600 transition-colors"
                    />
                  </div>
                </div>

                {/* Password with Eye Toggle */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1.5">
                    {t('পাসওয়ার্ড', 'Password')} *
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                      <Lock className="w-4 h-4" />
                    </div>
                    <input
                      type={showLoginPass ? 'text' : 'password'}
                      value={loginPass}
                      onChange={(e) => setLoginPass(e.target.value)}
                      placeholder="••••••••"
                      autoComplete="current-password"
                      required
                      className="w-full pl-10 pr-10 py-3 text-xs sm:text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-hidden focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600 transition-colors"
                    />
                    <button
                      type="button"
                      onClick={() => setShowLoginPass(!showLoginPass)}
                      className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 cursor-pointer"
                      title={showLoginPass ? t('পাসওয়ার্ড লুকান', 'Hide password') : t('পাসওয়ার্ড দেখুন', 'Show password')}
                      aria-label="Toggle password visibility"
                    >
                      {showLoginPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                {/* Forgot Password Link */}
                <div className="flex justify-end pt-1">
                  <Link
                    to="/forgot-password"
                    onClick={() => {
                      if (!isStandalone && onClose) onClose();
                    }}
                    className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 hover:text-emerald-700 dark:hover:text-emerald-300 hover:underline transition-colors focus:outline-hidden"
                  >
                    {t('পাসওয়ার্ড মনে নেই?', 'Forgot Password?')}
                  </Link>
                </div>

                {/* Large Attractive Green Login Button */}
                <div className="pt-2">
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full py-3 sm:py-3.5 text-xs sm:text-sm font-bold rounded-xl text-white bg-[#059669] hover:bg-[#047857] shadow-md shadow-emerald-700/20 transition-all cursor-pointer flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed"
                  >
                    <span>{isSubmitting ? t('লগইন হচ্ছে...', 'Signing In...') : t('লগইন করুন →', 'Sign In →')}</span>
                    {!isSubmitting && <ArrowRight className="w-4 h-4" />}
                  </button>
                </div>
              </form>

            </div>
          )}

          {/* ================= TAB 2: REGISTER ================= */}
          {activeTab === 'register' && (
            <div className="space-y-4">
              
              {/* Role Picker: Farmer vs Expert Only (Super Admin not allowed publicly) */}
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1.5 text-center">
                  {t('আপনার ভূমিকা নির্বাচন করুন', 'Choose Your Role')}
                </label>
                <div className="grid grid-cols-2 gap-2.5">
                  {/* Farmer Role Card */}
                  <button
                    type="button"
                    onClick={() => setRegisterRole('farmer')}
                    className={`p-3 rounded-2xl border text-center transition-all duration-200 cursor-pointer flex flex-col items-center gap-1.5 ${
                      registerRole === 'farmer'
                        ? 'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-500 dark:border-emerald-500 ring-2 ring-emerald-500/20 text-emerald-900 dark:text-emerald-200 shadow-xs'
                        : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-700/60'
                    }`}
                  >
                    <div className={`w-8 h-8 rounded-xl flex items-center justify-center ${
                      registerRole === 'farmer' ? 'bg-emerald-600 text-white' : 'bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300'
                    }`}>
                      <Tractor className="w-4 h-4" />
                    </div>
                    <span className="font-bold text-xs">{t('কৃষক হিসেবে নিবন্ধন', 'Register as Farmer')}</span>
                  </button>

                  {/* Expert Role Card */}
                  <button
                    type="button"
                    onClick={() => setRegisterRole('expert')}
                    className={`p-3 rounded-2xl border text-center transition-all duration-200 cursor-pointer flex flex-col items-center gap-1.5 ${
                      registerRole === 'expert'
                        ? 'bg-blue-50 dark:bg-blue-950/50 border-blue-500 dark:border-blue-500 ring-2 ring-blue-500/20 text-blue-900 dark:text-blue-200 shadow-xs'
                        : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-700/60'
                    }`}
                  >
                    <div className={`w-8 h-8 rounded-xl flex items-center justify-center ${
                      registerRole === 'expert' ? 'bg-blue-600 text-white' : 'bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300'
                    }`}>
                      <GraduationCap className="w-4 h-4" />
                    </div>
                    <span className="font-bold text-xs">{t('কৃষি বিশেষজ্ঞ আবেদন', 'Expert Application')}</span>
                  </button>
                </div>
              </div>

              {regError && (
                <div className="p-3 rounded-2xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900/60 text-xs text-rose-800 dark:text-rose-300 flex items-start gap-2.5 animate-in fade-in">
                  <AlertCircle className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" />
                  <span className="leading-snug">{regError}</span>
                </div>
              )}

              {/* FARMER REGISTRATION FORM */}
              {registerRole === 'farmer' && (
                <form onSubmit={handleFarmerSubmit} className="space-y-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">
                      {t('পূর্ণ নাম', 'Full Name')} *
                    </label>
                    <input
                      type="text"
                      value={farmerForm.name}
                      onChange={(e) => setFarmerForm({ ...farmerForm, name: e.target.value })}
                      placeholder="e.g. মোঃ আব্দুল করিম"
                      required
                      className="w-full px-3.5 py-2.5 text-xs sm:text-sm rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-hidden focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600 transition-colors"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">
                        {t('মোবাইল নম্বর', 'Mobile Number')} *
                      </label>
                      <input
                        type="tel"
                        value={farmerForm.phone}
                        onChange={(e) => setFarmerForm({ ...farmerForm, phone: e.target.value })}
                        placeholder="017XXXXXXXX"
                        required
                        className="w-full px-3.5 py-2.5 text-xs sm:text-sm rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-hidden focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600 transition-colors"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">
                        {t('বিভাগ', 'Division')} *
                      </label>
                      <select
                        value={farmerForm.division}
                        onChange={(e) => setFarmerForm({ ...farmerForm, division: e.target.value })}
                        className="w-full px-3 py-2.5 text-xs sm:text-sm rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600 transition-colors"
                      >
                        {DIVISIONS.map(d => (
                          <option key={d.value} value={d.value}>
                            {language === 'bn' ? d.labelBn : d.labelEn}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2.5">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">
                        {t('জেলা', 'District')} *
                      </label>
                      <input
                        type="text"
                        value={farmerForm.district}
                        onChange={(e) => setFarmerForm({ ...farmerForm, district: e.target.value })}
                        placeholder="বগুড়া"
                        required
                        className="w-full px-3.5 py-2.5 text-xs sm:text-sm rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-hidden focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600 transition-colors"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">
                        {t('উপজেলা', 'Upazila')} *
                      </label>
                      <input
                        type="text"
                        value={farmerForm.upazila}
                        onChange={(e) => setFarmerForm({ ...farmerForm, upazila: e.target.value })}
                        placeholder="শিবগঞ্জ"
                        required
                        className="w-full px-3.5 py-2.5 text-xs sm:text-sm rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-hidden focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600 transition-colors"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">
                      {t('ইউনিয়ন বা গ্রাম/এলাকা', 'Union / Village')} *
                    </label>
                    <input
                      type="text"
                      value={farmerForm.unionVillage}
                      onChange={(e) => setFarmerForm({ ...farmerForm, unionVillage: e.target.value })}
                      placeholder="মোকামতলা ইউনিয়ন, গ্রাম: চককানাই"
                      required
                      className="w-full px-3.5 py-2.5 text-xs sm:text-sm rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-hidden focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600 transition-colors"
                    />
                  </div>

                  {/* Password & Confirm Password */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">
                        {t('পাসওয়ার্ড', 'Password')} *
                      </label>
                      <div className="relative">
                        <input
                          type={showRegPass ? 'text' : 'password'}
                          value={farmerForm.password}
                          onChange={(e) => setFarmerForm({ ...farmerForm, password: e.target.value })}
                          placeholder="••••••••"
                          required
                          className="w-full pl-3.5 pr-10 py-2.5 text-xs sm:text-sm rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-hidden focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600 transition-colors"
                        />
                        <button
                          type="button"
                          onClick={() => setShowRegPass(!showRegPass)}
                          className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600 cursor-pointer"
                        >
                          {showRegPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </button>
                      </div>
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">
                        {t('পাসওয়ার্ড নিশ্চিত করুন', 'Confirm')} *
                      </label>
                      <div className="relative">
                        <input
                          type={showRegConfirmPass ? 'text' : 'password'}
                          value={farmerForm.confirmPassword}
                          onChange={(e) => setFarmerForm({ ...farmerForm, confirmPassword: e.target.value })}
                          placeholder="••••••••"
                          required
                          className="w-full pl-3.5 pr-10 py-2.5 text-xs sm:text-sm rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-hidden focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600 transition-colors"
                        />
                        <button
                          type="button"
                          onClick={() => setShowRegConfirmPass(!showRegConfirmPass)}
                          className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600 cursor-pointer"
                        >
                          {showRegConfirmPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </button>
                      </div>
                    </div>
                  </div>

                  <div className="pt-2">
                    <Button
                      type="submit"
                      variant="primary"
                      fullWidth
                      size="md"
                      disabled={isSubmitting}
                      icon={<ArrowRight className="w-4 h-4" />}
                      iconPosition="right"
                      className="shadow-md shadow-emerald-700/20"
                    >
                      {isSubmitting ? t('নিবন্ধন হচ্ছে...', 'Registering...') : t('কৃষক অ্যাকাউন্ট তৈরি করুন', 'Create Farmer Account')}
                    </Button>
                  </div>
                </form>
              )}

              {/* EXPERT APPLICATION FORM */}
              {registerRole === 'expert' && (
                <form onSubmit={handleExpertSubmit} className="space-y-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">
                      {t('পূর্ণ নাম (বিশেষজ্ঞ)', 'Full Name (Expert)')} *
                    </label>
                    <input
                      type="text"
                      value={expertForm.name}
                      onChange={(e) => setExpertForm({ ...expertForm, name: e.target.value })}
                      placeholder="e.g. ড. মোঃ মাহবুবুল আলম"
                      required
                      className="w-full px-3.5 py-2.5 text-xs sm:text-sm rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-hidden focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600 transition-colors"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">
                        {t('মোবাইল নম্বর', 'Mobile Number')} *
                      </label>
                      <input
                        type="tel"
                        value={expertForm.phone}
                        onChange={(e) => setExpertForm({ ...expertForm, phone: e.target.value })}
                        placeholder="017XXXXXXXX"
                        required
                        className="w-full px-3.5 py-2.5 text-xs sm:text-sm rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-hidden focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600 transition-colors"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">
                        {t('অফিসিয়াল ইমেইল', 'Official Email')} *
                      </label>
                      <input
                        type="email"
                        value={expertForm.email}
                        onChange={(e) => setExpertForm({ ...expertForm, email: e.target.value })}
                        placeholder="expert@agro.gov.bd"
                        required
                        className="w-full px-3.5 py-2.5 text-xs sm:text-sm rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-hidden focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600 transition-colors"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">
                        {t('শিক্ষাগত যোগ্যতা', 'Qualifications')} *
                      </label>
                      <input
                        type="text"
                        value={expertForm.qualifications}
                        onChange={(e) => setExpertForm({ ...expertForm, qualifications: e.target.value })}
                        placeholder="বিএসসি ইন এগ্রিকালচার"
                        required
                        className="w-full px-3.5 py-2.5 text-xs sm:text-sm rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-hidden focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600 transition-colors"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">
                        {t('বিশেষজ্ঞতা ক্ষেত্র', 'Specialization')} *
                      </label>
                      <input
                        type="text"
                        value={expertForm.specialization}
                        onChange={(e) => setExpertForm({ ...expertForm, specialization: e.target.value })}
                        placeholder="উদ্ভিদ রোগতত্ত্ববিদ"
                        required
                        className="w-full px-3.5 py-2.5 text-xs sm:text-sm rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-hidden focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600 transition-colors"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">
                        {t('অভিজ্ঞতা (বছর)', 'Experience (Years)')} *
                      </label>
                      <input
                        type="number"
                        min="1"
                        max="50"
                        value={expertForm.yearsExperience}
                        onChange={(e) => setExpertForm({ ...expertForm, yearsExperience: parseInt(e.target.value) || 0 })}
                        required
                        className="w-full px-3.5 py-2.5 text-xs sm:text-sm rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600 transition-colors"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">
                        {t('বর্তমান পদবী ও প্রতিষ্ঠান', 'Role & Organization')} *
                      </label>
                      <input
                        type="text"
                        value={expertForm.currentRoleOrg}
                        onChange={(e) => setExpertForm({ ...expertForm, currentRoleOrg: e.target.value })}
                        placeholder="বৈজ্ঞানিক কর্মকর্তা, বারি (BARI)"
                        required
                        className="w-full px-3.5 py-2.5 text-xs sm:text-sm rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-hidden focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600 transition-colors"
                      />
                    </div>
                  </div>

                  {/* Password & Confirm Password */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">
                        {t('পাসওয়ার্ড', 'Password')} *
                      </label>
                      <div className="relative">
                        <input
                          type={showRegPass ? 'text' : 'password'}
                          value={expertForm.password}
                          onChange={(e) => setExpertForm({ ...expertForm, password: e.target.value })}
                          placeholder="••••••••"
                          required
                          className="w-full pl-3.5 pr-10 py-2.5 text-xs sm:text-sm rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-hidden focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600 transition-colors"
                        />
                        <button
                          type="button"
                          onClick={() => setShowRegPass(!showRegPass)}
                          className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600 cursor-pointer"
                        >
                          {showRegPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </button>
                      </div>
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">
                        {t('পাসওয়ার্ড নিশ্চিত করুন', 'Confirm')} *
                      </label>
                      <div className="relative">
                        <input
                          type={showRegConfirmPass ? 'text' : 'password'}
                          value={expertForm.confirmPassword}
                          onChange={(e) => setExpertForm({ ...expertForm, confirmPassword: e.target.value })}
                          placeholder="••••••••"
                          required
                          className="w-full pl-3.5 pr-10 py-2.5 text-xs sm:text-sm rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-hidden focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600 transition-colors"
                        />
                        <button
                          type="button"
                          onClick={() => setShowRegConfirmPass(!showRegConfirmPass)}
                          className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600 cursor-pointer"
                        >
                          {showRegConfirmPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </button>
                      </div>
                    </div>
                  </div>

                  <div className="pt-2">
                    <Button
                      type="submit"
                      variant="secondary"
                      fullWidth
                      size="md"
                      disabled={isSubmitting}
                      icon={<ArrowRight className="w-4 h-4" />}
                      iconPosition="right"
                      className="shadow-md shadow-blue-700/20"
                    >
                      {isSubmitting ? t('আবেদন জমা হচ্ছে...', 'Submitting...') : t('বিশেষজ্ঞ আবেদন জমা দিন', 'Submit Application')}
                    </Button>
                  </div>
                </form>
              )}

            </div>
          )}

        </div>

      </div>

      {/* ================= RIGHT SIDE: HIGH-QUALITY AGRICULTURAL VISUAL (40% on Desktop) ================= */}
      <div className="hidden lg:relative lg:flex lg:w-[40%] flex-col justify-between overflow-hidden bg-emerald-950 text-white p-8 xl:p-10 select-none">
        
        {/* Background High-Quality Image of Fresh Tomatoes on Plant */}
        <img
          src="https://images.unsplash.com/photo-1592924357228-91a4daadcfea?auto=format&fit=crop&w=1200&q=80"
          alt="Fresh Agricultural Crops"
          className="absolute inset-0 w-full h-full object-cover object-center scale-105"
          loading="lazy"
        />

        {/* Premium Dark Green Subtle Gradient Overlays */}
        <div className="absolute inset-0 bg-gradient-to-t from-emerald-950/95 via-emerald-950/75 to-emerald-900/50 pointer-events-none" />
        <div className="absolute inset-0 bg-slate-950/20 pointer-events-none" />

        {/* Top Header Row with Badge & Circular Close Button */}
        <div className="relative z-10 flex items-center justify-between">
          <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-500/25 border border-emerald-400/40 backdrop-blur-md shadow-xs">
            <Sparkles className="w-3.5 h-3.5 text-emerald-300 animate-pulse" />
            <span className="text-xs font-bold text-emerald-200">
              {t('স্মার্ট কৃষির ডিজিটাল ঠিকানা', 'Digital Agriculture Platform')}
            </span>
          </div>

          {/* Circular Close Button at top-right of image panel */}
          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-full bg-white/20 hover:bg-white/35 text-white flex items-center justify-center backdrop-blur-xs transition-all cursor-pointer border border-white/20 shadow-sm"
            aria-label="Close Modal"
            title={t('বন্ধ করুন', 'Close')}
          >
            <X className="w-4.5 h-4.5" />
          </button>
        </div>

        {/* Bottom Inspiring Agricultural Message & Highlights */}
        <div className="relative z-10 space-y-4 pt-16">
          
          {/* Main Headline & Description */}
          <div className="space-y-2">
            <h4 className="text-2xl font-black text-white tracking-tight leading-snug drop-shadow-sm font-serif">
              “{t('সুস্থ ফসল, সমৃদ্ধ বাংলাদেশ', 'Healthy Crops, Prosperous Bangladesh')}”
            </h4>
            <p className="text-xs text-emerald-100/90 leading-relaxed font-normal">
              {t(
                'কৃষকের পাশে, সমস্যার সমাধানে — স্মার্ট প্রযুক্তি ও অভিজ্ঞ কৃষিবিশেষজ্ঞদের যৌথ পরামর্শে নিশ্চিত হোক ফসলের সঠিক পরিচর্যা।',
                'By the farmer’s side, resolving problems — combining smart technology with experienced agronomists for optimal crop care.'
              )}
            </p>
          </div>

          {/* Three Benefit Points with Green Checkmarks */}
          <div className="space-y-2.5 pt-3 border-t border-emerald-500/30">
            <div className="flex items-center gap-2.5 text-xs text-emerald-200 font-medium">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>{t('ডাটাভিত্তিক আধুনিক কৃষি নির্দেশনা', 'Data-driven modern farming guidance')}</span>
            </div>
            <div className="flex items-center gap-2.5 text-xs text-emerald-200 font-medium">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>{t('সার্টিফাইড কৃষিবিশেষজ্ঞদের পরামর্শ', 'Certified agricultural specialist consultations')}</span>
            </div>
            <div className="flex items-center gap-2.5 text-xs text-emerald-200 font-medium">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>{t('সম্পূর্ণ বাংলা-প্রথম সহজ ইন্টারফেস', 'Intuitive Bangla-first interface')}</span>
            </div>
          </div>

        </div>

      </div>

    </div>
  );
};
