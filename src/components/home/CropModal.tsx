import React from 'react';
import { Modal } from '../common/Modal';
import { Crop } from '../../data/cropsData';
import { useLanguage } from '../../context/LanguageContext';
import { AlertCircle, Calendar, ShieldCheck, Sparkles, Sprout } from 'lucide-react';
import { Button } from '../common/Button';

interface CropModalProps {
  crop: Crop | null;
  isOpen: boolean;
  onClose: () => void;
  onConsult: (cropId: string) => void;
}

export const CropModal: React.FC<CropModalProps> = ({
  crop,
  isOpen,
  onClose,
  onConsult
}) => {
  const { t } = useLanguage();

  if (!crop) return null;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={`${t(crop.nameBn, crop.nameEn)} — ${t('ফসল পরিচিতি ও স্বাস্থ্য গাইড', 'Crop Health Profile')}`}
      maxWidth="2xl"
    >
      <div className="space-y-6">
        
        {/* Top Image & Header */}
        <div className="relative h-48 sm:h-56 rounded-2xl overflow-hidden shadow-inner">
          <img
            src={crop.image}
            alt={crop.nameEn}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-black/20 to-transparent" />
          <div className="absolute bottom-4 left-4 right-4 text-white">
            <span className="text-xs px-2.5 py-0.5 rounded-full bg-emerald-600/90 font-medium inline-block mb-1">
              {t(crop.categoryBn, crop.categoryEn)}
            </span>
            <h3 className="text-2xl font-bold">{t(crop.nameBn, crop.nameEn)}</h3>
            <p className="text-xs text-slate-300 italic font-mono">{crop.botanicalName}</p>
          </div>
        </div>

        {/* Overview Description */}
        <div>
          <h4 className="text-sm font-bold text-slate-900 mb-1.5 uppercase tracking-wider">
            {t('ফসলের বিবরণ', 'Crop Overview')}
          </h4>
          <p className="text-sm text-slate-600 leading-relaxed">
            {t(crop.fullDescBn, crop.fullDescEn)}
          </p>
        </div>

        {/* Common Diseases & Anomaly Patterns */}
        <div>
          <h4 className="text-sm font-bold text-slate-900 mb-2.5 uppercase tracking-wider flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
            <span>{t('প্রধান সমর্থিত রোগ ও পোকা-মাকড়', 'Key Covered Diseases & Pests')}</span>
          </h4>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {(crop.commonDiseasesBn).map((diseaseBn, idx) => (
              <div 
                key={idx}
                className="p-3 rounded-xl bg-slate-50 border border-slate-200/80 flex items-start gap-2.5 text-xs text-slate-800"
              >
                <span className="w-2 h-2 rounded-full bg-emerald-500 mt-1.5 shrink-0" />
                <span className="font-medium">
                  {t(diseaseBn, crop.commonDiseasesEn[idx] || diseaseBn)}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Season & AI Coverage Badges */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
          <div className="p-3.5 rounded-xl bg-emerald-50/60 border border-emerald-100 flex items-start gap-2.5">
            <Calendar className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
            <div>
              <span className="text-xs font-bold text-emerald-900 block">{t('উপযুক্ত মৌসুম', 'Cultivation Season')}</span>
              <span className="text-xs text-emerald-800">{t(crop.seasonBn, crop.seasonEn)}</span>
            </div>
          </div>

          <div className="p-3.5 rounded-xl bg-blue-50/60 border border-blue-100 flex items-start gap-2.5">
            <Sparkles className="w-4 h-4 text-blue-700 shrink-0 mt-0.5" />
            <div>
              <span className="text-xs font-bold text-blue-900 block">{t('AI প্রাথমিক কভারেজ', 'AI Preliminary Model')}</span>
              <span className="text-xs text-blue-800">{t(crop.aiCoverageBn, crop.aiCoverageEn)}</span>
            </div>
          </div>
        </div>

        {/* Disclaimer Note */}
        <div className="p-3 bg-amber-50 rounded-xl border border-amber-200 flex items-start gap-2 text-xs text-amber-900">
          <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
          <span>
            {t(
              'সতর্কতা: ফসল ও পারিপার্শ্বিক পরিস্থিতির উপর ভিত্তি করে এআই এবং বিশেষজ্ঞ কভারেজ পরিবর্তিত হতে পারে।',
              'Notice: AI and expert coverage may vary depending on crop stage, weather, and field conditions.'
            )}
          </span>
        </div>

        {/* Footer Actions */}
        <div className="flex items-center justify-between pt-4 border-t border-slate-100">
          <Button variant="outline" size="sm" onClick={onClose}>
            {t('বন্ধ করুন', 'Close')}
          </Button>

          <Button
            variant="primary"
            size="md"
            icon={<Sprout className="w-4 h-4" />}
            onClick={() => {
              onClose();
              onConsult(crop.id);
            }}
          >
            {t(crop.nameBn + '-র সমস্যা জানান', 'Consult for ' + crop.nameEn)}
          </Button>
        </div>

      </div>
    </Modal>
  );
};

