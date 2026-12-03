import React from 'react';

interface SectionHeadingProps {
  badge?: string;
  title: string;
  description?: string;
  align?: 'center' | 'left';
  className?: string;
}

export const SectionHeading: React.FC<SectionHeadingProps> = ({
  badge,
  title,
  description,
  align = 'center',
  className = ''
}) => {
  return (
    <div className={`max-w-3xl ${align === 'center' ? 'mx-auto text-center' : 'text-left'} mb-6 sm:mb-7 md:mb-8 ${className}`}>
      {badge && (
        <span className="inline-block px-3 py-1 mb-2 text-xs font-bold tracking-wide uppercase bg-emerald-100/90 dark:bg-emerald-950/70 text-emerald-800 dark:text-emerald-300 rounded-full border border-emerald-200/90 dark:border-emerald-800/80 shadow-2xs">
          {badge}
        </span>
      )}
      <h2 className="text-2xl sm:text-3xl md:text-[34px] font-extrabold text-slate-900 dark:text-white tracking-tight leading-snug">
        {title}
      </h2>
      {description && (
        <p className="mt-2 text-xs sm:text-sm md:text-base text-slate-600 dark:text-slate-300 leading-relaxed font-normal max-w-2xl mx-auto">
          {description}
        </p>
      )}
      <div className={`mt-3 flex ${align === 'center' ? 'justify-center' : 'justify-start'}`}>
        <div className="w-12 sm:w-14 h-1 bg-gradient-to-r from-emerald-500 to-emerald-300 dark:from-emerald-400 dark:to-teal-400 rounded-full" />
      </div>
    </div>
  );
};
