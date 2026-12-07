import React from 'react';
import { Users, GraduationCap, MessageSquareCheck, Sprout } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';

export const ImpactStats: React.FC = () => {
  const { t } = useLanguage();

  const stats = [
    {
      id: 'farmers',
      valueBn: '১,২০০+',
      valueEn: '1,200+',
      labelBn: 'নিবন্ধিত কৃষক',
      labelEn: 'Registered Farmers',
      icon: Users,
      bgColor: 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200/80 dark:border-emerald-800/60',
      iconColor: 'text-emerald-700 dark:text-emerald-400',
      textColor: 'text-emerald-900 dark:text-emerald-200'
    },
    {
      id: 'experts',
      valueBn: '৫০+',
      valueEn: '50+',
      labelBn: 'বিশেষজ্ঞ',
      labelEn: 'Verified Specialists',
      icon: GraduationCap,
      bgColor: 'bg-blue-50 dark:bg-blue-950/40 border-blue-200/80 dark:border-blue-800/60',
      iconColor: 'text-blue-700 dark:text-blue-400',
      textColor: 'text-blue-900 dark:text-blue-200'
    },
    {
      id: 'resolved',
      valueBn: '৩,৫০০+',
      valueEn: '3,500+',
      labelBn: 'সমাধানকৃত সমস্যা',
      labelEn: 'Resolved Cases',
      icon: MessageSquareCheck,
      bgColor: 'bg-purple-50 dark:bg-purple-950/40 border-purple-200/80 dark:border-purple-800/60',
      iconColor: 'text-purple-700 dark:text-purple-400',
      textColor: 'text-purple-900 dark:text-purple-200'
    },
    {
      id: 'crops',
      valueBn: '১৫+',
      valueEn: '15+',
      labelBn: 'সমর্থিত ফসল',
      labelEn: 'Supported Crops',
      icon: Sprout,
      bgColor: 'bg-amber-50 dark:bg-amber-950/40 border-amber-200/80 dark:border-amber-800/60',
      iconColor: 'text-amber-700 dark:text-amber-400',
      textColor: 'text-amber-900 dark:text-amber-200'
    }
  ];

  return (
    <div className="mt-4 pt-2">
      <div className="flex items-center gap-2 mb-3">
        <h3 className="text-base sm:text-lg font-black text-slate-900 dark:text-white">
          {t('আমাদের প্রভাব', 'Our Impact')}
        </h3>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-3">
        {stats.map((st) => {
          const Icon = st.icon;

          return (
            <div
              key={st.id}
              className={`p-3 rounded-2xl border flex items-center gap-3 transition-transform hover:-translate-y-0.5 ${st.bgColor}`}
            >
              <div className="w-9 h-9 rounded-xl bg-white dark:bg-slate-900 flex items-center justify-center shrink-0 shadow-2xs border border-white/60 dark:border-slate-800">
                <Icon className={`w-5 h-5 ${st.iconColor}`} />
              </div>
              <div className="text-left">
                <p className={`text-base sm:text-lg font-extrabold tracking-tight leading-none ${st.textColor}`}>
                  {t(st.valueBn, st.valueEn)}
                </p>
                <p className="text-[11px] text-slate-600 dark:text-slate-400 font-medium mt-0.5">
                  {t(st.labelBn, st.labelEn)}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

