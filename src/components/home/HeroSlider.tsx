import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { 
  Sparkles, 
  ChevronLeft, 
  ChevronRight, 
  ArrowRight, 
  Smartphone,
  ShieldCheck,
  CheckCircle2,
  Camera,
  HeartHandshake
} from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';

interface HeroSliderProps {
  onOpenReportModal: () => void;
  onOpenAuthModal?: () => void;
}

export const HeroSlider: React.FC<HeroSliderProps> = ({
  onOpenReportModal
}) => {
  const { t } = useLanguage();
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const totalSlides = 4;
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Auto transition every 5.5 seconds if not hovered/paused
  useEffect(() => {
    if (isPaused) return;

    timeoutRef.current = setTimeout(() => {
      setCurrentSlide((prev) => (prev + 1) % totalSlides);
    }, 5500);

    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, [currentSlide, isPaused]);

  const handlePrev = () => {
    setCurrentSlide((prev) => (prev - 1 + totalSlides) % totalSlides);
  };

  const handleNext = () => {
    setCurrentSlide((prev) => (prev + 1) % totalSlides);
  };

  const slides = [
    // SLIDE 1
    {
      badgeBn: 'স্মার্ট কৃষি সমাধান',
      badgeEn: 'Smart Agricultural Solution',
      headlineBn: 'ফসলের সমস্যার স্মার্ট সমাধান, এখন আপনার হাতের মুঠোয়',
      headlineEn: 'Smart Crop Problem Solutions, Right in Your Hands',
      descBn: 'আক্রান্ত ফসলের সমস্যা জানান এবং অভিজ্ঞ কৃষিবিজ্ঞানীদের থেকে বৈজ্ঞানিক ফসল পরিচর্যা পরিকল্পনা নিন।',
      descEn: 'Report crop problems easily and receive verified scientific care plans from agricultural scientists.',
      primaryBtnBn: 'ফসলের সমস্যা জানান',
      primaryBtnEn: 'Report Crop Problem',
      onPrimaryClick: onOpenReportModal,
      bgImage: 'https://images.unsplash.com/photo-1500937386664-56d1dfef3854?auto=format&fit=crop&w=1920&q=80',
      tagBn: 'সহজ ৪ ধাপে নিরাময়',
      tagEn: 'Simple 4-Step Care'
    },
    // SLIDE 2
    {
      badgeBn: 'ফটো ডায়াগনস্টিক',
      badgeEn: 'Visual Diagnostic',
      headlineBn: 'ছবি তুলে জানান আপনার ফসলের সমস্যা',
      headlineEn: 'Snap a Photo to Report Your Crop Problem',
      descBn: 'আক্রান্ত পাতা ও কাণ্ডের স্পষ্ট ছবি আপলোড করে নিমেষেই কৃষি বিশেষজ্ঞদের সাথে যুক্ত হোন।',
      descEn: 'Upload clear photos of infected leaves and describe symptoms to connect with agronomists.',
      primaryBtnBn: 'সমস্যা জানান',
      primaryBtnEn: 'Submit Problem',
      onPrimaryClick: onOpenReportModal,
      bgImage: 'https://images.unsplash.com/photo-1592924357228-91a4daadcfea?auto=format&fit=crop&w=1920&q=80',
      tagBn: '৮+ প্রধান ফসল সমর্থিত',
      tagEn: 'Supports 8+ Crops'
    },
    // SLIDE 3
    {
      badgeBn: 'বৈজ্ঞানিক দ্বিমুখী সুরক্ষা',
      badgeEn: 'Two-Tier Verification',
      headlineBn: 'AI প্রাথমিক বিশ্লেষণ ও বিশেষজ্ঞের পরামর্শ',
      headlineEn: 'AI Preliminary Scan & Expert Guidance',
      descBn: 'এআই তাৎক্ষণিক প্রাথমিক লক্ষণ স্ক্রিন করে এবং অনুমোদিত কৃষিবিদরা দেন নিরাপদ ও সঠিক পরামর্শ।',
      descEn: 'AI delivers instantaneous preliminary screening, followed by verified care plans from certified agronomists.',
      primaryBtnBn: 'কীভাবে কাজ করে দেখুন',
      primaryBtnEn: 'See How It Works',
      primaryLink: '/how-it-works',
      bgImage: 'https://images.unsplash.com/photo-1536657464919-892534f60d6e?auto=format&fit=crop&w=1920&q=80',
      tagBn: 'যাচাইকৃত কৃষি বিশেষজ্ঞ',
      tagEn: 'Verified Specialists'
    },
    // SLIDE 4
    {
      badgeBn: 'সার্বক্ষণিক সহায়তা',
      badgeEn: 'Full Cycle Care',
      headlineBn: 'আপনার ফসলের পাশে, সবসময়',
      headlineEn: 'By Your Crop’s Side, Always',
      descBn: 'সুস্থ না হওয়া পর্যন্ত ফলো-আপ ট্র্যাকিং ও ধারাবাহিক ফসল পরিচর্যা পরিকল্পনা নিয়ে আমরা প্রস্তুত।',
      descEn: 'Continuous follow-up tracking and personalized care planning until your harvest achieves full vigor.',
      primaryBtnBn: 'আজই শুরু করুন',
      primaryBtnEn: 'Get Started Today',
      primaryLink: '/services',
      bgImage: 'https://images.unsplash.com/photo-1518977676601-b53f82aba655?auto=format&fit=crop&w=1920&q=80',
      tagBn: 'ফলো-আপ সেবা নিশ্চিত',
      tagEn: 'Follow-up Guarantee'
    }
  ];

  const current = slides[currentSlide];

  return (
    <section 
      className="relative w-full overflow-hidden bg-slate-950 text-white select-none transition-all duration-300 h-[150px] md:h-[250px] lg:h-[400px]"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onTouchStart={() => setIsPaused(true)}
      onTouchEnd={() => setIsPaused(false)}
      aria-label="Hero Banner Slider"
    >
      {/* Background Image Carousel with Smooth Fade */}
      {slides.map((slide, idx) => (
        <div
          key={idx}
          className={`absolute inset-0 w-full h-[150px] md:h-[250px] lg:h-[400px] transition-opacity duration-700 ease-in-out ${
            idx === currentSlide ? 'opacity-100 z-0' : 'opacity-0 z-0 pointer-events-none'
          }`}
        >
          <img
            src={slide.bgImage}
            alt={slide.headlineEn}
            className="w-full h-full object-cover object-center"
            loading={idx === 0 ? 'eager' : 'lazy'}
          />
        </div>
      ))}

      {/* Premium Dark & Emerald Gradient Overlays for High Legibility */}
      <div className="absolute inset-0 z-1 bg-gradient-to-r from-slate-950/95 via-slate-950/75 to-emerald-950/40 pointer-events-none" />
      <div className="absolute inset-0 z-1 bg-gradient-to-t from-slate-950/70 via-transparent to-black/20 pointer-events-none" />

      {/* Main Slide Content Wrapper */}
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-full flex items-center">
        <div className="max-w-2xl w-full">
          
          {/* Top Pill Badge (Visible on Tablet & Desktop) */}
          <div className="hidden md:inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 text-[10px] lg:text-xs font-semibold backdrop-blur-xs mb-1.5 lg:mb-3">
            <Sparkles className="w-3 h-3 lg:w-3.5 lg:h-3.5 text-emerald-400" />
            <span>{t(current.badgeBn, current.badgeEn)}</span>
            <span className="text-emerald-400/60">•</span>
            <span className="text-[10px] text-emerald-200">{t(current.tagBn, current.tagEn)}</span>
          </div>

          {/* Headline - Exact Responsive Font Hierarchy to fit 150px / 250px / 400px */}
          <h1 className="font-extrabold text-white tracking-tight leading-snug drop-shadow-sm text-sm sm:text-base md:text-xl lg:text-3xl xl:text-4xl line-clamp-2">
            {t(current.headlineBn, current.headlineEn)}
          </h1>

          {/* Short Description - Hidden on 150px mobile, 1-line on tablet, 2-lines on desktop */}
          <p className="hidden md:block text-slate-200 font-normal leading-relaxed text-xs lg:text-sm xl:text-base line-clamp-1 lg:line-clamp-2 mt-1.5 lg:mt-3 max-w-xl">
            {t(current.descBn, current.descEn)}
          </p>

          {/* Call to Action Button */}
          <div className="mt-2 sm:mt-2.5 md:mt-3.5 lg:mt-5 flex items-center gap-3">
            {current.primaryLink ? (
              <Link to={current.primaryLink} className="inline-block">
                <button
                  type="button"
                  className="inline-flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-500 active:scale-95 text-white font-bold rounded-lg lg:rounded-xl transition-all shadow-md shadow-emerald-900/30 cursor-pointer text-[10px] sm:text-xs md:text-xs lg:text-sm py-1 px-2.5 sm:py-1.5 sm:px-3 md:py-2 md:px-4 lg:py-2.5 lg:px-5"
                >
                  <span>{t(current.primaryBtnBn, current.primaryBtnEn)}</span>
                  <ArrowRight className="w-3 h-3 md:w-3.5 md:h-3.5 lg:w-4 lg:h-4" />
                </button>
              </Link>
            ) : (
              <button
                type="button"
                onClick={current.onPrimaryClick}
                className="inline-flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-500 active:scale-95 text-white font-bold rounded-lg lg:rounded-xl transition-all shadow-md shadow-emerald-900/30 cursor-pointer text-[10px] sm:text-xs md:text-xs lg:text-sm py-1 px-2.5 sm:py-1.5 sm:px-3 md:py-2 md:px-4 lg:py-2.5 lg:px-5"
              >
                <Smartphone className="w-3 h-3 md:w-3.5 md:h-3.5 lg:w-4 lg:h-4" />
                <span>{t(current.primaryBtnBn, current.primaryBtnEn)}</span>
              </button>
            )}

            {/* Subtle trust tag (Desktop only) */}
            <div className="hidden lg:flex items-center gap-1.5 text-xs text-emerald-300/90 font-medium pl-1">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              <span>{t('১০০% নিরাপদ ও যাচাইকৃত পরামর্শ', '100% Safe & Verified Advice')}</span>
            </div>
          </div>

        </div>
      </div>

      {/* Previous / Next Arrow Controls - Responsive Visibility */}
      {/* Hidden on 150px Mobile to avoid overcrowding; Compact on Tablet; Full on Desktop */}
      <button
        type="button"
        onClick={handlePrev}
        className="hidden md:flex absolute left-3 lg:left-6 top-1/2 -translate-y-1/2 z-20 rounded-full bg-slate-900/60 hover:bg-emerald-600 text-white border border-slate-700/60 items-center justify-center transition-all duration-200 cursor-pointer backdrop-blur-xs w-7 h-7 lg:w-10 lg:h-10"
        aria-label="Previous Slide"
      >
        <ChevronLeft className="w-4 h-4 lg:w-5 lg:h-5" />
      </button>

      <button
        type="button"
        onClick={handleNext}
        className="hidden md:flex absolute right-3 lg:right-6 top-1/2 -translate-y-1/2 z-20 rounded-full bg-slate-900/60 hover:bg-emerald-600 text-white border border-slate-700/60 items-center justify-center transition-all duration-200 cursor-pointer backdrop-blur-xs w-7 h-7 lg:w-10 lg:h-10"
        aria-label="Next Slide"
      >
        <ChevronRight className="w-4 h-4 lg:w-5 lg:h-5" />
      </button>

      {/* Clickable Dot Indicators at Bottom */}
      <div className="absolute z-20 left-1/2 -translate-x-1/2 flex items-center gap-1.5 sm:gap-2 bottom-1.5 sm:bottom-2 md:bottom-2.5 lg:bottom-4">
        {slides.map((_, idx) => (
          <button
            key={idx}
            type="button"
            onClick={() => setCurrentSlide(idx)}
            className={`rounded-full transition-all duration-300 cursor-pointer ${
              idx === currentSlide
                ? 'bg-emerald-500 shadow-sm shadow-emerald-500/50 w-5 sm:w-6 lg:w-7 h-1 sm:h-1.5 lg:h-2'
                : 'bg-white/40 hover:bg-white/80 w-1 sm:w-1.5 lg:w-2 h-1 sm:h-1.5 lg:h-2'
            }`}
            aria-label={`Go to slide ${idx + 1}`}
          />
        ))}
      </div>

    </section>
  );
};
