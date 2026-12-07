import React, { useState } from 'react';
import { 
  UserCheck, 
  Sprout, 
  Camera, 
  Sparkles, 
  FileText, 
  HeartHandshake, 
  ShieldCheck, 
  CheckCircle2, 
  ArrowRight, 
  AlertTriangle,
  LogIn,
  Layers,
  HelpCircle
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';
import { Button } from '../components/common/Button';
import { PageHeader } from '../components/common/PageHeader';
import { Link, useNavigate } from 'react-router-dom';

export const HowItWorksPage: React.FC = () => {
  const { t } = useLanguage();
  const { isAuthenticated, user } = useAuth();
  const navigate = useNavigate();

  const handleReportProblem = () => {
    if (typeof sessionStorage !== 'undefined') {
      sessionStorage.setItem('agrohelper_login_redirect', '/dashboard/farmer/diagnosis/new');
    }
    if (isAuthenticated && user?.role === 'farmer') {
      navigate('/dashboard/farmer/diagnosis/new');
    } else if (isAuthenticated && user?.role !== 'farmer') {
      navigate('/dashboard/farmer/diagnosis/new');
    } else {
      navigate('/login', { state: { from: { pathname: '/dashboard/farmer/diagnosis/new' } } });
    }
  };

  const steps = [
    {
      num: '১',
      numEn: '1',
      titleBn: 'নিবন্ধন বা লগইন করুন',
      titleEn: 'Register or Sign In',
      subtitleBn: 'সহজ ও দ্রুত অ্যাকাউন্ট তৈরি',
      subtitleEn: 'Quick & Frictionless Access',
      descBn: 'কোনো জাতীয় পরিচয়পত্র বা জটিল কাগজপত্র ছাড়াই শুধু নাম, মোবাইল নম্বর ও এলাকা দিয়ে এক ক্লিকে নিবন্ধন সম্পন্ন করুন।',
      descEn: 'Register in under a minute with just your name, phone number, and location. No NID or documentation required.',
      icon: LogIn,
      badgeColor: 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800'
    },
    {
      num: '২',
      numEn: '2',
      titleBn: 'ফসল নির্বাচন করুন',
      titleEn: 'Select Your Crop',
      subtitleBn: 'ধান, টমেটো, আলু সহ ৮+ প্রধান ফসল',
      subtitleEn: 'Rice, Tomato, Potato & 8+ Varieties',
      descBn: 'আক্রান্ত খেতের ফসলটি তালিকা থেকে বেছে নিন। জাত ও চাষের মৌসুমের ওপর ভিত্তি করে সুনির্দিষ্ট রোগের তালিকা পাওয়া যাবে।',
      descEn: 'Pick the affected crop from the visual selector to load tailored disease patterns and regional seasonal profiles.',
      icon: Sprout,
      badgeColor: 'bg-teal-100 dark:bg-teal-950/60 text-teal-800 dark:text-teal-300 border-teal-200 dark:border-teal-800'
    },
    {
      num: '৩',
      numEn: '3',
      titleBn: 'সমস্যার তথ্য ও ছবি দিন',
      titleEn: 'Describe Problem & Submit Photo',
      subtitleBn: 'দিনের স্বাভাবিক আলোতে স্পষ্ট ছবি আপলোড',
      subtitleEn: 'Clear Daylight Leaf Photos',
      descBn: 'পাতার আক্রান্ত অংশের ছবি তুলুন। পাতার দাগ, কোঁকড়ানো ভাব বা শুকিয়ে যাওয়ার লক্ষণগুলো সহজ চেকলিস্ট থেকে নির্বাচন করুন।',
      descEn: 'Capture close-up photos of damaged foliage. Pick matching visible signs from our farmer-friendly symptom checklist.',
      icon: Camera,
      badgeColor: 'bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 border-amber-200 dark:border-amber-800'
    },
    {
      num: '৪',
      numEn: '4',
      titleBn: 'AI প্রাথমিক বিশ্লেষণ',
      titleEn: 'Preliminary AI Screening',
      subtitleBn: 'তাৎক্ষণিক লক্ষণ স্ক্রিনিং (ডেমো উদাহরণ)',
      subtitleEn: 'Instant Symptom Pattern Match',
      descBn: 'কৃত্রিম বুদ্ধিমত্তা মুহূর্তের মধ্যে ছবির লক্ষণ পরীক্ষা করে সম্ভাব্য রোগ ও তার তীব্রতা নির্দেশ করে (এটি কেবল প্রাথমিক স্ক্রিনিং)।',
      descEn: 'Machine learning instantly matches visible leaf lesion patterns against known pathogen libraries as a preliminary advisory.',
      icon: Sparkles,
      badgeColor: 'bg-purple-100 dark:bg-purple-950/60 text-purple-800 dark:text-purple-300 border-purple-200 dark:border-purple-800',
      isWarning: true
    },
    {
      num: '৫',
      numEn: '5',
      titleBn: 'বিশেষজ্ঞের পরামর্শ',
      titleEn: 'Verified Expert Consultation',
      subtitleBn: 'যাচাইকৃত কৃষি বিজ্ঞানীর প্রত্যক্ষ পর্যবেক্ষণ',
      subtitleEn: 'Direct Certified Agronomist Review',
      descBn: 'এআই রিপোর্টটি অভিজ্ঞ উদ্ভিদ রোগতত্ত্ববিদ ও কৃষিবিদরা পর্যালোচনা করেন এবং মাটির ধরন ও আবহাওয়া অনুযায়ী পরামর্শ চূড়ান্ত করেন।',
      descEn: 'Certified plant pathologists review ground evidence, confirming diagnosis and formulating safe treatment steps.',
      icon: UserCheck,
      badgeColor: 'bg-blue-100 dark:bg-blue-950/60 text-blue-800 dark:text-blue-300 border-blue-200 dark:border-blue-800'
    },
    {
      num: '৬',
      numEn: '6',
      titleBn: 'ফসল পরিচর্যা পরিকল্পনা ও পরবর্তী সহায়তা',
      titleEn: 'Care Plan & Continuous Follow-up',
      subtitleBn: 'নিরাময় না হওয়া পর্যন্ত সার্বক্ষণিক পাশে',
      subtitleEn: 'Action Steps & Recovery Tracking',
      descBn: 'অনুমোদিত বালাইনাশকের ব্র্যান্ড, সঠিক মাত্রা ও স্প্রে করার নির্দেশিকা পান। ৩-৫ দিন পর ফলো-আপ নোটিফিকেশনে সুস্থতা যাচাই করা হয়।',
      descEn: 'Receive actionable care plans with exact dosage and spray timings. Automated 3-5 day check-ins track plot vigor until full harvest.',
      icon: HeartHandshake,
      badgeColor: 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800'
    }
  ];

  return (
    <div className="bg-[#fcfdfa] dark:bg-[#0a1114] text-slate-800 dark:text-slate-100 min-h-screen transition-colors duration-200">
      
      {/* Unified Page Header */}
      <PageHeader
        badge={t('সহজ ও বৈজ্ঞানিক প্রক্রিয়া', 'Step-by-Step Workflow')}
        badgeIcon={<HelpCircle className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />}
        title={t('AgroHelper কীভাবে কাজ করে?', 'How AgroHelper Works')}
        description={t(
          'কৃষক থেকে বিজ্ঞানী—একটি সহজ, ডিজিটাল ও বৈজ্ঞানিক সেতুবন্ধন। মাঠের যেকোনো রোগবালাই সমস্যা থেকে নিরাময় পাওয়ার পূর্ণ রূপরেখা।',
          'A seamless, safe bridge between rural growers and certified agronomic specialists from diagnosis to recovery.'
        )}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 md:py-12 space-y-8 sm:space-y-10">
        
        {/* 6 Sequential Step Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
          {steps.map((st) => {
            const Icon = st.icon;

            return (
              <div
                key={st.num}
                className={`p-6 sm:p-7 rounded-2xl sm:rounded-3xl border transition-all duration-300 shadow-2xs hover:shadow-lg flex flex-col justify-between h-full hover:-translate-y-0.5 ${
                  st.isWarning
                    ? 'bg-amber-50/40 dark:bg-amber-950/20 border-amber-200 dark:border-amber-800/60 hover:border-amber-300 dark:hover:border-amber-700'
                    : 'bg-white dark:bg-slate-900/80 border-slate-200/90 dark:border-slate-800 hover:border-emerald-300 dark:hover:border-emerald-500'
                }`}
              >
                <div>
                  {/* Step Top Bar */}
                  <div className="flex items-center justify-between mb-4">
                    <span className="w-9 h-9 sm:w-10 sm:h-10 rounded-2xl bg-emerald-600 text-white font-extrabold text-sm sm:text-base flex items-center justify-center font-mono shadow-sm">
                      {st.num}
                    </span>
                    <span className={`text-[10px] sm:text-xs font-bold px-2.5 py-0.5 rounded-full border ${st.badgeColor}`}>
                      {t(st.subtitleBn, st.subtitleEn)}
                    </span>
                  </div>

                  {/* Title & Icon Header */}
                  <div className="flex items-center gap-3 mb-2.5">
                    <div className="w-9 h-9 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 flex items-center justify-center shrink-0">
                      <Icon className="w-4 h-4 sm:w-5 sm:h-5 text-emerald-700 dark:text-emerald-400" />
                    </div>
                    <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white leading-snug">
                      {t(st.titleBn, st.titleEn)}
                    </h3>
                  </div>

                  {/* Description */}
                  <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed font-normal">
                    {t(st.descBn, st.descEn)}
                  </p>
                </div>

                {/* Footer Note */}
                {st.isWarning && (
                  <div className="mt-4 pt-3 border-t border-amber-200/60 dark:border-amber-800/60 flex items-center gap-1.5 text-[11px] text-amber-800 dark:text-amber-300 font-medium">
                    <AlertTriangle className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0" />
                    <span>{t('প্রাথমিক ডেমো স্ক্রিনিং; চূড়ান্ত অনুমোদনের জন্য বিশেষজ্ঞ আবশ্যক।', 'Preliminary demo check; agronomist validation required.')}</span>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Visual Workflow Infographic Box */}
        <div className="p-6 sm:p-8 rounded-2xl sm:rounded-3xl bg-white dark:bg-slate-900/80 border border-slate-200/90 dark:border-slate-800 shadow-2xs space-y-6">
          <div className="max-w-2xl mx-auto text-center space-y-2">
            <h3 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white">
              {t('দ্বিমুখী সুরক্ষা নীতি (Two-Tier Crop Safety Framework)', 'Two-Tier Crop Safety Framework')}
            </h3>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300">
              {t(
                'কেন AgroHelper একক এআই সিদ্ধান্তের উপর নির্ভর না করে এআই এবং মানুষের সমন্বিত পদ্ধতি অনুসরণ করে?',
                'Why AgroHelper mandates verified agronomist oversight rather than automated guesswork.'
              )}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="p-5 sm:p-6 rounded-2xl bg-amber-50/70 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-800/60 space-y-2.5">
              <div className="flex items-center gap-2 text-amber-900 dark:text-amber-300 font-bold text-sm">
                <Sparkles className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                <span>{t('স্তর ১: AI প্রাথমিক স্ক্রিনিং', 'Tier 1: AI Screening')}</span>
              </div>
              <p className="text-xs text-amber-900/90 dark:text-amber-200/90 leading-relaxed font-normal">
                {t(
                  'মুহূর্তের মধ্যে ছবির প্যাটার্ন যাচাই করে প্রাথমিক ঝুঁকি চিহ্নিত করে। তবে আবহাওয়া, মাটির পুষ্টি ও স্থানীয় জাতের বৈচিত্র্যের কারণে এককভাবে বালাইনাশকের প্রেসক্রিপশন প্রদান করা ঝুঁকিপূর্ণ।',
                  'Instant visual matching detects anomaly patterns. However, local weather, soil, and regional crop varieties mean AI alone must never dictate chemical regimens.'
                )}
              </p>
            </div>

            <div className="p-5 sm:p-6 rounded-2xl bg-emerald-50/70 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-800/60 space-y-2.5">
              <div className="flex items-center gap-2 text-emerald-900 dark:text-emerald-300 font-bold text-sm">
                <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                <span>{t('স্তর ২: অনুমোদিত কৃষি বিশেষজ্ঞের চূড়ান্ত সিদ্ধান্ত', 'Tier 2: Agronomist Validation')}</span>
              </div>
              <p className="text-xs text-emerald-900/90 dark:text-emerald-200/90 leading-relaxed font-normal">
                {t(
                  'অভিজ্ঞ কৃষিবিদ এআই-এর লক্ষণ যাচাই করেন এবং সঠিক বালাইনাশকের অনুমোদিত মাত্রা, বিকল্প জৈব প্রতিকার ও প্রয়োগের সঠিক সময় নির্ধারণ করেন।',
                  'Certified agronomists scrutinize ground evidence, calibrate exact spray dosages, specify safety intervals, and promote organic alternatives.'
                )}
              </p>
            </div>
          </div>
        </div>

        {/* Action Prompt */}
        <div className="p-6 sm:p-8 rounded-2xl sm:rounded-3xl bg-gradient-to-r from-emerald-800 to-teal-900 dark:from-emerald-950 dark:to-slate-900 text-white flex flex-col sm:flex-row items-center justify-between gap-6 shadow-md border border-emerald-700/30">
          <div className="space-y-1 text-center sm:text-left">
            <h3 className="text-xl sm:text-2xl font-bold">
              {t('প্রক্রিয়াটি নিজে পরীক্ষা করে দেখুন', 'Experience the Consultation Workflow')}
            </h3>
            <p className="text-xs sm:text-sm text-emerald-100">
              {t('কোনো খরচ ছাড়াই আপনার ফসলের সমস্যার ডেমো লক্ষণ জমা দিন।', 'Submit a sample crop problem to preview the complete consultation flow.')}
            </p>
          </div>
          <Button
            variant="primary"
            size="md"
            onClick={handleReportProblem}
            className="w-full sm:w-auto bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold border-emerald-400 shrink-0"
          >
            {t('ফসলের সমস্যা জানান', 'Report Crop Problem')}
          </Button>
        </div>

      </div>

    </div>
  );
};
