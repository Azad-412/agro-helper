import React, { useState, useEffect } from 'react';
import { SectionHeading } from '../common/SectionHeading';
import { useLanguage } from '../../context/LanguageContext';
import { ExpertModal, DisplayExpert } from './ExpertModal';
import { Button } from '../common/Button';
import { CheckCircle2, Star, Building2, ArrowRight, Users, RefreshCw } from 'lucide-react';
import { Link } from 'react-router-dom';
import { usersApi } from '../../services/api';

export const ExpertPreview: React.FC = () => {
  const { t } = useLanguage();
  const [selectedExpert, setSelectedExpert] = useState<DisplayExpert | null>(null);
  const [experts, setExperts] = useState<DisplayExpert[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  // Fetch verified experts from public API
  useEffect(() => {
    let isMounted = true;
    usersApi.getPublicExperts()
      .then((data: any) => {
        if (isMounted) {
          const list = Array.isArray(data) ? data : [];
          setExperts(list);
        }
      })
      .catch((err: any) => {
        console.warn('Failed to load public experts:', err);
      })
      .finally(() => {
        if (isMounted) setIsLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, []);

  // Showcase up to 3 experts on homepage
  const showcaseExperts = experts.slice(0, 3);

  return (
    <section
      id="experts"
      className="pt-6 sm:pt-7 md:pt-8 lg:pt-9 pb-8 sm:pb-9 md:pb-11 bg-gradient-to-b from-white via-slate-50/30 to-white dark:from-[#0a1114] dark:via-slate-900/40 dark:to-[#0a1114] border-b border-slate-100 dark:border-slate-800/80 scroll-mt-12 transition-colors duration-200"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

        <SectionHeading
          badge={t('বিশেষজ্ঞ প্যানেল', 'Expert Panel')}
          title={t('আমাদের অভিজ্ঞ কৃষি বিজ্ঞানী ও বিশেষজ্ঞবৃন্দ', 'Meet Our Agronomic Specialists')}
          description={t(
            'উদ্ভিদ রোগতত্ত্ববিদ, কৃষিবিদ ও সম্প্রসারণ বিশেষজ্ঞদের সমন্বয়ে গঠিত পরামর্শক প্যানেল।',
            'Consultative panel comprising plant pathologists, agronomists, and crop extension specialists.'
          )}
          className="mb-6 sm:mb-7 md:mb-8"
        />

        {/* Loading State */}
        {isLoading ? (
          <div className="py-12 text-center">
            <RefreshCw className="w-8 h-8 text-emerald-600 animate-spin mx-auto mb-3" />
            <p className="text-xs text-slate-500">{t('বিশেষজ্ঞ প্যানেল লোড হচ্ছে...', 'Loading expert panel...')}</p>
          </div>
        ) : showcaseExperts.length === 0 ? (
          <div className="bg-white dark:bg-slate-900/80 rounded-2xl sm:rounded-3xl p-8 sm:p-12 text-center border border-slate-200/90 dark:border-slate-800 shadow-2xs max-w-xl mx-auto space-y-3">
            <div className="w-14 h-14 bg-emerald-50 dark:bg-emerald-950/50 rounded-2xl flex items-center justify-center mx-auto text-emerald-600 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800/40">
              <Users className="w-7 h-7" />
            </div>
            <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white">
              {t('বর্তমানে কোনো বিশেষজ্ঞ প্রোফাইল প্রদর্শনের জন্য নেই', 'No Expert Profiles Listed Yet')}
            </h3>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 max-w-md mx-auto">
              {t(
                'নতুন কৃষি বিজ্ঞানী ও বিশেষজ্ঞদের আবেদনের পর অ্যাডমিন প্যানেল থেকে যাচাইকরণ সম্পন্ন হলে তাদের প্রোফাইল এখানে প্রদর্শিত হবে।',
                'Verified agricultural specialists and scientists will be showcased here once approved by platform administrators.'
              )}
            </p>
            <div className="pt-2">
              <Link to="/register/expert">
                <Button variant="outline" size="sm" icon={<ArrowRight className="w-3.5 h-3.5" />} iconPosition="right">
                  {t('বিশেষজ্ঞ হিসেবে নিবন্ধন করুন', 'Register as Expert')}
                </Button>
              </Link>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 sm:gap-6">
            {showcaseExperts.map((expert) => {
              const name = expert.name || expert.nameBn || 'কৃষি বিশেষজ্ঞ';
              const title = expert.qualifications || expert.titleBn || 'কৃষিবিদ (বিএসসি/এমএসসি)';
              const institution = expert.currentRoleOrg || expert.institutionBn || 'কৃষি সম্প্রসারণ ও গবেষণা কেন্দ্র';
              const specialization = expert.specialization || expert.specializationBn || 'উদ্ভিদ রোগতত্ত্ব ও বালাই দমন';
              const crops = expert.cropExpertise && expert.cropExpertise.length > 0 
                ? expert.cropExpertise 
                : expert.cropsExpertiseBn && expert.cropsExpertiseBn.length > 0
                ? expert.cropsExpertiseBn
                : ['ধান', 'আলু', 'টমেটো'];
              const rating = expert.rating || 5.0;
              const expYears = expert.yearsExperience ?? expert.experienceYears ?? 5;
              const casesCount = expert.totalSolvedCases ?? expert.totalConsultations ?? 10;

              return (
                <div
                  key={expert.id}
                  className="bg-white dark:bg-slate-900/80 rounded-2xl sm:rounded-3xl p-5 sm:p-6 border border-slate-200/90 dark:border-slate-800 hover:border-emerald-400 dark:hover:border-emerald-500 shadow-2xs hover:shadow-lg transition-all duration-300 flex flex-col justify-between h-full group hover:-translate-y-0.5"
                >
                  <div>
                    {/* Header with Avatar and Verification Badge */}
                    <div className="flex items-start gap-3.5 sm:gap-4 mb-4">
                      <div className="relative shrink-0">
                        {expert.avatarUrl || expert.image ? (
                          <img
                            src={expert.avatarUrl || expert.image}
                            alt={name}
                            className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl object-cover border-2 border-emerald-500 shadow-2xs"
                            loading="lazy"
                          />
                        ) : (
                          <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-emerald-100 dark:bg-emerald-950/70 border-2 border-emerald-500 flex items-center justify-center text-2xl font-bold text-emerald-800 dark:text-emerald-300">
                            👨‍🌾
                          </div>
                        )}
                        <div className="absolute -bottom-1 -right-1 bg-white dark:bg-slate-900 rounded-full p-0.5 shadow-2xs">
                          <CheckCircle2 className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-emerald-600 dark:text-emerald-400 fill-emerald-100 dark:fill-emerald-950" />
                        </div>
                      </div>

                      <div className="space-y-0.5 min-w-0">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <h3 className="font-bold text-slate-900 dark:text-white text-base sm:text-lg group-hover:text-emerald-700 dark:group-hover:text-emerald-400 transition-colors truncate">
                            {name}
                          </h3>
                          <span className="text-[10px] bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 font-bold px-2 py-0.2 rounded-full border border-emerald-200 dark:border-emerald-800/60">
                            {t('যাচাইকৃত', 'Verified')}
                          </span>
                        </div>
                        <p className="text-xs font-semibold text-emerald-800 dark:text-emerald-400 line-clamp-1">
                          {title}
                        </p>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400 flex items-center gap-1 mt-0.5 line-clamp-1">
                          <Building2 className="w-3 h-3 shrink-0" />
                          <span>{institution}</span>
                        </p>
                      </div>
                    </div>

                    {/* Specialization Box */}
                    <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800 text-xs mb-3.5">
                      <span className="text-slate-400 dark:text-slate-500 font-semibold block text-[10px] uppercase tracking-wider mb-0.5">
                        {t('বিশেষত্ব:', 'Specialization:')}
                      </span>
                      <span className="text-slate-800 dark:text-slate-200 font-medium line-clamp-2">
                        {specialization}
                      </span>
                    </div>

                    {/* Crop Tags */}
                    <div className="space-y-1.5 mb-4">
                      <span className="text-[11px] text-slate-500 dark:text-slate-400 font-semibold block uppercase tracking-wider">
                        {t('ফসলের ক্ষেত্র:', 'Crops Covered:')}
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        {crops.map((crop, idx) => (
                          <span
                            key={idx}
                            className="text-xs font-medium px-2 py-0.5 rounded-md bg-emerald-50 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 border border-emerald-100 dark:border-emerald-800/60"
                          >
                            {t(crop, crop)}
                          </span>
                        ))}
                      </div>
                    </div>

                    {/* Ratings & Experience Row */}
                    <div className="flex items-center justify-between text-xs py-2.5 border-t border-slate-100 dark:border-slate-800 text-slate-600 dark:text-slate-400">
                      <div className="flex items-center gap-1 text-amber-600 dark:text-amber-400 font-bold">
                        <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-500" />
                        <span>{rating}</span>
                      </div>
                      <span>{expYears}+ {t('বছরের অভিজ্ঞতা', 'Yrs Exp')}</span>
                      <span>{casesCount}+ {t('পরামর্শ', 'Cases')}</span>
                    </div>
                  </div>

                  {/* View Profile Button - Anchored to bottom */}
                  <div className="pt-3.5 mt-auto border-t border-slate-100 dark:border-slate-800">
                    <Button
                      variant="outline"
                      fullWidth
                      size="sm"
                      onClick={() => setSelectedExpert(expert)}
                      icon={<ArrowRight className="w-4 h-4" />}
                      iconPosition="right"
                    >
                      {t('প্রোফাইল দেখুন', 'View Profile')}
                    </Button>
                  </div>

                </div>
              );
            })}
          </div>
        )}

        {/* Explore All Experts Button */}
        <div className="mt-6 sm:mt-8 text-center">
          <Link to="/experts" className="inline-block">
            <Button
              variant="secondary"
              size="md"
              icon={<Users className="w-4 h-4 text-emerald-700 dark:text-emerald-400" />}
              iconPosition="left"
            >
              {t('সকল বিশেষজ্ঞদের ডিরেক্টরি দেখুন →', 'View All Verified Specialists →')}
            </Button>
          </Link>
        </div>

      </div>

      {/* Expert Profile Modal */}
      <ExpertModal
        expert={selectedExpert}
        isOpen={!!selectedExpert}
        onClose={() => setSelectedExpert(null)}
      />
    </section>
  );
};
