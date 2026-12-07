import React, { useState } from 'react';
import {
  Camera,
  UploadCloud,
  Sparkles,
  CheckCircle2,
  ArrowRight,
  AlertCircle,
  FileText,
  UserCheck
} from 'lucide-react';
import { Modal } from '../common/Modal';
import { Button } from '../common/Button';
import { useLanguage } from '../../context/LanguageContext';
import { useToast } from '../common/Toast';

interface ProblemReportModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const ProblemReportModal: React.FC<ProblemReportModalProps> = ({ isOpen, onClose }) => {
  const { t } = useLanguage();
  const { showToast } = useToast();
  const [step, setStep] = useState<number>(1);
  const [selectedCrop, setSelectedCrop] = useState<string>('tomato');
  const [symptomText, setSymptomText] = useState<string>('পাতার প্রান্তে পোড়া দাগ ও হলুদ বর্ণ দেখা যাচ্ছে। ২-৩ দিনে বিস্তার বাড়ছে।');
  const [hasPhoto, setHasPhoto] = useState<boolean>(true);
  const [isSimulating, setIsSimulating] = useState<boolean>(false);

  const resetForm = () => {
    setStep(1);
    setIsSimulating(false);
  };

  const handleNextStep = () => {
    if (step === 2) {
      setIsSimulating(true);
      setTimeout(() => {
        setIsSimulating(false);
        setStep(3);
      }, 1200);
    } else if (step === 3) {
      setStep(4);
    } else {
      setStep((prev) => prev + 1);
    }
  };

  const handleFinalSubmit = () => {
    showToast(t('আপনার ফসলের সমস্যা বিশেষজ্ঞের কাছে সফলভাবে পাঠানো হয়েছে!', 'Your crop case has been successfully submitted to verified experts!'), 'success');
    onClose();
    resetForm();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={() => {
        onClose();
        resetForm();
      }}
      title={t('ফসলের সমস্যা জানান (Phase 1 ইন্টারঅ্যাক্টিভ প্রিভিউ)', 'Submit Crop Problem (Phase 1 Interactive Preview)')}
      maxWidth="2xl"
    >
      <div className="space-y-6">

        {/* Step Indicator */}
        <div className="flex items-center justify-between border-b border-slate-100 pb-4">
          {[
            { num: 1, label: t('ফসল নির্বাচন', 'Crop') },
            { num: 2, label: t('ছবি ও তথ্য', 'Photo & Info') },
            { num: 3, label: t('AI প্রাথমিক বিশ্লেষণ', 'AI Screening') },
            { num: 4, label: t('বিশেষজ্ঞ জমা', 'Expert Queue') }
          ].map((item) => (
            <div key={item.num} className="flex items-center gap-2">
              <div
                className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold ${step === item.num
                    ? 'bg-emerald-600 text-white ring-4 ring-emerald-100'
                    : step > item.num
                      ? 'bg-emerald-100 text-emerald-800'
                      : 'bg-slate-100 text-slate-400'
                  }`}
              >
                {step > item.num ? '✓' : item.num}
              </div>
              <span className={`text-xs hidden sm:inline ${step === item.num ? 'font-semibold text-slate-900' : 'text-slate-500'}`}>
                {item.label}
              </span>
            </div>
          ))}
        </div>

        {/* Step 1: Select Crop */}
        {step === 1 && (
          <div className="space-y-4">
            <h4 className="text-base font-semibold text-slate-900">
              {t('ধাপ ১: কোন ফসলে সমস্যা দেখা দিয়েছে?', 'Step 1: Which crop is facing problems?')}
            </h4>
            <div className="grid grid-cols-3 gap-3">
              {[
                { id: 'tomato', nameBn: 'টমেটো', nameEn: 'Tomato', emoji: '🍅', descBn: 'ব্লাইট ও পাতা কোঁকড়ানো' },
                { id: 'rice', nameBn: 'ধান', nameEn: 'Rice', emoji: '🌾', descBn: 'ব্লাস্ট ও মাজরা পোকা' },
                { id: 'potato', nameBn: 'আলু', nameEn: 'Potato', emoji: '🥔', descBn: 'নাবি ধসা ও দাগ' }
              ].map((crop) => (
                <button
                  key={crop.id}
                  type="button"
                  onClick={() => setSelectedCrop(crop.id)}
                  className={`p-4 rounded-xl border text-center transition-all cursor-pointer ${selectedCrop === crop.id
                      ? 'border-emerald-600 bg-emerald-50/70 shadow-sm'
                      : 'border-slate-200 hover:border-slate-300 bg-white'
                    }`}
                >
                  <span className="text-3xl block mb-1">{crop.emoji}</span>
                  <p className="font-bold text-slate-900 text-sm">{t(crop.nameBn, crop.nameEn)}</p>
                  <p className="text-[11px] text-slate-500 mt-1">{crop.descBn}</p>
                </button>
              ))}
            </div>

            <div className="p-3 bg-amber-50 rounded-xl border border-amber-200 flex items-start gap-2.5 text-xs text-amber-900">
              <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
              <span>
                {t(
                  'নোট: Phase 1-এ টমেটো, ধান এবং আলুর জন্য প্রাথমিক রোগ কভারেজ প্রস্তুত রয়েছে। অন্যান্য ফসল শীঘ্রই যুক্ত হবে।',
                  'Note: Preliminary disease coverage is available for Tomato, Rice, and Potato in Phase 1. More crops coming soon.'
                )}
              </span>
            </div>
          </div>
        )}

        {/* Step 2: Upload Photo and Details */}
        {step === 2 && (
          <div className="space-y-4">
            <h4 className="text-base font-semibold text-slate-900">
              {t('ধাপ ২: আক্রান্ত পাতার ছবি এবং লক্ষণ লিখুন', 'Step 2: Upload infected crop photo & symptoms')}
            </h4>

            {/* Photo drop area */}
            <div
              className={`border-2 border-dashed rounded-2xl p-6 text-center transition-all cursor-pointer ${hasPhoto ? 'border-emerald-500 bg-emerald-50/30' : 'border-slate-300 hover:border-slate-400 bg-slate-50'
                }`}
              onClick={() => setHasPhoto(!hasPhoto)}
            >
              <div className="w-12 h-12 mx-auto rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mb-2">
                {hasPhoto ? <Camera className="w-6 h-6" /> : <UploadCloud className="w-6 h-6" />}
              </div>
              <p className="text-sm font-semibold text-slate-800">
                {hasPhoto
                  ? t('নমুনা ছবি সংযুক্ত করা হয়েছে (sample_crop_leaf.jpg)', 'Sample photo attached (sample_crop_leaf.jpg)')
                  : t('ছবি আপলোড করতে ক্লিক করুন অথবা ফাইল টেনে আনুন', 'Click to upload or drag photo here')}
              </p>
              <p className="text-xs text-slate-500 mt-1">
                {t('দিনের স্বাভাবিক আলোতে পাতার সামনের ও পেছনের স্পষ্ট ছবি দিন', 'Provide clear daylight close-ups of front and back leaf surfaces')}
              </p>
            </div>

            {/* Description textarea */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                {t('সমস্যার সংক্ষিপ্ত বিবরণ (বাংলা বা ইংরেজি)', 'Brief Description of Symptoms')}
              </label>
              <textarea
                value={symptomText}
                onChange={(e) => setSymptomText(e.target.value)}
                rows={3}
                className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-300 focus:outline-hidden focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600"
                placeholder={t('লক্ষণ বর্ণনা করুন...', 'Describe symptoms...')}
              />
            </div>
          </div>
        )}

        {/* Step 3: AI Preliminary Analysis */}
        {step === 3 && (
          <div className="space-y-4">
            <div className="p-4 rounded-xl bg-gradient-to-r from-emerald-50 to-teal-50 border border-emerald-200">
              <div className="flex items-center gap-2 text-emerald-800 font-semibold text-sm mb-1">
                <Sparkles className="w-4 h-4 text-emerald-600 animate-spin" />
                <span>{t('AgroHelper এআই প্রাথমিক রোগ স্ক্যানিং ফলাফল', 'AgroHelper AI Preliminary Diagnostic Scan')}</span>
              </div>
              <p className="text-xs text-slate-600">
                {t('চিত্র ও বর্ণনার ওপর ভিত্তি করে সম্ভাব্য প্রাথমিক রোগ নির্ধারণ করা হয়েছে:', 'Identified possible preliminary disease patterns from visual symptoms:')}
              </p>
            </div>

            <div className="border border-slate-200 rounded-xl p-4 bg-white space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <h5 className="font-bold text-slate-900 text-base">
                    {selectedCrop === 'tomato'
                      ? t('নাবি ধসা বা লেইট ব্লাইট (Late Blight)', 'Late Blight (Phytophthora infestans)')
                      : selectedCrop === 'rice'
                        ? t('পাতার ব্লাস্ট রোগ (Leaf Blast)', 'Leaf Blast (Magnaporthe oryzae)')
                        : t('আলুর আগাম ধসা (Early Blight)', 'Early Blight (Alternaria solani)')}
                  </h5>
                  <p className="text-xs text-slate-500">
                    {t('ছত্রাকজনিত সংক্রমণ লক্ষণ', 'Fungal infection symptoms')}
                  </p>
                </div>
                <div className="text-right">
                  <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800">
                    {t('ডেমো / প্রাথমিক উদাহরণ', 'Demo / Preliminary Example')}
                  </span>
                </div>
              </div>

              {/* Progress bar */}
              <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                <div className="bg-emerald-600 h-full w-[80%] rounded-full" />
              </div>

              {/* Crucial Disclaimer Required by Prompt */}
              <div className="p-3 bg-amber-50/80 rounded-lg border border-amber-200 text-xs text-amber-900 flex items-start gap-2">
                <AlertCircle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                <div>
                  <strong className="font-semibold block mb-0.5">
                    {t('জরুরি সতর্কতা (Important Disclaimer):', 'Important Disclaimer:')}
                  </strong>
                  <span>
                    {t(
                      'এটি এআই-এর প্রাথমিক ডেমো লক্ষণ অনুমান। চূড়ান্ত ও নিরাপদ ফসল পরিচর্যা পরিকল্পনার জন্য একজন অনুমোদিত কৃষি বিশেষজ্ঞের রিভিউ আবশ্যক।',
                      'This is a preliminary demo symptom screening. Safe and effective care plans require verified agricultural specialist review.'
                    )}
                  </span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Step 4: Ready to dispatch to verified specialist */}
        {step === 4 && (
          <div className="space-y-4 text-center py-2">
            <div className="w-14 h-14 mx-auto rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center">
              <UserCheck className="w-8 h-8" />
            </div>

            <h4 className="text-lg font-bold text-slate-900">
              {t('বিশেষজ্ঞের কাছে পাঠানোর জন্য প্রস্তুত', 'Ready to Submit to Verified Specialists')}
            </h4>

            <p className="text-sm text-slate-600 max-w-md mx-auto">
              {t(
                'আপনার ফসল: ' + (selectedCrop === 'tomato' ? 'টমেটো' : selectedCrop === 'rice' ? 'ধান' : 'আলু') + '। যাচাইকৃত কৃষি বিজ্ঞানী আপনার ছবির লক্ষণ পরীক্ষা করে অ্যাপে লিখিত পরিচর্যা পরিকল্পনা ও অডিও পরামর্শ পাঠাবেন।',
                'Your crop case will be assigned to a verified agricultural specialist for a definitive care plan and expert advice.'
              )}
            </p>

            <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 text-left text-xs space-y-1.5 max-w-md mx-auto">
              <div className="flex justify-between text-slate-600">
                <span>{t('কেস আইডি:', 'Case ID:')}</span>
                <span className="font-mono font-bold text-slate-800">#AG-2026-9481</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>{t('বরাদ্দকৃত বিজ্ঞানী:', 'Assigned Specialist:')}</span>
                <span className="font-medium text-emerald-700">{t('ড. তানভীর আহমেদ (নমুনা প্রোফাইল)', 'Dr. Tanvir Ahmed (Sample Profile)')}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>{t('প্রত্যাশিত পরামর্শের সময়:', 'Expected Care Plan:')}</span>
                <span className="font-medium text-slate-800">{t('২ থেকে ৪ ঘন্টার মধ্যে', 'Within 2 to 4 hours')}</span>
              </div>
            </div>
          </div>
        )}

        {/* Actions Footer */}
        <div className="flex items-center justify-between pt-4 border-t border-slate-100">
          {step > 1 && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => setStep((prev) => prev - 1)}
              disabled={isSimulating}
            >
              {t('পূর্ববর্তী ধাপ', 'Back')}
            </Button>
          )}

          <div className="ml-auto">
            {step < 4 ? (
              <Button
                variant="primary"
                size="md"
                onClick={handleNextStep}
                disabled={isSimulating}
                icon={isSimulating ? <Sparkles className="w-4 h-4 animate-spin" /> : <ArrowRight className="w-4 h-4" />}
                iconPosition="right"
              >
                {isSimulating
                  ? t('AI বিশ্লেষণ চলছে...', 'Analyzing with AI...')
                  : step === 2
                    ? t('AI স্ক্যান শুরু করুন', 'Start AI Scan')
                    : t('পরবর্তী ধাপ', 'Next Step')}
              </Button>
            ) : (
              <Button
                variant="primary"
                size="md"
                onClick={handleFinalSubmit}
                icon={<CheckCircle2 className="w-4 h-4" />}
              >
                {t('বিশেষজ্ঞের কাছে জমা দিন', 'Confirm & Send to Expert')}
              </Button>
            )}
          </div>
        </div>

      </div>
    </Modal>
  );
};

