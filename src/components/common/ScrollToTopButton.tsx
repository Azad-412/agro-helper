import React, { useState, useEffect } from 'react';
import { ArrowUp } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';

export const ScrollToTopButton: React.FC = () => {
  const { t } = useLanguage();
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 320) {
        setIsVisible(true);
      } else {
        setIsVisible(false);
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });
  };

  return (
    <button
      type="button"
      onClick={scrollToTop}
      aria-label={t('পৃষ্ঠার শুরুতে যান', 'Scroll to top')}
      title={t('পৃষ্ঠার শুরুতে যান', 'Scroll to top')}
      className={`fixed z-40 bottom-5 right-5 sm:bottom-6 sm:right-6 w-10 h-10 sm:w-11 sm:h-11 rounded-2xl bg-emerald-600 hover:bg-emerald-500 active:scale-90 text-white shadow-lg shadow-emerald-900/25 border border-emerald-400/30 flex items-center justify-center transition-all duration-300 cursor-pointer backdrop-blur-xs focus:outline-hidden focus:ring-2 focus:ring-emerald-400/50 ${
        isVisible
          ? 'opacity-100 translate-y-0 scale-100 pointer-events-auto'
          : 'opacity-0 translate-y-4 scale-75 pointer-events-none'
      }`}
    >
      <ArrowUp className="w-5 h-5 stroke-[2.5]" />
    </button>
  );
};

