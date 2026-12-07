import React, { useState } from 'react';
import { SectionHeading } from '../common/SectionHeading';
import { CROPS_DATA, Crop } from '../../data/cropsData';
import { useLanguage } from '../../context/LanguageContext';
import { CropModal } from './CropModal';
import { Button } from '../common/Button';
import { AlertCircle, ArrowRight, Layers, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';

interface SupportedCropsProps {
  onOpenReportModal: () => void;
}

export const SupportedCrops: React.FC<SupportedCropsProps> = ({ onOpenReportModal }) => {
  const { t } = useLanguage();
  const [selectedCrop, setSelectedCrop] = useState<Crop | null>(null);

  // Showcase 3 primary staple and cash crops on home
  const showcaseCrops = CROPS_DATA.slice(0, 3);

  return (
    <section 
      id="crops" 
      className="pt-6 sm:pt-7 md:pt-8 lg:pt-9 pb-8 sm:pb-9 md:pb-11 bg-gradient-to-b from-white via-slate-50/30 to-white dark:from-[#0a1114] dark:via-slate-900/40 dark:to-[#0a1114] border-b border-slate-100 dark:border-slate-800/80 scroll-mt-12 transition-colors duration-200"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Compact & Clean Section Heading */}
        <SectionHeading
          badge={t('সমর্থিত ফসলসমূহ', 'Supported Crops')}
          title={t('বাংলাদেশের প্রধান অর্থকরী ফসল', 'Key Cash & Staple Crops')}
          description={t(
            'আমরা টমেটো, ধান এবং আলুর উপর বিশেষ গুরুত্ব দিয়ে শুরু করেছি। প্রতিটি ফসলের জন্য রয়েছে বিশেষায়িত রোগ ডেটাবেজ ও অভিজ্ঞ কৃষি বিজ্ঞানী প্যানেল।',
            'Commencing with focused coverage for Tomato, Rice, and Potato—powered by deep localized disease datasets and veteran agronomists.'
          )}
          className="mb-6 sm:mb-7 md:mb-8"
        />

        {/* Crops 3-Card Grid with Consistent Premium Design */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 sm:gap-6">
          {showcaseCrops.map((crop) => (
            <div
              key={crop.id}
              className="group bg-white dark:bg-slate-900/80 rounded-2xl sm:rounded-3xl overflow-hidden border border-slate-200/90 dark:border-slate-800 hover:border-emerald-400 dark:hover:border-emerald-500 shadow-2xs hover:shadow-md transition-all duration-300 flex flex-col justify-between h-full hover:-translate-y-1"
            >
              <div>
                {/* Image Container with Consistent Aspect Ratio & Rounded Top */}
                <div className="relative h-48 sm:h-52 w-full overflow-hidden bg-slate-100 dark:bg-slate-800 rounded-t-2xl sm:rounded-t-3xl">
                  <img
                    src={crop.image}
                    alt={crop.nameEn}
                    className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
                    loading="lazy"
                  />
                  {/* Subtle Dark Gradient Overlay for Typography Contrast */}
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/25 to-transparent pointer-events-none" />
                  
                  {/* Top Category Badge */}
                  <div className="absolute top-3 left-3 bg-white/95 dark:bg-slate-900/90 backdrop-blur-xs text-slate-800 dark:text-slate-200 text-[11px] font-bold px-2.5 py-0.5 rounded-full shadow-2xs border border-white/60 dark:border-slate-700">
                    {t(crop.categoryBn, crop.categoryEn)}
                  </div>

                  {/* Crop Names on Image Bottom */}
                  <div className="absolute bottom-3 left-4 right-4 text-white">
                    <div className="flex items-baseline gap-2">
                      <h3 className="text-xl sm:text-2xl font-extrabold tracking-tight drop-shadow-xs text-white">
                        {crop.nameBn}
                      </h3>
                      <span className="text-xs sm:text-sm font-medium text-slate-200 drop-shadow-xs">
                        / {crop.nameEn}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Card Body with Balanced Spacing */}
                <div className="p-5 sm:p-6 space-y-3">
                  {/* Scientific Botanical Name */}
                  <div className="text-[11px] font-medium text-emerald-700 dark:text-emerald-400 italic">
                    {crop.botanicalName}
                  </div>

                  {/* Short Description */}
                  <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 line-clamp-2 leading-relaxed font-normal">
                    {t(crop.shortDescBn, crop.shortDescEn)}
                  </p>

                  {/* Prevalent Diseases Pills */}
                  <div className="space-y-1.5 pt-1">
                    <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider block">
                      {t('সাধারণ রোগ ও লক্ষণ:', 'Common Diseases:')}
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {crop.commonDiseasesBn.slice(0, 3).map((disease, idx) => (
                        <span
                          key={idx}
                          className="text-[11px] font-medium px-2 py-0.5 rounded-md bg-rose-50 dark:bg-rose-950/40 text-rose-800 dark:text-rose-300 border border-rose-100 dark:border-rose-900/50 flex items-center gap-1"
                        >
                          <AlertCircle className="w-2.5 h-2.5 text-rose-500 shrink-0" />
                          <span className="line-clamp-1">{t(disease, crop.commonDiseasesEn[idx] || disease)}</span>
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* Card Footer Buttons - Anchored Evenly to Bottom */}
              <div className="p-5 sm:p-6 pt-0 mt-auto flex items-center gap-2.5 border-t border-slate-100 dark:border-slate-800 pt-3.5">
                <Button
                  variant="outline"
                  size="sm"
                  fullWidth
                  onClick={() => setSelectedCrop(crop)}
                >
                  {t('রোগের লক্ষণ দেখুন', 'View Symptoms')}
                </Button>
                
                <Button
                  variant="primary"
                  size="sm"
                  fullWidth
                  onClick={onOpenReportModal}
                >
                  {t('সমস্যা জানান', 'Report Issue')}
                </Button>
              </div>

            </div>
          ))}
        </div>

        {/* Explore All Crops Link / Button */}
        <div className="mt-6 sm:mt-8 text-center">
          <Link to="/crops" className="inline-block">
            <Button
              variant="secondary"
              size="md"
              icon={<Layers className="w-4 h-4 text-emerald-700 dark:text-emerald-400" />}
              iconPosition="left"
            >
              {t('সকল ৮টি ফসলের পূর্ণাঙ্গ প্রোফাইল দেখুন →', 'Explore All 8 Supported Crops →')}
            </Button>
          </Link>
        </div>

      </div>

      {/* Crop Symptoms Modal */}
      <CropModal
        crop={selectedCrop}
        isOpen={!!selectedCrop}
        onClose={() => setSelectedCrop(null)}
        onConsult={() => {
          setSelectedCrop(null);
          onOpenReportModal();
        }}
      />
    </section>
  );
};
