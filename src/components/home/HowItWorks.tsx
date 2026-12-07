import React from 'react';
import { 
  Sprout, 
  Camera, 
  Sparkles, 
  UserCheck, 
  ArrowRight
} from 'lucide-react';
import { SectionHeading } from '../common/SectionHeading';
import { useLanguage } from '../../context/LanguageContext';
import { Button } from '../common/Button';
import { Link } from 'react-router-dom';

export const HowItWorks: React.FC = () => {
  const { t } = useLanguage();

  const steps = [
    {
      num: '০১',
      titleBn: 'ফসল নির্বাচন করুন',
      titleEn: 'Select Your Crop',
      shortDescBn: 'আপনার আক্রান্ত ফসল (যেমন: ধান, আলু বা টমেটো) সমর্থিত তালিকা থেকে সহজেই বেছে নিন।',
      shortDescEn: 'Select your crop (e.g. Rice, Potato, or Tomato) directly from our supported catalog.',
      icon: Sprout
    },
    {
      num: '০২',
      titleBn: 'সমস্যা ও ছবি জমা দিন',
      titleEn: 'Submit Problem & Photo',
      shortDescBn: 'আক্রান্ত পাতার স্পষ্ট দিনের আলোর ছবি তুলুন এবং বাংলায় সমস্যার বিবরণ যোগ করুন।',
      shortDescEn: 'Take clear photos of the infected crop leaf in daylight and describe the symptoms.',
      icon: Camera
    },
    {
      num: '০৩',
      titleBn: 'AI প্রাথমিক বিশ্লেষণ',
      titleEn: 'AI Preliminary Analysis',
      shortDescBn: 'মুহূর্তের মধ্যে সম্ভাব্য রোগ, লক্ষণ ও প্রাথমিক ঝুঁকি স্ক্যান করে প্রাথমিক ফলাফল তৈরি হবে।',
      shortDescEn: 'Within seconds, machine learning identifies symptom patterns and preliminary risk flags.',
      icon: Sparkles
    },
    {
      num: '০৪',
      titleBn: 'বিশেষজ্ঞের পরামর্শ পান',
      titleEn: 'Receive Verified Advice',
      shortDescBn: 'যাচাইকৃত কৃষিবিদ এআই রিপোর্ট যাচাই করে নির্ভরযোগ্য পরিচর্যা পরিকল্পনা ও পরামর্শ দেবেন।',
      shortDescEn: 'Verified agricultural scientists validate findings and issue an official care plan and advice.',
      icon: UserCheck
    }
  ];

  return (
    <section 
      id="how-it-works" 
      className="pt-6 sm:pt-7 md:pt-8 lg:pt-9 pb-8 sm:pb-9 md:pb-11 bg-white dark:bg-[#0a1114] border-b border-slate-100 dark:border-slate-800/80 scroll-mt-12 transition-colors duration-200"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Heading - Clean start without the 'সহজ ৪টি ধাপ' badge */}
        <SectionHeading
          title={t('AgroHelper কীভাবে কাজ করে?', 'How Does AgroHelper Work?')}
          description={t(
            'কৃষক ও বিজ্ঞানীদের সেতুবন্ধন—যেখানে আধুনিক প্রযুক্তি ও অভিজ্ঞ কৃষিবিদের যৌথ সমন্বয়ে নিশ্চিত হয় ফসলের সর্বোত্তম যত্ন।',
            'Bridging farmers and agricultural scientists—combining instant preliminary AI diagnostics with certified agronomist care plans.'
          )}
          className="mb-6 sm:mb-7 md:mb-8"
        />

        {/* 4 Step Cards - Visually Equal & Consistent Across All 4 Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-6">
          {steps.map((step) => {
            const Icon = step.icon;

            return (
              <Link
                key={step.num}
                to="/how-it-works"
                className="group bg-white dark:bg-slate-900/80 hover:bg-slate-50/70 dark:hover:bg-slate-800/80 rounded-2xl sm:rounded-3xl p-5 sm:p-6 lg:p-7 border border-slate-200/90 dark:border-slate-800 hover:border-emerald-400 dark:hover:border-emerald-500 shadow-2xs hover:shadow-md transition-all duration-300 flex flex-col justify-between h-full hover:-translate-y-1 cursor-pointer"
              >
                <div>
                  {/* Step Top Bar: Icon Container & Number */}
                  <div className="flex items-center justify-between mb-4">
                    <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-2xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 flex items-center justify-center group-hover:bg-emerald-600 group-hover:text-white transition-colors duration-300 shadow-2xs shrink-0 border border-emerald-100/60 dark:border-emerald-800/60">
                      <Icon className="w-5 h-5 sm:w-6 sm:h-6" />
                    </div>
                    <span className="text-xl sm:text-2xl font-extrabold text-slate-300 dark:text-slate-700 font-mono tracking-wider group-hover:text-emerald-500/50 transition-colors">
                      {step.num}
                    </span>
                  </div>

                  {/* Title */}
                  <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white group-hover:text-emerald-800 dark:group-hover:text-emerald-400 transition-colors mb-2 leading-snug">
                    {t(step.titleBn, step.titleEn)}
                  </h3>

                  {/* Description */}
                  <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed font-normal">
                    {t(step.shortDescBn, step.shortDescEn)}
                  </p>
                </div>

                {/* Bottom Link Area - Identical for all 4 cards */}
                <div className="mt-5 pt-3.5 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs font-semibold text-emerald-700 dark:text-emerald-400 group-hover:text-emerald-800 dark:group-hover:text-emerald-300">
                  <span>{t('বিস্তারিত জানুন', 'Learn More')}</span>
                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                </div>
              </Link>
            );
          })}
        </div>

        {/* View Full Workflow Button */}
        <div className="mt-6 sm:mt-8 text-center">
          <Link to="/how-it-works" className="inline-block">
            <Button
              variant="secondary"
              size="md"
              icon={<ArrowRight className="w-4 h-4 text-emerald-700 dark:text-emerald-400" />}
              iconPosition="right"
            >
              {t('সম্পূর্ণ কার্যপ্রণালী বিস্তারিত দেখুন', 'View Complete Step-by-Step Workflow')}
            </Button>
          </Link>
        </div>

      </div>
    </section>
  );
};
