import React, { useState, useEffect } from 'react';
import { useLanguage } from '../context/LanguageContext';
import { ExpertModal, DisplayExpert } from '../components/home/ExpertModal';
import {
  Users,
  Search,
  Building2,
  CheckCircle2,
  Star,
  ArrowRight,
  RefreshCw,
  Award
} from 'lucide-react';
import { Button } from '../components/common/Button';
import { PageHeader } from '../components/common/PageHeader';
import { Link } from 'react-router-dom';
import { usersApi } from '../services/api';

export const ExpertsPage: React.FC = () => {
  const { t } = useLanguage();
  const [selectedExpert, setSelectedExpert] = useState<DisplayExpert | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [experts, setExperts] = useState<DisplayExpert[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);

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

  const filteredExperts = experts.filter((exp: DisplayExpert) => {
    const q = searchQuery.toLowerCase().trim();
    if (!q) return true;

    const name = (exp.name || exp.nameBn || exp.nameEn || '').toLowerCase();
    const spec = (exp.specialization || exp.specializationBn || exp.specializationEn || '').toLowerCase();
    const org = (exp.currentRoleOrg || exp.institutionBn || exp.institutionEn || '').toLowerCase();
    const qual = (exp.qualifications || '').toLowerCase();
    const crops = [
      ...(exp.cropExpertise || []),
      ...(exp.cropsExpertiseBn || []),
      ...(exp.cropsExpertiseEn || [])
    ].join(' ').toLowerCase();

    return name.includes(q) || spec.includes(q) || org.includes(q) || qual.includes(q) || crops.includes(q);
  });

  return (
    <div className="bg-[#fcfdfa] dark:bg-[#0a1114] text-slate-800 dark:text-slate-100 min-h-screen transition-colors duration-200">

      {/* Unified Page Header */}
      <PageHeader
        badge={t('কৃষিবিদ ও বিজ্ঞানী প্যানেল', 'Agricultural Scientists')}
        badgeIcon={<Users className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />}
        badgeVariant="blue"
        title={t('আমাদের কৃষি বিজ্ঞানী ও বিশেষজ্ঞবৃন্দ', 'Our Agricultural Specialists Directory')}
        description={t(
          'উদ্ভিদ রোগতত্ত্ব, মৃত্তিকা পুষ্টি ও উদ্যানতত্ত্ব বিষয়ের অভিজ্ঞ গবেষকদের সমন্বয়ে গঠিত প্যানেল। মাঠের প্রতিটি সমস্যায় সঠিক বৈজ্ঞানিক দিকনির্দেশনা প্রদানই আমাদের লক্ষ্য।',
          'A dedicated consultative panel comprising plant pathologists, entomologists, and agronomic advisors supporting field farmers.'
        )}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 md:py-12 space-y-8 sm:space-y-10">

        {/* Search Toolbar */}
        <div className="bg-white dark:bg-slate-900 p-4 sm:p-5 rounded-2xl sm:rounded-3xl border border-slate-200/90 dark:border-slate-800 shadow-2xs flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="relative w-full sm:w-96">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t('বিশেষজ্ঞের নাম, বিষয় বা ফসল লিখে খুঁজুন...', 'Search by expert name, specialty, or crop...')}
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800/80 focus:bg-white dark:focus:bg-slate-800 focus:outline-hidden focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 text-xs sm:text-sm text-slate-900 dark:text-white transition-all placeholder:text-slate-400"
            />
          </div>

          <div className="text-xs text-slate-500 dark:text-slate-400 font-medium">
            {t(`মোট বিশেষজ্ঞ: ${filteredExperts.length} জন`, `Total Specialists: ${filteredExperts.length}`)}
          </div>
        </div>

        {/* Loading State */}
        {isLoading ? (
          <div className="py-16 text-center">
            <RefreshCw className="w-8 h-8 mx-auto animate-spin text-emerald-600 mb-3" />
            <p className="text-sm text-slate-500">{t('বিশেষজ্ঞ তালিকা লোড হচ্ছে...', 'Loading expert list...')}</p>
          </div>
        ) : filteredExperts.length === 0 ? (
          <div className="bg-white dark:bg-slate-900 rounded-2xl sm:rounded-3xl p-8 sm:p-12 text-center border border-slate-200/90 dark:border-slate-800 shadow-2xs space-y-3">
            <div className="w-14 h-14 bg-slate-100 dark:bg-slate-800 rounded-2xl flex items-center justify-center mx-auto text-slate-400 dark:text-slate-500">
              <Users className="w-7 h-7" />
            </div>
            <h3 className="text-base sm:text-lg font-bold text-slate-800 dark:text-slate-200">
              {searchQuery ? t('কোনো বিশেষজ্ঞ পাওয়া যায়নি', 'No Experts Found') : t('বর্তমানে কোনো বিশেষজ্ঞ তালিকাভুক্ত নেই', 'No Experts Listed Yet')}
            </h3>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 max-w-md mx-auto">
              {searchQuery
                ? t('আপনার অনুসন্ধানের সাথে মিলে এমন কোনো বিশেষজ্ঞ নেই। ভিন্ন কি-ওয়ার্ড দিয়ে আবার চেষ্টা করুন।', 'No specialists match your search criteria. Try different search terms.')
                : t('নতুন নিবন্ধিত কৃষি বিজ্ঞানী ও বিশেষজ্ঞদের অ্যাডমিন অনুমোদনের পর তাদের প্রোফাইল এখানে প্রদর্শিত হবে।', 'Verified agricultural specialists and scientists will appear here once approved by platform administrators.')}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
            {filteredExperts.map((expert) => {
              const name = expert.name || expert.nameBn || expert.nameEn || 'কৃষি বিশেষজ্ঞ';
              const specialty = expert.specialization || expert.specializationBn || expert.specializationEn || 'কৃষি বিজ্ঞানী';
              const org = expert.currentRoleOrg || expert.institutionBn || expert.institutionEn || 'বাংলাদেশ কৃষি গবেষণা পরিষদ';
              const avatar = expert.avatarUrl || expert.image || `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=059669&color=fff&size=128`;
              const crops = expert.cropExpertise || expert.cropsExpertiseBn || ['ধান', 'গম', 'ভুট্টা'];
              const expYears = expert.yearsExperience || expert.experienceYears || 5;
              const cases = expert.totalSolvedCases || expert.totalConsultations || 0;
              const rating = expert.rating || 4.9;

              return (
                <div
                  key={expert.id}
                  className="bg-white dark:bg-slate-900/80 rounded-2xl sm:rounded-3xl p-5 sm:p-6 border border-slate-200/90 dark:border-slate-800 hover:border-emerald-400 dark:hover:border-emerald-500 shadow-2xs hover:shadow-lg transition-all duration-300 flex flex-col justify-between h-full group hover:-translate-y-0.5"
                >
                  <div>
                    {/* Header with Avatar and Verification Badge */}
                    <div className="flex items-start gap-3.5 sm:gap-4 mb-4">
                      <div className="relative shrink-0">
                        <img
                          src={avatar}
                          alt={name}
                          className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl object-cover border-2 border-emerald-500 shadow-2xs"
                          loading="lazy"
                        />
                        <div className="absolute -bottom-1 -right-1 bg-white dark:bg-slate-900 rounded-full p-0.5 shadow-2xs">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 fill-emerald-100 dark:fill-emerald-950" />
                        </div>
                      </div>

                      <div className="space-y-0.5 min-w-0">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <h3 className="font-bold text-slate-900 dark:text-white text-base sm:text-lg group-hover:text-emerald-700 dark:group-hover:text-emerald-400 transition-colors truncate">
                            {name}
                          </h3>
                          <span className="text-[10px] bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 font-semibold px-2 py-0.5 rounded-full border border-emerald-200 dark:border-emerald-800/60 flex items-center gap-0.5">
                            <Award className="w-2.5 h-2.5" />
                            {t('যাচাইকৃত', 'Verified')}
                          </span>
                        </div>
                        <p className="text-xs font-semibold text-emerald-800 dark:text-emerald-400 line-clamp-1">
                          {specialty}
                        </p>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400 flex items-center gap-1 mt-0.5 line-clamp-1">
                          <Building2 className="w-3 h-3 shrink-0" />
                          <span>{org}</span>
                        </p>
                      </div>
                    </div>

                    {/* Specialization Box */}
                    <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800 text-xs mb-3.5">
                      <span className="text-slate-400 dark:text-slate-500 font-semibold block text-[10px] uppercase tracking-wider mb-0.5">
                        {t('প্রধান বিশেষত্ব:', 'Core Expertise:')}
                      </span>
                      <span className="text-slate-800 dark:text-slate-200 font-medium line-clamp-2">
                        {specialty} {expert.qualifications ? `(${expert.qualifications})` : ''}
                      </span>
                    </div>

                    {/* Crop Expertise Tags */}
                    {crops.length > 0 && (
                      <div className="space-y-1.5 mb-4">
                        <span className="text-[11px] text-slate-500 dark:text-slate-400 font-semibold block uppercase tracking-wider">
                          {t('অভিজ্ঞতার ফসলসমূহ:', 'Crops Covered:')}
                        </span>
                        <div className="flex flex-wrap gap-1.5">
                          {crops.map((crop: string, idx: number) => (
                            <span
                              key={idx}
                              className="text-xs font-medium px-2 py-0.5 rounded-md bg-emerald-50 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 border border-emerald-100 dark:border-emerald-800/60"
                            >
                              {crop}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Stats Row */}
                    <div className="flex items-center justify-between text-xs py-2.5 border-t border-slate-100 dark:border-slate-800 text-slate-600 dark:text-slate-400">
                      <div className="flex items-center gap-1 text-amber-600 dark:text-amber-400 font-bold">
                        <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-500" />
                        <span>{rating}</span>
                      </div>
                      <span>{expYears}+ {t('বছরের অভিজ্ঞতা', 'Yrs Exp')}</span>
                      <span>{cases} {t('পরামর্শ প্রদান', 'Cases')}</span>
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
                      {t('সম্পূর্ণ প্রোফাইল ও পরামর্শ বিবরণ', 'View Full Profile')}
                    </Button>
                  </div>

                </div>
              );
            })}
          </div>
        )}

        {/* Join as Expert Callout */}
        <div className="p-6 sm:p-8 rounded-2xl sm:rounded-3xl bg-gradient-to-r from-blue-900 via-slate-900 to-indigo-950 dark:from-slate-900 dark:via-blue-950 dark:to-slate-950 text-white flex flex-col sm:flex-row items-center justify-between gap-6 shadow-md border border-blue-800/30">
          <div className="space-y-1.5 text-center sm:text-left">
            <h3 className="text-xl sm:text-2xl font-bold">
              {t('আপনি কি একজন অভিজ্ঞ কৃষিবিদ বা গবেষক?', 'Are you an Agricultural Scientist?')}
            </h3>
            <p className="text-xs sm:text-sm text-slate-300 max-w-xl">
              {t('AgroHelper বিশেষজ্ঞ প্যানেলে আবেদন করুন। অ্যাডমিন অনুমোদনের পর কৃষকদের ফসল সুরক্ষায় সরাসরি বৈজ্ঞানিক পরামর্শ দিন।', 'Apply to join AgroHelper. Upon admin verification, review cases and issue validated crop care plans.')}
            </p>
          </div>
          <Link to="/register/expert" className="shrink-0 w-full sm:w-auto">
            <Button
              variant="primary"
              size="md"
              className="w-full sm:w-auto bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold border-emerald-400"
            >
              {t('বিশেষজ্ঞ হিসেবে আবেদন করুন', 'Apply as Expert')}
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

    </div>
  );
};
