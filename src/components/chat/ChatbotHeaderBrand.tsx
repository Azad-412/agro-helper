import React from 'react';
import { useLanguage } from '../../context/LanguageContext';
import { useBrand } from '../../context/BrandContext';

interface ChatbotHeaderBrandProps {
  className?: string;
  isDarkOrGradient?: boolean;
}

export const ChatbotHeaderBrand: React.FC<ChatbotHeaderBrandProps> = ({
  className = '',
  isDarkOrGradient = false
}) => {
  const { language } = useLanguage();
  const isBn = language === 'bn';
  const { logoUrl, updatedAt } = useBrand();

  const resolvedLogoUrl = React.useMemo(() => {
    const rawUrl = logoUrl || '/uploads/branding/agrohelper-official-logo.png';
    const versionParam = updatedAt ? `?v=${new Date(updatedAt).getTime()}` : '';
    if (
      rawUrl.startsWith('data:') ||
      rawUrl.startsWith('blob:') ||
      rawUrl.startsWith('http://') ||
      rawUrl.startsWith('https://')
    ) {
      return rawUrl;
    }
    return `${rawUrl}${rawUrl.includes('?') ? '&' : '?'}${versionParam}`;
  }, [logoUrl, updatedAt]);

  return (
    <div className={`flex items-center gap-2.5 sm:gap-3 min-w-0 ${className}`}>
      <img
        src={resolvedLogoUrl}
        alt="AgroHelper"
        className="h-7 sm:h-8 md:h-9 w-auto max-w-[110px] sm:max-w-[130px] object-contain shrink-0 select-none"
        loading="eager"
      />
      <div className="min-w-0">
        <h1
          className={`text-xs sm:text-sm md:text-base font-bold leading-tight truncate ${
            isDarkOrGradient ? 'text-white' : 'text-slate-900 dark:text-white'
          }`}
        >
          {isBn ? 'এআই সহকারী' : 'AI Assistant'}
        </h1>
        <p
          className={`text-[10px] sm:text-[11px] md:text-xs leading-normal truncate ${
            isDarkOrGradient ? 'text-emerald-100' : 'text-slate-500 dark:text-slate-400'
          }`}
        >
          {isBn ? 'নতুন কৃষি সংক্রান্ত প্রশ্ন বা ছবি সংযুক্ত করুন' : 'Ask questions or attach crop photos'}
        </p>
      </div>
    </div>
  );
};

export default ChatbotHeaderBrand;
