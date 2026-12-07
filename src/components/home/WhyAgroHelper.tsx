import React from 'react';
import { 
  Smartphone, 
  Sparkles, 
  ShieldCheck, 
  Repeat, 
  CheckCircle,
  HelpCircle,
  HeartHandshake
} from 'lucide-react';
import { SectionHeading } from '../common/SectionHeading';
import { useLanguage } from '../../context/LanguageContext';

export const WhyAgroHelper: React.FC = () => {
  const { t } = useLanguage();

  const benefits = [
    {
      titleBn: 'সহজে সমস্যা জানান',
      titleEn: 'Easy Problem Submission',
      descBn: 'গ্রামাঞ্চলের কৃষকদের কথা ভেবে তৈরি ইন্টারফেস। মাত্র দুই ক্লিকে আক্রান্ত পাতার ছবি ও মুখের কথায় লক্ষণ জমা দিন।',
      descEn: 'Thoughtfully tailored for rural farmers. Submit infected crop photos and voice/text symptoms in just two clicks.',
      icon: Smartphone,
      color: 'emerald',
      tagBn: 'কৃষকবান্ধব ডিজাইন',
      tagEn: 'Farmer-Friendly'
    },
    {
      titleBn: 'AI প্রাথমিক বিশ্লেষণ',
      titleEn: 'AI Preliminary Analysis',
      descBn: 'ডিপ-লার্নিং মডেল কয়েক সেকেন্ডের মধ্যে সম্ভাব্য রোগ লক্ষণ ও ঝুঁকির তীব্রতা স্ক্রিন করে প্রাথমিক রিপোর্ট তৈরি করে।',
      descEn: 'Deep-learning models scan visual symptom patterns and gauge severity within seconds as preliminary guidance.',
      icon: Sparkles,
      color: 'amber',
      tagBn: 'দ্রুততম ফলাফল',
      tagEn: 'Instant Screening'
    },
    {
      titleBn: 'যাচাইকৃত বিশেষজ্ঞ',
      titleEn: 'Verified Agricultural Scientists',
      descBn: 'কোনো অনুমান বা অপচিকিৎসা নয়। অভিজ্ঞ কৃষি বিজ্ঞানী ও গবেষক দ্বারা প্রতিটি ফসল পরিচর্যা পরিকল্পনা অনুমোদিত।',
      descEn: 'Zero guesswork or improper remedies. Every final care plan is reviewed and validated by certified specialists.',
      icon: ShieldCheck,
      color: 'blue',
      tagBn: '১০০% বিশ্বস্ত পরামর্শ',
      tagEn: '100% Verified'
    },
    {
      titleBn: 'ফলো-আপ সহায়তা',
      titleEn: 'Continuous Follow-up Support',
      descBn: 'ওষুধ স্প্রে করার ৩ দিন পর ফসলের উন্নতি ট্র্যাক করা হয়। প্রয়োজনে বিশেষজ্ঞ পুনরায় ডোজ সমন্বয় করে নিরাময় নিশ্চিত করেন।',
      descEn: 'Track crop recovery 3-5 days after spray application. Specialists adjust dosage until full field recovery.',
      icon: Repeat,
      color: 'emerald',
      tagBn: 'সুস্থ না হওয়া পর্যন্ত পাশে',
      tagEn: 'Until Full Recovery'
    }
  ];

  return (
    <section className="pt-6 sm:pt-7 md:pt-8 lg:pt-9 pb-8 sm:pb-9 md:pb-11 bg-white dark:bg-[#0a1114] border-b border-slate-100 dark:border-slate-800/80 transition-colors duration-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <SectionHeading
          badge={t('কেন আমাদের বেছে নেবেন?', 'Why AgroHelper?')}
          title={t('বাংলাদেশের কৃষিতে কেন AgroHelper অনন্য?', 'What Makes AgroHelper Unique in Bangladesh?')}
          description={t(
            'ভুল বালাইনাশক প্রয়োগে ফসলের ক্ষতি ও কৃষকের আর্থিক অপচয় রোধ করতে আমাদের এই বিজ্ঞানসম্মত যৌথ উদ্যোগ।',
            'Eliminating pesticide misapplication and financial losses with a scientifically backed, farmer-first consultation framework.'
          )}
          className="mb-6 sm:mb-7 md:mb-8"
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-6">
          {benefits.map((benefit, idx) => {
            const Icon = benefit.icon;

            return (
              <div
                key={idx}
                className="group relative bg-[#fcfdfa] dark:bg-slate-900/80 hover:bg-white dark:hover:bg-slate-800/80 rounded-2xl sm:rounded-3xl p-5 sm:p-6 lg:p-7 border border-slate-200/90 dark:border-slate-800 hover:border-emerald-300 dark:hover:border-emerald-500/70 shadow-2xs hover:shadow-lg transition-all duration-300 flex flex-col justify-between h-full hover:-translate-y-0.5"
              >
                <div>
                  {/* Top Bar with Icon & Tag */}
                  <div className="flex items-center justify-between mb-4">
                    <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-2xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 flex items-center justify-center group-hover:bg-emerald-600 group-hover:text-white transition-colors duration-300 shadow-2xs border border-emerald-100/60 dark:border-emerald-800/60">
                      <Icon className="w-5 h-5 sm:w-6 sm:h-6" />
                    </div>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 group-hover:bg-emerald-50 dark:group-hover:bg-emerald-950/60 group-hover:text-emerald-800 dark:group-hover:text-emerald-300 group-hover:border-emerald-200 dark:group-hover:border-emerald-800 transition-colors">
                      {t(benefit.tagBn, benefit.tagEn)}
                    </span>
                  </div>

                  {/* Title & Description */}
                  <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white mb-2">
                    {t(benefit.titleBn, benefit.titleEn)}
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed font-normal">
                    {t(benefit.descBn, benefit.descEn)}
                  </p>
                </div>

                {/* Bottom Assurance Badge */}
                <div className="mt-5 pt-3.5 border-t border-slate-100 dark:border-slate-800 flex items-center gap-1.5 text-xs text-emerald-700 dark:text-emerald-400 font-medium">
                  <CheckCircle className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                  <span>{t('কৃষকের আস্থার প্রতীক', 'Trusted by Farmers')}</span>
                </div>
              </div>
            );
          })}
        </div>

      </div>
    </section>
  );
};
