import React, { useState } from 'react';
import { CROPS_DATA, Crop } from '../data/cropsData';
import { useLanguage } from '../context/LanguageContext';
import { CropModal } from '../components/home/CropModal';
import { ProblemReportModal } from '../components/home/ProblemReportModal';
import { 
  Sprout, 
  Search, 
  ArrowRight, 
  AlertCircle, 
  Layers, 
  CheckCircle2, 
  Calendar,
  Sparkles,
  Info
} from 'lucide-react';
import { Button } from '../components/common/Button';
import { PageHeader } from '../components/common/PageHeader';

export const CropsPage: React.FC = () => {
  const { t } = useLanguage();
  const [selectedCrop, setSelectedCrop] = useState<Crop | null>(null);
  const [isReportModalOpen, setIsReportModalOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<'all' | 'cereal' | 'vegetable' | 'cash'>('all');

  const filteredCrops = CROPS_DATA.filter(crop => {
    const matchesSearch = 
      crop.nameBn.toLowerCase().includes(searchQuery.toLowerCase()) ||
      crop.nameEn.toLowerCase().includes(searchQuery.toLowerCase()) ||
      crop.botanicalName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      crop.commonDiseasesBn.some(d => d.toLowerCase().includes(searchQuery.toLowerCase())) ||
      crop.commonDiseasesEn.some(d => d.toLowerCase().includes(searchQuery.toLowerCase()));

    if (!matchesSearch) return false;

    if (activeCategory === 'cereal') return crop.id === 'rice' || crop.id === 'maize';
    if (activeCategory === 'vegetable') return crop.id === 'tomato' || crop.id === 'brinjal' || crop.id === 'cucumber' || crop.id === 'potato';
    if (activeCategory === 'cash') return crop.id === 'jute' || crop.id === 'chili' || crop.id === 'potato';

    return true;
  });

  return (
    <div className="bg-[#fcfdfa] dark:bg-[#0a1114] text-slate-800 dark:text-slate-100 min-h-screen transition-colors duration-200">
      
      {/* Unified Page Header */}
      <PageHeader
        badge={t('ফসলের ডাটাবেজ', 'Crop Directory')}
        badgeIcon={<Layers className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />}
        title={t('সমর্থিত ফসলের তালিকা ও স্বাস্থ্য নির্দেশিকা', 'Supported Crop Profiles & Health Guides')}
        description={t(
          'বাংলাদেশের প্রধান খাদ্যশস্য, সবজি ও অর্থকরী ফসলের প্রচলিত রোগবালাই, লক্ষণ ও সঠিক পরিচর্যা পদ্ধতি বিস্তারিত জানুন।',
          'Explore prevalent fungal, bacterial, and pest hazards alongside preventive care practices for 8+ major agricultural staples.'
        )}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 md:py-12 space-y-8 sm:space-y-10">
        
        {/* Search & Filter Toolbar */}
        <div className="bg-white dark:bg-slate-900 p-4 sm:p-5 rounded-2xl sm:rounded-3xl border border-slate-200/90 dark:border-slate-800 shadow-2xs flex flex-col md:flex-row items-center justify-between gap-4">
          
          {/* Search Box */}
          <div className="relative w-full md:w-80">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t('ফসল বা রোগের নাম খুঁজুন...', 'Search crop or disease name...')}
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800/80 focus:bg-white dark:focus:bg-slate-800 focus:outline-hidden focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 text-xs sm:text-sm text-slate-900 dark:text-white transition-all placeholder:text-slate-400"
            />
          </div>

          {/* Category Filter Pills */}
          <div className="flex items-center gap-1.5 overflow-x-auto w-full md:w-auto pb-1 md:pb-0 scrollbar-none">
            {[
              { id: 'all', labelBn: 'সকল ফসল (৮)', labelEn: 'All Crops (8)' },
              { id: 'cereal', labelBn: 'দানাশস্য (ধান, ভুট্টা)', labelEn: 'Cereals' },
              { id: 'vegetable', labelBn: 'সবজি (টমেটো, বেগুন, শসা, আলু)', labelEn: 'Vegetables' },
              { id: 'cash', labelBn: 'অর্থকরী ও মসলা (পাট, মরিচ)', labelEn: 'Cash & Spices' },
            ].map(cat => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setActiveCategory(cat.id as any)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
                  activeCategory === cat.id
                    ? 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-2xs font-bold'
                    : 'bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300'
                }`}
              >
                {t(cat.labelBn, cat.labelEn)}
              </button>
            ))}
          </div>

        </div>

        {/* Crops Grid */}
        {filteredCrops.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5 sm:gap-6">
            {filteredCrops.map((crop) => (
              <div
                key={crop.id}
                className="group bg-white dark:bg-slate-900/80 rounded-2xl sm:rounded-3xl overflow-hidden border border-slate-200/90 dark:border-slate-800 hover:border-emerald-400 dark:hover:border-emerald-500 shadow-2xs hover:shadow-lg transition-all duration-300 flex flex-col justify-between h-full hover:-translate-y-0.5"
              >
                <div>
                  {/* Crop Image */}
                  <div className="relative h-44 sm:h-48 overflow-hidden bg-slate-100 dark:bg-slate-800">
                    <img
                      src={crop.image}
                      alt={crop.nameEn}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      loading="lazy"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-transparent to-transparent" />
                    
                    {/* Category Badge */}
                    <div className="absolute top-2.5 left-2.5 bg-white/95 dark:bg-slate-900/90 backdrop-blur-xs text-slate-800 dark:text-slate-200 text-[10px] font-bold px-2.5 py-0.5 rounded-full shadow-2xs border border-white/60 dark:border-slate-700">
                      {t(crop.categoryBn, crop.categoryEn)}
                    </div>

                    {/* Bottom Names */}
                    <div className="absolute bottom-2.5 left-3.5 right-3.5 text-white">
                      <h3 className="text-lg sm:text-xl font-bold tracking-tight text-white drop-shadow-xs">
                        {crop.nameBn} <span className="text-xs font-normal text-slate-200">/ {crop.nameEn}</span>
                      </h3>
                    </div>
                  </div>

                  {/* Card Content */}
                  <div className="p-4 sm:p-5 space-y-3">
                    <div className="text-[11px] text-emerald-700 dark:text-emerald-400 font-medium italic">
                      {crop.botanicalName}
                    </div>

                    <p className="text-xs text-slate-600 dark:text-slate-300 line-clamp-2 leading-relaxed">
                      {t(crop.shortDescBn, crop.shortDescEn)}
                    </p>

                    {/* Common Diseases */}
                    <div className="space-y-1 pt-1">
                      <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider block">
                        {t('প্রচলিত রোগ ও সমস্যা:', 'Prevalent Diseases:')}
                      </span>
                      <div className="flex flex-wrap gap-1">
                        {crop.commonDiseasesBn.slice(0, 2).map((d, idx) => (
                          <span
                            key={idx}
                            className="text-[11px] font-medium px-2 py-0.5 rounded-md bg-rose-50 dark:bg-rose-950/40 text-rose-800 dark:text-rose-300 border border-rose-100 dark:border-rose-900/50 flex items-center gap-1"
                          >
                            <AlertCircle className="w-2.5 h-2.5 text-rose-500 shrink-0" />
                            <span>{t(d, crop.commonDiseasesEn[idx] || d)}</span>
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Footer Buttons */}
                <div className="p-4 sm:p-5 pt-0 mt-auto flex items-center gap-2 border-t border-slate-100 dark:border-slate-800 pt-3">
                  <Button
                    variant="outline"
                    size="sm"
                    fullWidth
                    onClick={() => setSelectedCrop(crop)}
                  >
                    {t('বিস্তারিত দেখুন', 'View Details')}
                  </Button>
                  <Button
                    variant="primary"
                    size="sm"
                    fullWidth
                    onClick={() => setIsReportModalOpen(true)}
                  >
                    {t('সমস্যা জানান', 'Report')}
                  </Button>
                </div>

              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-16 bg-white dark:bg-slate-900 rounded-2xl sm:rounded-3xl border border-slate-200/90 dark:border-slate-800 p-8">
            <Search className="w-10 h-10 text-slate-300 dark:text-slate-600 mx-auto mb-3" />
            <h3 className="text-lg font-bold text-slate-800 dark:text-white">
              {t('কোনো ফসল খুঁজে পাওয়া যায়নি', 'No crops matched your search')}
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-sm mx-auto">
              {t('অনুগ্রহ করে অন্য কোনো নাম লিখে খুঁজুন অথবা ক্যাটাগরি ফিল্টার পরিবর্তন করুন।', 'Try searching with another keyword or reset the category filter.')}
            </p>
            <button
              type="button"
              onClick={() => { setSearchQuery(''); setActiveCategory('all'); }}
              className="mt-4 px-4 py-2 bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 text-xs font-bold rounded-xl hover:bg-emerald-100 dark:hover:bg-emerald-900 transition-colors cursor-pointer"
            >
              {t('ফিল্টার রিসেট করুন', 'Reset Filters')}
            </button>
          </div>
        )}

      </div>

      {/* Crop Symptoms Modal */}
      <CropModal
        crop={selectedCrop}
        isOpen={!!selectedCrop}
        onClose={() => setSelectedCrop(null)}
        onConsult={() => {
          setSelectedCrop(null);
          setIsReportModalOpen(true);
        }}
      />

      {/* Problem Report Modal */}
      <ProblemReportModal
        isOpen={isReportModalOpen}
        onClose={() => setIsReportModalOpen(false)}
      />

    </div>
  );
};
