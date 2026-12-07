import React from 'react';
import { 
  Sprout, 
  Target, 
  Eye, 
  Award, 
  Users, 
  HeartHandshake, 
  ShieldCheck, 
  CheckCircle2, 
  TrendingUp, 
  MapPin, 
  ShieldAlert 
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { PageHeader } from '../components/common/PageHeader';
import { Link } from 'react-router-dom';
import { Button } from '../components/common/Button';

export const AboutPage: React.FC = () => {
  const { t } = useLanguage();

  const values = [
    {
      icon: ShieldCheck,
      titleBn: '১০০% যাচাইকৃত পরামর্শ',
      titleEn: '100% Verified Counsel',
      descBn: 'কোনো অনুমানমূলক চিকিৎসাপত্র নয়। প্রতিটি ফসল পরিচর্যা পরিকল্পনা সার্টিফাইড কৃষিবিদদের দ্বারা অনুমোদিত।',
      descEn: 'Zero speculative prescriptions. Every care plan is validated by certified agronomists before distribution.'
    },
    {
      icon: Sprout,
      titleBn: 'বাংলা-প্রথম ইন্টারফেস',
      titleEn: 'Bangla-First Platform',
      descBn: 'বাংলাদেশের প্রান্তিক কৃষকদের সুবিধার্থে সহজ বাংলা ভাষা এবং চিত্রভিত্তিক উপস্থাপনা।',
      descEn: 'Simplified Bangla terminology, natural workflows, and visual icons tailored for rural growers.'
    },
    {
      icon: HeartHandshake,
      titleBn: 'সার্বক্ষণিক কৃষক সহায়তা',
      titleEn: 'Continuous Farmer Support',
      descBn: 'ওষুধ প্রয়োগের পর ৩-৫ দিন ফলো-আপ নোটিফিকেশন এবং সুস্থ না হওয়া পর্যন্ত পাশে থাকা।',
      descEn: 'Post-application recovery monitoring and continuous check-ins until complete harvest revitalization.'
    },
    {
      icon: Target,
      titleBn: 'সঠিক মাত্রার বালাই ব্যবস্থাপনা',
      titleEn: 'Targeted Integrated Pest Care',
      descBn: 'অপ্রয়োজনীয় রাসায়নিক বালাইনাশক কমিয়ে সমন্বিত জৈব বালাই ব্যবস্থাপনাকে (IPM) উৎসাহিত করা।',
      descEn: 'Curbs indiscriminate pesticide misuse by promoting balanced Integrated Pest Management practices.'
    }
  ];

  return (
    <div className="bg-[#fcfdfa] dark:bg-[#0a1114] min-h-screen transition-colors duration-200">
      
      {/* Unified Page Header */}
      <PageHeader
        badge={t('আমাদের গল্প ও রূপকল্প', 'Our Story & Vision')}
        badgeIcon={<Sprout className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />}
        title={t('বাংলাদেশের কৃষকের পাশে বিজ্ঞান ও প্রযুক্তির সেতুবন্ধন', 'Bridging Science & Technology for Bangladeshi Farmers')}
        description={t(
          'AgroHelper-এর যাত্রা শুরু হয়েছে একটি সহজ কিন্তু অত্যন্ত শক্তিশালী লক্ষ্য নিয়ে—মাঠের প্রতিটি কৃষক যেন সঠিক সময়ে ফসলের রোগের নির্ভুল সমাধান পান এবং অপচিকিৎসা থেকে মুক্তি পান।',
          'AgroHelper is driven by a singular mission: ensuring every rural farmer receives rapid, science-backed agricultural counsel right from their fields.'
        )}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 md:py-16 space-y-10 sm:space-y-14">
        
        {/* Mission & Vision Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8">
          <div className="p-6 sm:p-8 rounded-2xl sm:rounded-3xl bg-emerald-50/60 dark:bg-emerald-950/30 border border-emerald-100 dark:border-emerald-800/60 space-y-3 sm:space-y-4 shadow-2xs">
            <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-2xl bg-emerald-600 text-white flex items-center justify-center shadow-xs">
              <Target className="w-5 h-5 sm:w-6 sm:h-6" />
            </div>
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
              {t('আমাদের লক্ষ্য (Our Mission)', 'Our Mission')}
            </h2>
            <p className="text-slate-600 dark:text-slate-300 text-xs sm:text-sm leading-relaxed font-normal">
              {t(
                'উন্নত প্রযুক্তি ও দেশের অভিজ্ঞ কৃষিবিজ্ঞানীদের সহযোগিতায় প্রতিটি ফসলের রোগবালাইয়ের ক্ষতি ন্যূনতম মাত্রায় নামিয়ে আনা, অপ্রয়োজনীয় কীটনাশক ব্যবহার রোধ করা এবং কৃষকের উৎপাদন খরচ হ্রাস করা।',
                'Minimizing crop loss and pesticide misapplication by equipping grassroots growers with rapid algorithmic triage coupled with verified agronomic expertise.'
              )}
            </p>
          </div>

          <div className="p-6 sm:p-8 rounded-2xl sm:rounded-3xl bg-blue-50/60 dark:bg-blue-950/30 border border-blue-100 dark:border-blue-800/60 space-y-3 sm:space-y-4 shadow-2xs">
            <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-2xl bg-blue-600 text-white flex items-center justify-center shadow-xs">
              <Eye className="w-5 h-5 sm:w-6 sm:h-6" />
            </div>
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
              {t('আমাদের দৃষ্টিভঙ্গি (Our Vision)', 'Our Vision')}
            </h2>
            <p className="text-slate-600 dark:text-slate-300 text-xs sm:text-sm leading-relaxed font-normal">
              {t(
                'বাংলাদেশের প্রতিটি প্রান্তে প্রতিটি কৃষকের হাতের স্মার্টফোনকে একটি স্বয়ংসম্পূর্ণ ডিজিটাল কৃষি পরামর্শ কেন্দ্রে রূপান্তর করা, যাতে একটি সুস্থ ফসল সমৃদ্ধ বাংলাদেশ গড়ে ওঠে।',
                'Transforming every rural mobile device into an accessible digital agricultural clinic, fostering a resilient, food-secure Bangladesh.'
              )}
            </p>
          </div>
        </div>

        {/* Core Values 4-Card Grid */}
        <div className="space-y-6">
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
              {t('আমাদের মূল স্তম্ভ ও অঙ্গীকার', 'Our Core Pillars & Values')}
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
              {t('যে মূল নীতিগুলোর ওপর ভিত্তি করে AgroHelper প্ল্যাটফর্ম নির্মিত হয়েছে', 'The foundational tenets guiding AgroHelper’s continuous evolution')}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-6">
            {values.map((val, idx) => {
              const Icon = val.icon;

              return (
                <div
                  key={idx}
                  className="bg-white dark:bg-slate-900/80 p-5 sm:p-6 rounded-2xl border border-slate-200/90 dark:border-slate-800 shadow-2xs space-y-3 flex flex-col justify-between"
                >
                  <div>
                    <div className="w-10 h-10 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 flex items-center justify-center mb-3 border border-emerald-100/60 dark:border-emerald-800/60">
                      <Icon className="w-5 h-5" />
                    </div>
                    <h3 className="font-bold text-slate-900 dark:text-white text-sm sm:text-base mb-1.5">
                      {t(val.titleBn, val.titleEn)}
                    </h3>
                    <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed font-normal">
                      {t(val.descBn, val.descEn)}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Call to Action Banner */}
        <div className="p-6 sm:p-8 rounded-2xl sm:rounded-3xl bg-slate-900 dark:bg-slate-950 text-white flex flex-col sm:flex-row items-center justify-between gap-6 shadow-md border border-slate-800">
          <div className="space-y-1 text-center sm:text-left">
            <h3 className="text-lg sm:text-xl font-bold">
              {t('আমাদের সাথে যুক্ত হতে চান?', 'Want to collaborate or partner with us?')}
            </h3>
            <p className="text-xs text-slate-400">
              {t('কৃষিবিদ, গবেষক বা প্রাতিষ্ঠানিক অংশীদার হিসেবে আমাদের সাথে কাজ করতে যোগাযোগ করুন।', 'Join our network as an agronomic researcher, extension worker, or institutional partner.')}
            </p>
          </div>
          <Link to="/contact" className="shrink-0 w-full sm:w-auto">
            <Button variant="primary" size="md" className="w-full sm:w-auto">
              {t('যোগাযোগ করুন', 'Contact Us')}
            </Button>
          </Link>
        </div>

      </div>

    </div>
  );
};
