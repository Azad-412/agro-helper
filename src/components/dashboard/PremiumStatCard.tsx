import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';

export interface PremiumStatCardProps {
  to?: string;
  icon: React.ReactNode;
  iconColor: string;
  iconBg: string;
  label: string;
  labelEn?: string;
  value: React.ReactNode;
  subText?: string;
  badge?: {
    text: string;
    variant?: 'success' | 'warning' | 'info' | 'purple' | 'rose';
  };
  trend?: {
    value: string;
    label: string;
    isPositive?: boolean;
  };
  sparklinePoints?: number[];
  accentBorder?: string;
}

export const PremiumStatCard: React.FC<PremiumStatCardProps> = ({
  to,
  icon,
  iconColor,
  iconBg,
  label,
  labelEn,
  value,
  subText,
  badge,
  trend,
  sparklinePoints,
  accentBorder
}) => {
  const badgeColors = {
    success: 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border-emerald-200/80 dark:border-emerald-800',
    warning: 'bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 border-amber-200/80 dark:border-amber-800',
    info: 'bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 border-blue-200/80 dark:border-blue-800',
    purple: 'bg-purple-50 dark:bg-purple-950/60 text-purple-700 dark:text-purple-300 border-purple-200/80 dark:border-purple-800',
    rose: 'bg-rose-50 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300 border-rose-200/80 dark:border-rose-800',
  };

  // Generate SVG path for micro sparkline if points provided
  const renderSparkline = () => {
    if (!sparklinePoints || sparklinePoints.length < 2) return null;
    const min = Math.min(...sparklinePoints);
    const max = Math.max(...sparklinePoints) || 1;
    const range = max - min || 1;
    const width = 56;
    const height = 20;

    const points = sparklinePoints
      .map((val, idx) => {
        const x = (idx / (sparklinePoints.length - 1)) * width;
        const y = height - ((val - min) / range) * (height - 4) - 2;
        return `${x.toFixed(1)},${y.toFixed(1)}`;
      })
      .join(' ');

    return (
      <svg className="w-14 h-5 overflow-visible opacity-70 group-hover:opacity-100 transition-opacity" viewBox={`0 0 ${width} ${height}`}>
        <polyline
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          points={points}
          className={iconColor}
        />
      </svg>
    );
  };

  const cardContent = (
    <div
      className={`relative overflow-hidden bg-white dark:bg-slate-900/95 p-4 sm:p-4.5 rounded-2xl border border-slate-200/90 dark:border-slate-800/90 shadow-2xs hover:shadow-lg hover:shadow-slate-200/50 dark:hover:shadow-black/60 hover:-translate-y-0.5 transition-all duration-200 group cursor-pointer flex flex-col justify-between ${
        accentBorder || 'hover:border-emerald-400 dark:hover:border-emerald-600'
      }`}
    >
      <div>
        {/* Top Header Row with Icon & Badge */}
        <div className="flex items-center justify-between gap-2 mb-2.5">
          <div
            className={`w-9 h-9 sm:w-10 sm:h-10 rounded-xl flex items-center justify-center shrink-0 shadow-2xs transition-transform duration-200 group-hover:scale-105 ${iconBg} ${iconColor}`}
          >
            {icon}
          </div>

          <div className="flex items-center gap-1.5">
            {badge && (
              <span
                className={`text-[9px] sm:text-[10px] font-bold px-2 py-0.5 rounded-full border ${badgeColors[badge.variant || 'success']}`}
              >
                {badge.text}
              </span>
            )}
            {to && (
              <span className="w-5 h-5 rounded-md bg-slate-50 dark:bg-slate-800 text-slate-400 group-hover:text-emerald-600 dark:group-hover:text-emerald-400 group-hover:bg-emerald-50 dark:group-hover:bg-emerald-950/60 flex items-center justify-center transition-all opacity-0 group-hover:opacity-100">
                <ArrowUpRight className="w-3 h-3" />
              </span>
            )}
          </div>
        </div>

        {/* Main Metric & Value */}
        <div className="flex items-baseline justify-between gap-2">
          <div className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white font-mono tracking-tight">
            {value}
          </div>
          {renderSparkline()}
        </div>

        {/* Label & Description */}
        <div className="mt-1 space-y-0.5">
          <h4 className="text-[11px] sm:text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wide group-hover:text-emerald-700 dark:group-hover:text-emerald-400 transition-colors line-clamp-1">
            {label}
          </h4>
          {labelEn && (
            <p className="text-[10px] font-medium text-slate-400 dark:text-slate-500 truncate">
              {labelEn}
            </p>
          )}
        </div>
      </div>

      {/* Footer Subtext or Trend */}
      {(subText || trend) && (
        <div className="mt-2.5 pt-2 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between text-[10px] sm:text-[11px]">
          {subText && (
            <span className="text-slate-500 dark:text-slate-400 font-medium truncate">
              {subText}
            </span>
          )}
          {trend && (
            <span
              className={`font-semibold shrink-0 ml-auto ${
                trend.isPositive !== false ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'
              }`}
            >
              {trend.value} <span className="text-[9px] text-slate-400 dark:text-slate-500 font-normal">{trend.label}</span>
            </span>
          )}
        </div>
      )}
    </div>
  );

  return to ? <Link to={to} className="block h-full">{cardContent}</Link> : cardContent;
};
