import React, { useState } from 'react';
import { 
  Sparkles, 
  ArrowRight, 
  ShieldCheck, 
  FileText, 
  CheckCircle2, 
  Smartphone, 
  UserPlus, 
  LogIn, 
  Download, 
  MessageSquare,
  Bot
} from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { useAuth } from '../../context/AuthContext';
import { useNavigate } from 'react-router-dom';

interface HeroProps {
  onOpenReportModal: () => void;
  onOpenAuthModal?: (tab?: 'login' | 'register') => void;
}

export const Hero: React.FC<HeroProps> = ({ onOpenReportModal, onOpenAuthModal }) => {
  const { t } = useLanguage();
  const { login, isAuthenticated, user } = useAuth();
  const navigate = useNavigate();
  const [googleLoading, setGoogleLoading] = useState(false);

  const handleRegisterClick = () => {
    if (onOpenAuthModal) {
      onOpenAuthModal('register');
    } else {
      navigate('/register/farmer');
    }
  };

  const handleLoginClick = () => {
    if (onOpenAuthModal) {
      onOpenAuthModal('login');
    } else {
      navigate('/login');
    }
  };

  const handleGoogleLogin = async () => {
    try {
      setGoogleLoading(true);
      // Quick one-click demo login as farmer
      await login('01711000001', 'farmer123');
      navigate('/dashboard/farmer');
    } catch {
      // Fallback open login modal
      if (onOpenAuthModal) onOpenAuthModal('login');
    } finally {
      setGoogleLoading(false);
    }
  };

  return (
    <section className="relative overflow-hidden bg-gradient-to-b from-[#eaf6ee] via-[#f4faf5] to-white dark:from-[#081710] dark:via-[#091512] dark:to-[#0a1114] border-b border-emerald-100/60 dark:border-slate-800 transition-colors duration-200">
      
      {/* Background Soft Ambient Glows */}
      <div className="absolute top-0 left-1/4 -translate-x-1/2 w-[600px] h-[350px] bg-emerald-200/40 dark:bg-emerald-950/20 blur-3xl -z-10 rounded-full pointer-events-none" />
      <div className="absolute bottom-0 right-10 w-96 h-96 bg-lime-200/30 dark:bg-emerald-900/10 blur-3xl -z-10 rounded-full pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 lg:py-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          
          {/* ================= LEFT COLUMN: HERO HEADLINE & ACTIONS (5 cols) ================= */}
          <div className="lg:col-span-5 text-left space-y-4 sm:space-y-5">
            
            {/* Main Headline */}
            <h1 className="text-3xl sm:text-4xl md:text-[40px] lg:text-[42px] font-black text-slate-900 dark:text-white tracking-tight leading-[1.2]">
              {t('কৃষকের সমস্যার স্মার্ট সমাধান', 'Smart Solutions for Farmer Problems')}
            </h1>

            {/* Subtitle */}
            <h2 className="text-base sm:text-lg md:text-xl font-bold text-emerald-800 dark:text-emerald-400 leading-snug">
              {t(
                'Agro Helper - এআই ও বিশেষজ্ঞের সমন্বয়ে আপনার ফসলের যত্ন',
                'Agro Helper - AI & Agronomist Unified Crop Care'
              )}
            </h2>

            {/* Description */}
            <p className="text-xs sm:text-sm md:text-base text-slate-600 dark:text-slate-300 leading-relaxed font-normal">
              {t(
                'ফসলের রোগ শনাক্তকরণ, বিশেষজ্ঞ পরামর্শ, চ্যাটবট সহায়তা, ভয়েস পরামর্শ এবং সম্পূর্ণ যত্ন পরিকল্পনা - সব এক জায়গায়।',
                'Crop disease detection, expert advice, chatbot assistance, voice guidance, and verified care plans - all in one unified place.'
              )}
            </p>

            {/* Action Buttons */}
            {isAuthenticated ? (
              <div className="pt-2">
                <button
                  type="button"
                  onClick={() => navigate(`/dashboard/${user?.role || 'farmer'}`)}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-sm shadow-md shadow-emerald-700/20 transition-all cursor-pointer"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>{t('আমার ড্যাশবোর্ডে যান', 'Go to My Dashboard')}</span>
                  <ArrowRight className="w-4 h-4 ml-1" />
                </button>
              </div>
            ) : (
              <div className="space-y-4 pt-1">
                {/* Two Main Buttons: Register & Login */}
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                  <button
                    type="button"
                    onClick={handleRegisterClick}
                    className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#14532d] hover:bg-[#166534] text-white font-bold text-xs sm:text-sm shadow-md shadow-emerald-950/20 transition-all cursor-pointer"
                  >
                    <UserPlus className="w-4 h-4" />
                    <span>{t('নিবন্ধন করুন', 'Register Now')}</span>
                    <ArrowRight className="w-3.5 h-3.5 ml-0.5" />
                  </button>

                  <button
                    type="button"
                    onClick={handleLoginClick}
                    className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 border border-slate-300 dark:border-slate-600 text-slate-800 dark:text-slate-100 font-bold text-xs sm:text-sm shadow-2xs transition-all cursor-pointer"
                  >
                    <LogIn className="w-4 h-4 text-emerald-700 dark:text-emerald-400" />
                    <span>{t('লগইন করুন', 'Sign In')}</span>
                  </button>
                </div>

                {/* Divider: অথবা দ্রুত লগইন করুন */}
                <div className="relative flex items-center justify-center my-2">
                  <div className="border-t border-slate-300/80 dark:border-slate-700 w-full" />
                  <span className="bg-[#f4faf5] dark:bg-[#091512] px-3 text-[11px] font-semibold text-slate-500 dark:text-slate-400 shrink-0">
                    {t('অথবা দ্রুত লগইন করুন', 'Or Quick Sign In')}
                  </span>
                  <div className="border-t border-slate-300/80 dark:border-slate-700 w-full" />
                </div>

                {/* Google Sign In Button */}
                <button
                  type="button"
                  onClick={handleGoogleLogin}
                  disabled={googleLoading}
                  className="w-full flex items-center justify-center gap-3 px-4 py-2.5 rounded-xl bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 border border-slate-300 dark:border-slate-600 text-slate-700 dark:text-slate-200 font-bold text-xs sm:text-sm shadow-2xs hover:shadow-xs transition-all cursor-pointer"
                >
                  <svg className="w-4 h-4" viewBox="0 0 24 24">
                    <path
                      fill="#4285F4"
                      d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                    />
                    <path
                      fill="#34A853"
                      d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                    />
                    <path
                      fill="#FBBC05"
                      d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                    />
                    <path
                      fill="#EA4335"
                      d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                    />
                  </svg>
                  <span>
                    {googleLoading
                      ? t('লগইন হচ্ছে...', 'Logging in...')
                      : t('Google দিয়ে লগইন করুন', 'Continue with Google')}
                  </span>
                </button>
              </div>
            )}
          </div>

          {/* ================= CENTER & RIGHT: FARMER & 3 PIPELINE CARDS (7 cols) ================= */}
          <div className="lg:col-span-7 relative">
            
            {/* Top Right Decorative Quote: "সুস্থ ফসল সমৃদ্ধ বাংলাদেশ" */}
            <div className="flex justify-end mb-3">
              <div className="relative inline-flex items-center gap-2 px-4 py-2 rounded-2xl bg-gradient-to-r from-[#0d2818] to-[#143d23] text-white shadow-lg border border-emerald-600/40 transform -rotate-1 hover:rotate-0 transition-transform">
                <span className="text-emerald-400 font-serif text-lg leading-none">“</span>
                <span className="text-xs sm:text-sm font-extrabold tracking-wide text-emerald-100 font-serif italic">
                  {t('সুস্থ ফসল সমৃদ্ধ বাংলাদেশ', 'Healthy Crops, Prosperous Bangladesh')}
                </span>
                <span className="text-emerald-400 font-serif text-lg leading-none">”</span>
                <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse ml-1" />
              </div>
            </div>

            {/* Main Visual Layout: Farmer in Center with Chat Bubble + Right 3-Step Flow */}
            <div className="relative grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
              
              {/* Farmer Center Photo with Chat Bubble (6 cols) */}
              <div className="md:col-span-6 relative flex flex-col items-center">
                
                {/* Farmer Image Container */}
                <div className="relative w-full max-w-[280px] sm:max-w-[320px] rounded-3xl overflow-hidden shadow-xl border-4 border-white dark:border-slate-800 bg-emerald-100 dark:bg-slate-800">
                  <img
                    src="https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?auto=format&fit=crop&w=800&q=80"
                    alt="Bangladeshi Farmer in Field"
                    className="w-full h-72 sm:h-80 object-cover object-top hover:scale-105 transition-transform duration-500"
                    loading="eager"
                  />
                  {/* Subtle Gradient Overlay */}
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/60 via-transparent to-transparent pointer-events-none" />
                </div>

                {/* Floating Chat Bubble from Agro Helper */}
                <div className="absolute -top-3 left-0 sm:-left-4 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md p-3 rounded-2xl rounded-bl-xs shadow-xl border border-emerald-200/80 dark:border-emerald-700/60 max-w-[210px] sm:max-w-[230px] z-20 text-left animate-bounce-subtle">
                  <div className="flex items-center gap-1.5 mb-1">
                    <div className="w-4 h-4 rounded-full bg-emerald-600 text-white flex items-center justify-center text-[9px] font-bold">
                      🌱
                    </div>
                    <span className="text-[11px] font-bold text-emerald-900 dark:text-emerald-300">
                      Agro Helper
                    </span>
                  </div>
                  <p className="text-[11px] font-medium text-slate-700 dark:text-slate-200 leading-snug">
                    {t(
                      'আপনার ফসলের কি সমস্যা? আমাকে ছবি পাঠান, আমি সাহায্য করব।',
                      'What problem with your crop? Send me a photo, I will help.'
                    )}
                  </p>
                  <div className="flex items-center gap-1 mt-1 text-slate-400">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping" />
                    <span className="text-[10px] font-mono text-emerald-600 dark:text-emerald-400 font-bold">
                      • • •
                    </span>
                  </div>
                </div>
              </div>

              {/* Right Column: 3 Connected Workflow Cards (6 cols) */}
              <div className="md:col-span-6 space-y-2.5">
                
                {/* 1. Step 1: AI বিশ্লেষণ */}
                <div className="bg-white dark:bg-slate-900/90 rounded-2xl p-3 border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-md transition-shadow">
                  <div className="flex items-center gap-3">
                    <img
                      src="https://images.unsplash.com/photo-1592924357228-91a4daadcfea?auto=format&fit=crop&w=120&q=80"
                      alt="Crop Leaf"
                      className="w-12 h-12 rounded-xl object-cover shrink-0 border border-slate-200 dark:border-slate-700"
                    />
                    <div className="flex-1 min-w-0 text-left">
                      <span className="inline-block px-2 py-0.5 rounded-md bg-rose-600 text-white text-[10px] font-bold">
                        {t('AI বিশ্লেষণ', 'AI Analysis')}
                      </span>
                      <p className="text-xs font-bold text-slate-900 dark:text-white truncate mt-0.5">
                        {t('সম্ভাব্য রোগ শনাক্ত হয়েছে', 'Probable Disease Detected')}
                      </p>
                      {/* Progress Bar */}
                      <div className="mt-1 flex items-center gap-2">
                        <div className="flex-1 bg-slate-100 dark:bg-slate-800 rounded-full h-1.5 overflow-hidden">
                          <div className="bg-emerald-500 h-1.5 rounded-full w-[70%]" />
                        </div>
                        <span className="text-[10px] text-slate-500 dark:text-slate-400 font-mono">
                          {t('বিশ্লেষণ চলছে... ৭০%', 'Scanning... 70%')}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Arrow Connector */}
                <div className="flex justify-center -my-1 text-emerald-600 dark:text-emerald-400">
                  <span className="text-sm font-bold">↓</span>
                </div>

                {/* 2. Step 2: বিশেষজ্ঞ পর্যালোচনা */}
                <div className="bg-white dark:bg-slate-900/90 rounded-2xl p-3 border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-md transition-shadow">
                  <div className="flex items-center gap-3">
                    <img
                      src="https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&w=120&q=80"
                      alt="Agronomist Specialist"
                      className="w-12 h-12 rounded-xl object-cover shrink-0 border border-slate-200 dark:border-slate-700"
                    />
                    <div className="flex-1 min-w-0 text-left">
                      <span className="inline-block px-2 py-0.5 rounded-md bg-blue-600 text-white text-[10px] font-bold">
                        {t('বিশেষজ্ঞ পর্যালোচনা', 'Expert Review')}
                      </span>
                      <p className="text-xs font-bold text-slate-900 dark:text-white truncate mt-0.5">
                        {t('বিশেষজ্ঞ পরামর্শ দিচ্ছেন', 'Agronomist Advising')}
                      </p>
                      {/* Progress Bar */}
                      <div className="mt-1 flex items-center gap-2">
                        <div className="flex-1 bg-slate-100 dark:bg-slate-800 rounded-full h-1.5 overflow-hidden">
                          <div className="bg-blue-500 h-1.5 rounded-full w-[100%]" />
                        </div>
                        <span className="text-[10px] text-slate-500 dark:text-slate-400 font-mono">
                          {t('চলছে... ১০০%', 'Active... 100%')}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Arrow Connector */}
                <div className="flex justify-center -my-1 text-emerald-600 dark:text-emerald-400">
                  <span className="text-sm font-bold">↓</span>
                </div>

                {/* 3. Step 3: চূড়ান্ত সমাধান (PDF) */}
                <div className="bg-white dark:bg-slate-900/90 rounded-2xl p-3 border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-md transition-shadow">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 flex items-center justify-center shrink-0 border border-emerald-100 dark:border-emerald-800">
                      <FileText className="w-6 h-6" />
                    </div>
                    <div className="flex-1 min-w-0 text-left">
                      <span className="inline-block px-2 py-0.5 rounded-md bg-emerald-700 text-white text-[10px] font-bold">
                        {t('চূড়ান্ত সমাধান', 'Final Care Plan')}
                      </span>
                      <p className="text-xs font-bold text-slate-900 dark:text-white truncate mt-0.5">
                        {t('আপনার ফসলের যত্ন পরিকল্পনা প্রস্তুত', 'Crop Care Plan Ready')}
                      </p>
                      <button
                        type="button"
                        onClick={onOpenReportModal}
                        className="mt-1.5 inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-[11px] font-bold transition-colors cursor-pointer shadow-2xs"
                      >
                        <Download className="w-3 h-3" />
                        <span>{t('PDF ডাউনলোড', 'Download PDF')}</span>
                      </button>
                    </div>
                  </div>
                </div>

              </div>

            </div>
          </div>

        </div>
      </div>
    </section>
  );
};
