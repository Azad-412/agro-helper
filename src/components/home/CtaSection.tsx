import React from 'react';
import { Link } from 'react-router-dom';
import { Sprout, UserCheck, ArrowRight, ShieldCheck, HeartHandshake } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { Button } from '../common/Button';

export const CtaSection: React.FC = () => {
  const { t } = useLanguage();

  return (
    <section className="py-8 sm:pt-9 sm:pb-10 md:py-12 lg:py-14 bg-gradient-to-br from-emerald-800 via-emerald-900 to-slate-900 text-white relative overflow-hidden">
      {/* Decorative background glows */}
      <div className="absolute top-0 right-0 w-80 h-80 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-72 h-72 bg-teal-500/10 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="max-w-3xl mx-auto text-center space-y-4 sm:space-y-5">

          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 text-emerald-300 border border-white/15 text-xs font-semibold backdrop-blur-xs">
            <Sprout className="w-3.5 h-3.5 text-emerald-400" />
            <span>{t('স্মার্ট কৃষির নতুন দিগন্ত', 'A New Dawn in Smart Agriculture')}</span>
          </div>

          <h2 className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-white tracking-tight leading-tight">
            {t('আপনার ফসলের যত্নে আজই শুরু করুন', 'Start Caring for Your Crops Today')}
          </h2>

          <p className="text-sm sm:text-base md:text-lg text-emerald-100/90 leading-relaxed max-w-2xl mx-auto font-normal">
            {t(
              'আপনি কি একজন কৃষক এবং ফসলের রোগবালাই নিয়ে চিন্তিত? অথবা একজন অভিজ্ঞ কৃষিবিদ যিনি কৃষকের পাশে দাঁড়াতে চান? AgroHelper প্ল্যাটফর্মে আপনাকে স্বাগতম।',
              'Whether you are a grower seeking swift relief from crop diseases or an agricultural scientist eager to empower farming communities, join AgroHelper today.'
            )}
          </p>

          {/* Action Buttons */}
          <div className="pt-2 sm:pt-3 flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-4">
            <Link to="/register/farmer" className="w-full sm:w-auto">
              <Button
                variant="primary"
                size="md"
                icon={<Sprout className="w-4 h-4 sm:w-5 sm:h-5" />}
                className="w-full sm:w-auto bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold border-emerald-400 shadow-md shadow-emerald-500/20"
              >
                {t('Farmer হিসেবে শুরু করুন', 'Start as Farmer')}
              </Button>
            </Link>

            <Link to="/register/expert" className="w-full sm:w-auto">
              <Button
                variant="outline"
                size="md"
                icon={<UserCheck className="w-4 h-4 sm:w-5 sm:h-5 text-emerald-300" />}
                className="w-full sm:w-auto bg-white/10 hover:bg-white/20 text-white border-white/20 backdrop-blur-xs font-semibold"
              >
                {t('Expert হিসেবে যোগ দিন', 'Join as Expert')}
              </Button>
            </Link>
          </div>

          {/* Reassurance text */}
          <div className="pt-4 flex flex-wrap items-center justify-center gap-4 sm:gap-6 text-xs text-emerald-200/80">
            <span className="flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              <span>{t('সম্পূর্ণ নিরাপদ ও তথ্য সুরক্ষিত', 'Fully Safe & Data Protected')}</span>
            </span>
            <span className="flex items-center gap-1.5">
              <HeartHandshake className="w-4 h-4 text-emerald-400" />
              <span>{t('উন্মুক্ত ডিজিটাল প্ল্যাটফর্ম', 'Open Digital Platform')}</span>
            </span>
          </div>

        </div>
      </div>
    </section>
  );
};
