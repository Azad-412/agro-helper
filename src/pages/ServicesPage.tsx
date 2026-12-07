import React, { useState } from 'react';
import { 
  Camera, 
  Sparkles, 
  UserCheck, 
  FileText, 
  HeartHandshake, 
  ShieldCheck, 
  AlertCircle, 
  CheckCircle2, 
  ArrowRight,
  Sprout,
  HelpCircle,
  Clock,
  Mic,
  MessageSquare,
  ChevronRight,
  Stethoscope
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';
import { Button } from '../components/common/Button';
import { PageHeader } from '../components/common/PageHeader';
import { Link, useNavigate } from 'react-router-dom';

export const ServicesPage: React.FC = () => {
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

  const services = [
    {
      id: 'report',
      stepNumBn: '০১',
      stepNumEn: '01',
      icon: Camera,
      titleBn: 'ফসলের সমস্যা জানানোর সুবিধা',
      titleEn: 'Easy Crop Problem Reporting',
      shortBn: 'স্মার্টফোনের ক্যামেরা দিয়ে আক্রান্ত পাতার স্পষ্ট ছবি তুলে এবং সহজে বাংলায় সমস্যা লিখে বা মুখে বলে জানানোর সুযোগ।',
      shortEn: 'Capture clear leaf photos with your smartphone camera and describe symptoms via text or voice recording.',
      badgeBn: 'ধাপ ০১ • সমস্যা ইনপুট',
      badgeEn: 'Step 01 • Input Problem',
      actionLabelBn: 'সমস্যার ছবি জমা দিন',
      actionLabelEn: 'Submit Photo',
      actionType: 'modal',
      featuresBn: [
        'মোবাইল ক্যামেরা দিয়ে দিনের স্বাভাবিক আলোতে একাধিক কোণ থেকে ছবি তোলার গাইড',
        'সহজ বাংলায় তৈরি লক্ষণ নির্বাচনের চেকলিস্ট (পাতার দাগ, কোঁকড়ানো ভাব ইত্যাদি)',
        'ভয়েস মেসেজের মাধ্যমে যেকোনো আঞ্চলিক ভাষায় সমস্যা বর্ণনার পূর্ণ স্বাধীনতা'
      ],
      featuresEn: [
        'Daylight photo capture guide covering leaf top, underside, and entire crop',
        'Simple localized symptom selection checklist (spots, curling, yellowing)',
        'Voice audio input allowing farmers to describe symptoms in their own dialect'
      ]
    },
    {
      id: 'ai-scan',
      stepNumBn: '০২',
      stepNumEn: '02',
      icon: Sparkles,
      titleBn: 'AI প্রাথমিক বিশ্লেষণ',
      titleEn: 'Preliminary AI Screening',
      shortBn: 'হাজারো ক্রপ ডিজিজ ডেটাসেটে প্রশিক্ষিত ডিপ-লার্নিং মডেল কয়েক সেকেন্ডের মধ্যে প্রাথমিক লক্ষণ ও ঝুঁকি স্ক্রিন করে।',
      shortEn: 'Deep-learning pathology models analyze visible lesion patterns and screen preliminary pathogen risks within seconds.',
      badgeBn: 'ধাপ ০২ • তাৎক্ষণিক স্ক্যান',
      badgeEn: 'Step 02 • Instant Screening',
      actionLabelBn: 'স্ক্যানিং ডেমো দেখুন',
      actionLabelEn: 'View Demo Scan',
      actionType: 'modal',
      featuresBn: [
        'মুহূর্তের মধ্যে সম্ভাব্য রোগ লক্ষণ, ছত্রাক বা পোকা-মাকড়ের আক্রমণ শনাক্তকরণ',
        'আক্রান্ত পাতার ক্ষতির তীব্রতা ও আশু বিস্তারের প্রাথমিক সতর্কবার্তা',
        'নিরাপত্তা নির্দেশিকা: এটি প্রাথমিক ডেমো স্ক্রিনিং; ক্ষতিকর ওষুধের ভুল প্রয়োগ রোধে বিশেষজ্ঞ পর্যালোচনা নিশ্চিত করা হয়'
      ],
      featuresEn: [
        'Rapid symptom pattern identification covering fungal, bacterial, or insect damage',
        'Visual risk assessment gauging leaf infection spread and field risk',
        'Safety Notice: Preliminary screening only; certified specialist validation required before chemical spray'
      ]
    },
    {
      id: 'expert-advice',
      stepNumBn: '০৩',
      stepNumEn: '03',
      icon: UserCheck,
      titleBn: 'কৃষি বিশেষজ্ঞের পরামর্শ',
      titleEn: 'Verified Agricultural Guidance',
      shortBn: 'যাচাইকৃত অভিজ্ঞ কৃষিবিদ ও উদ্ভিদ রোগতত্ত্ববিদদের প্রত্যক্ষ পর্যবেক্ষণ, ছবির বিস্তারিত নিরীক্ষা ও চূড়ান্ত সমাধান।',
      shortEn: 'Direct observation, clinical visual review, and validated recommendations by certified agronomic specialists.',
      badgeBn: 'ধাপ ০৩ • বৈজ্ঞানিক সিদ্ধান্ত',
      badgeEn: 'Step 03 • Scientist Validation',
      actionLabelBn: 'বিশেষজ্ঞদের তালিকা দেখুন',
      actionLabelEn: 'View Specialists',
      actionLink: '/experts',
      featuresBn: [
        'এআই রিপোর্ট ও ছবির বাস্তব লক্ষণ গভীরভাবে পরীক্ষা করে শতভাগ নির্ভুল রোগ নির্ণয়',
        'ফসলের সঠিক বয়স ও আবহাওয়ার ওপর ভিত্তি করে সুনির্দিষ্ট সমন্বিত বালাই ব্যবস্থাপনা (IPM)',
        'অপ্রয়োজনীয় বিষাক্ত বালাইনাশকের আর্থিক অপচয় রোধ ও মাটির উর্বরতা সংরক্ষণ'
      ],
      featuresEn: [
        'Ground evidence verification eliminating guesswork and misdiagnosis',
        'Integrated Pest Management (IPM) tailored to local soil and weather patterns',
        'Prevents costly pesticide overuse while safeguarding harvest and soil vigor'
      ]
    },
    {
      id: 'care-plan',
      stepNumBn: '০৪',
      stepNumEn: '04',
      icon: FileText,
      titleBn: 'ফসল পরিচর্যা পরিকল্পনা',
      titleEn: 'Comprehensive Crop Care Plan',
      shortBn: 'অনুমোদিত বালাইনাশকের সঠিক নাম, পানির সাথে মিশ্রণের মাত্রা, স্প্রে করার সময় এবং পরিবেশবান্ধব জৈব প্রতিকারের দিকনির্দেশনা।',
      shortEn: 'Validated care plan containing approved chemical dosages, dilution ratios, spray intervals, and organic alternatives.',
      badgeBn: 'ধাপ ০৪ • অ্যাকশন গাইড',
      badgeEn: 'Step 04 • Action Care Plan',
      actionLabelBn: 'নমুনা পরিচর্যা গাইড',
      actionLabelEn: 'View Sample Plan',
      actionLink: '/how-it-works',
      featuresBn: [
        'প্রতি লিটার পানিতে বালাইনাশক বা ছত্রাকনাশকের সুনির্দিষ্ট মিলি/গ্রাম মাত্রা নির্দেশিকা',
        'বৃষ্টি বা রোদ বিবেচনায় দিনে কোন সময়ে স্প্রে করলে সর্বোত্তম কার্যকারিতা পাওয়া যাবে তার সময়সূচি',
        'সহজলভ্য ভেষজ ও প্রাকৃতিক জৈব দমন পদ্ধতির সমন্বিত সুপারিশ'
      ],
      featuresEn: [
        'Accurate milliliter/gram dosage instructions per liter of pump spray water',
        'Optimal spray timings synchronized with local rain and humidity conditions',
        'Readily available organic and biological remedy alternatives'
      ]
    },
    {
      id: 'followup',
      stepNumBn: '০৫',
      stepNumEn: '05',
      icon: HeartHandshake,
      titleBn: 'পরবর্তী সহায়তা ও ফলো-আপ',
      titleEn: 'Continuous Follow-up Support',
      shortBn: 'ওষুধ প্রয়োগের ৩-৫ দিন পর ফসলের উন্নতি ট্র্যাক করা হয় এবং ক্ষেত পুরোপুরি সুস্থ না হওয়া পর্যন্ত আমরা কৃষকের পাশে থাকি।',
      shortEn: '3-5 day post-spray recovery tracking with ongoing check-ins until your crop achieves complete field recovery.',
      badgeBn: 'ধাপ ০৫ • নিরাময় নিশ্চিতকরণ',
      badgeEn: 'Step 05 • Full Recovery',
      actionLabelBn: 'সহায়তা সেন্টারে যোগাযোগ',
      actionLabelEn: 'Contact Support',
      actionLink: '/contact',
      featuresBn: [
        'ওষুধ স্প্রে করার ৩ দিন পর নোটিফিকেশন পাঠিয়ে আক্রান্ত পাতার সুস্থতা যাচাই',
        'প্রয়োজনে আবহাওয়ার তারতম্য অনুযায়ী দ্বিতীয় ডোজ বা সম্পূরক অনুখাদ্য স্প্রে সুপারিশ',
        'পরবর্তী চাষ মৌসুমে একই রোগ প্রতিরোধে আগাম বীজ শোধন ও পরিচর্যা পরামর্শ'
      ],
      featuresEn: [
        'Automated 3-day post-spray reminder to monitor foliage revitalization',
        'Follow-up dosage recalibration if sudden weather fluctuations occur',
        'Preemptive seed treatment guidelines to safeguard subsequent planting seasons'
      ]
    }
  ];

  return (
    <div className="bg-[#fbfdfa] dark:bg-[#0a1114] text-slate-800 dark:text-slate-100 min-h-screen transition-colors duration-200">
      
      {/* 1. Page Header with Agricultural Gradient & Texture */}
      <PageHeader
        badge={t('কৃষকের পূর্ণাঙ্গ সেবা', 'Our Core Services')}
        badgeIcon={<Sprout className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />}
        title={t('আমাদের সেবা ও পরামর্শ সুবিধা', 'AgroHelper Services & Capabilities')}
        description={t(
          'ফসলের রোগ শনাক্তকরণ থেকে শুরু করে সুস্থ হওয়া পর্যন্ত—প্রান্তিক কৃষকের প্রতিটি পদক্ষেপে বিজ্ঞান ও প্রযুক্তির সমন্বিত সহায়তা।',
          'From initial symptom reporting to full harvest recovery—blending preliminary AI diagnostics with verified agronomist guidance.'
        )}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 md:py-12 space-y-8 sm:space-y-10">
        
        {/* 2. Important Safety Clarification Alert Box */}
        <div className="p-4 sm:p-5 md:p-6 rounded-2xl sm:rounded-3xl bg-amber-500/10 dark:bg-amber-950/25 border border-amber-500/30 dark:border-amber-700/40 text-amber-950 dark:text-amber-200 shadow-2xs backdrop-blur-xs flex flex-col sm:flex-row items-start gap-3.5 sm:gap-4 transition-all">
          <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-2xl bg-amber-500/20 dark:bg-amber-900/50 text-amber-700 dark:text-amber-300 flex items-center justify-center shrink-0 border border-amber-500/30">
            <AlertCircle className="w-5 h-5 sm:w-6 sm:h-6" />
          </div>
          <div className="space-y-1 sm:space-y-1.5">
            <h2 className="font-extrabold text-amber-900 dark:text-amber-300 text-sm sm:text-base flex items-center gap-2">
              <span>{t('জরুরি নিরাপত্তা ও সেবা নীতি', 'Important Safety Clarification')}</span>
              <span className="text-[10px] px-2 py-0.2 rounded-full bg-amber-500/20 text-amber-900 dark:text-amber-300 font-bold border border-amber-500/30">
                {t('নিরাপত্তা বিধান', 'Mandatory Rule')}
              </span>
            </h2>
            <p className="text-xs sm:text-sm text-amber-900/90 dark:text-amber-200/90 leading-relaxed font-normal">
              {t(
                'AgroHelper-এ কৃত্রিম বুদ্ধিমত্তা (AI) শুধুমাত্র প্রাথমিক উপসর্গ স্ক্রিনিং ও দ্রুত তথ্য সংকলন করে। কোনো রোগ বা বালাইয়ের চূড়ান্ত পরিচর্যা পরিকল্পনা ও ওষুধের মাত্রা কখনই এআই এককভাবে অনুমোদন করে না। প্রতিটি চূড়ান্ত পরামর্শ যাচাইকৃত কৃষি বিজ্ঞানী ও উদ্ভিদ রোগতত্ত্ববিদদের সরাসরি পর্যালোচনার পরেই প্রদান করা হয়।',
                'AI algorithms solely provide preliminary symptom screening. Final crop care plans and chemical dosages are never issued by AI alone; they are meticulously reviewed, validated, and signed off by certified agricultural specialists before distribution.'
              )}
            </p>
          </div>
        </div>

        {/* Journey Section Intro */}
        <div className="text-center max-w-2xl mx-auto space-y-1.5 pt-1">
          <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400 uppercase tracking-wider block">
            {t('একটি পূর্ণাঙ্গ সেবাযাত্রা', 'A Connected Service Journey')}
          </span>
          <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white">
            {t('সহজ ৫টি ধাপে আপনার ফসলের পূর্ণ সুরক্ষা', 'Complete Crop Protection in 5 Simple Stages')}
          </h2>
        </div>

        {/* 3. Service Cards Journey (Unified, Balanced & Engaging) */}
        <div className="relative space-y-5 sm:space-y-6">
          
          {services.map((service, idx) => {
            const Icon = service.icon;

            return (
              <div
                key={service.id}
                className="group relative bg-white dark:bg-slate-900/80 rounded-2xl sm:rounded-3xl p-5 sm:p-7 md:p-8 border border-slate-200/90 dark:border-slate-800 hover:border-emerald-400 dark:hover:border-emerald-500/70 shadow-2xs hover:shadow-lg transition-all duration-300"
              >
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
                  
                  {/* Left Column: Number, Badge, Title & Short Summary (5 cols) */}
                  <div className="lg:col-span-5 space-y-3.5">
                    
                    {/* Header with Step Number & Icon */}
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 sm:w-13 sm:h-13 rounded-2xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 flex items-center justify-center font-extrabold text-lg sm:text-xl font-mono shadow-2xs shrink-0 border border-emerald-100 dark:border-emerald-800/60 group-hover:bg-emerald-600 group-hover:text-white transition-colors duration-300">
                        {t(service.stepNumBn, service.stepNumEn)}
                      </div>

                      <div>
                        <span className="text-[10px] sm:text-xs font-bold text-emerald-700 dark:text-emerald-400 uppercase tracking-wider block">
                          {t(service.badgeBn, service.badgeEn)}
                        </span>
                        <h3 className="text-base sm:text-lg md:text-xl font-bold text-slate-900 dark:text-white leading-snug group-hover:text-emerald-700 dark:group-hover:text-emerald-400 transition-colors">
                          {t(service.titleBn, service.titleEn)}
                        </h3>
                      </div>
                    </div>

                    {/* Short Description */}
                    <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed font-normal">
                      {t(service.shortBn, service.shortEn)}
                    </p>

                    {/* Action Button for each card */}
                    <div className="pt-1">
                      {service.actionType === 'modal' ? (
                        <Button
                          variant="secondary"
                          size="sm"
                          onClick={handleReportProblem}
                          icon={<Icon className="w-3.5 h-3.5" />}
                          iconPosition="left"
                        >
                          {t(service.actionLabelBn, service.actionLabelEn)}
                        </Button>
                      ) : (
                        <Link to={service.actionLink || '/'} className="inline-block">
                          <Button
                            variant="secondary"
                            size="sm"
                            icon={<ArrowRight className="w-3.5 h-3.5" />}
                            iconPosition="right"
                          >
                            {t(service.actionLabelBn, service.actionLabelEn)}
                          </Button>
                        </Link>
                      )}
                    </div>
                  </div>

                  {/* Right Column: "আপনি যা যা সেবা পাবেন" Benefit Checklist (7 cols) */}
                  <div className="lg:col-span-7 bg-slate-50/80 dark:bg-slate-800/60 p-4 sm:p-5 md:p-6 rounded-2xl border border-slate-100 dark:border-slate-800 space-y-3">
                    <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider block flex items-center gap-1.5">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                      <span>{t('এই সেবায় আপনি যা যা পাবেন:', 'What You Receive in this Service:')}</span>
                    </span>

                    <ul className="space-y-2.5">
                      {service.featuresBn.map((feat, fIdx) => (
                        <li key={fIdx} className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-700 dark:text-slate-200">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0 mt-1.5" />
                          <span className="leading-relaxed">{t(feat, service.featuresEn[fIdx] || feat)}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                </div>
              </div>
            );
          })}

        </div>

        {/* 5. Bottom Call To Action Banner */}
        <div className="relative overflow-hidden rounded-2xl sm:rounded-3xl bg-gradient-to-r from-emerald-800 via-emerald-900 to-slate-900 dark:from-emerald-950 dark:via-slate-900 dark:to-slate-950 p-6 sm:p-8 md:p-10 text-white shadow-lg border border-emerald-700/30">
          {/* Subtle decorative background watermarks */}
          <div className="absolute -right-8 -bottom-8 w-48 h-48 bg-emerald-500/10 rounded-full blur-2xl pointer-events-none" />
          <div className="absolute right-12 top-1/2 -translate-y-1/2 text-white/5 pointer-events-none hidden md:block">
            <Sprout className="w-40 h-40" />
          </div>

          <div className="relative z-10 max-w-2xl space-y-3 text-center sm:text-left">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 text-emerald-300 border border-white/15 text-xs font-semibold backdrop-blur-xs">
              <Stethoscope className="w-3.5 h-3.5 text-emerald-400" />
              <span>{t('তাৎক্ষণিক ডিজিটাল সেবা', 'Instant Digital Support')}</span>
            </div>

            <h3 className="text-xl sm:text-2xl md:text-3xl font-extrabold text-white tracking-tight">
              {t('আপনার ফসলের সমস্যা রয়েছে?', 'Have an infected crop problem?')}
            </h3>

            <p className="text-xs sm:text-sm text-emerald-100/90 leading-relaxed font-normal">
              {t(
                'আর দেরি না করে এখনই আক্রান্ত পাতার ছবি আপলোড করুন। এআই স্ক্রিনিং ও অভিজ্ঞ কৃষি বিজ্ঞানীদের পরামর্শে ফসল রক্ষা করুন।',
                'Upload photos of infected crop foliage now to receive rapid AI screening and a verified agronomic care plan.'
              )}
            </p>

            <div className="pt-2 sm:pt-3 flex flex-col sm:flex-row items-center gap-3">
              <Button
                variant="amber"
                size="md"
                onClick={handleReportProblem}
                icon={<Camera className="w-4 h-4" />}
                className="w-full sm:w-auto"
              >
                {t('ফসলের সমস্যা জানান', 'Report Crop Problem')}
              </Button>

              <Link to="/how-it-works" className="w-full sm:w-auto">
                <Button
                  variant="outline"
                  size="md"
                  icon={<ArrowRight className="w-4 h-4 text-emerald-300" />}
                  iconPosition="right"
                  className="w-full sm:w-auto bg-white/10 hover:bg-white/20 text-white border-white/20"
                >
                  {t('কার্যপ্রণালী বিস্তারিত দেখুন', 'How It Works')}
                </Button>
              </Link>
            </div>
          </div>
        </div>

      </div>

    </div>
  );
};
