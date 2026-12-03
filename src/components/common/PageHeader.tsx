import React from 'react';

interface PageHeaderProps {
  badge?: string;
  badgeIcon?: React.ReactNode;
  badgeVariant?: 'emerald' | 'blue' | 'amber';
  title: string;
  description: string;
  className?: string;
  children?: React.ReactNode;
}

export const PageHeader: React.FC<PageHeaderProps> = ({
  badge,
  badgeIcon,
  badgeVariant = 'emerald',
  title,
  description,
  className = '',
  children
}) => {
  const badgeVariants = {
    emerald: 'bg-emerald-100/90 dark:bg-emerald-950/70 text-emerald-800 dark:text-emerald-300 border-emerald-200/90 dark:border-emerald-800/80',
    blue: 'bg-blue-100/90 dark:bg-blue-950/70 text-blue-800 dark:text-blue-300 border-blue-200/90 dark:border-blue-800/80',
    amber: 'bg-amber-100/90 dark:bg-amber-950/70 text-amber-800 dark:text-amber-300 border-amber-200/90 dark:border-amber-800/80',
  };

  return (
    <div className={`relative overflow-hidden bg-gradient-to-b from-emerald-50/70 via-slate-50/40 to-white dark:from-emerald-950/30 dark:via-slate-900/50 dark:to-[#0a1114] border-b border-slate-100 dark:border-slate-800/80 py-8 sm:py-10 md:py-12 ${className}`}>
      {/* Subtle background decorative shapes */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[700px] h-[260px] bg-gradient-to-tr from-emerald-200/20 via-green-100/15 dark:from-emerald-500/10 dark:via-teal-500/5 to-transparent blur-3xl -z-10 rounded-full pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mx-auto text-center space-y-3 sm:space-y-3.5">
          {badge && (
            <div className="inline-flex items-center gap-2 select-none">
              <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border shadow-2xs backdrop-blur-xs ${badgeVariants[badgeVariant]}`}>
                {badgeIcon && <span className="shrink-0">{badgeIcon}</span>}
                <span>{badge}</span>
              </span>
            </div>
          )}

          <h1 className="text-2xl sm:text-3xl md:text-4xl lg:text-[38px] font-extrabold text-slate-900 dark:text-white tracking-tight leading-tight sm:leading-snug">
            {title}
          </h1>

          <p className="text-xs sm:text-sm md:text-base text-slate-600 dark:text-slate-300 leading-relaxed font-normal max-w-2xl mx-auto">
            {description}
          </p>

          {children && (
            <div className="pt-2 sm:pt-2.5">
              {children}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
