import React from 'react';
import { CheckCircle2 } from 'lucide-react';

interface BadgeProps {
  children: React.ReactNode;
  variant?: 'emerald' | 'amber' | 'blue' | 'slate' | 'rose' | 'verified';
  size?: 'sm' | 'md';
  className?: string;
}

export const Badge: React.FC<BadgeProps> = ({
  children,
  variant = 'emerald',
  size = 'md',
  className = ''
}) => {
  const sizeStyles = {
    sm: 'text-xs px-2.5 py-0.5 font-medium rounded-full',
    md: 'text-xs md:text-sm px-3 py-1 font-medium rounded-full'
  };

  const variantStyles = {
    emerald: 'bg-emerald-50 text-emerald-700 border border-emerald-200/80',
    amber: 'bg-amber-50 text-amber-800 border border-amber-200/80',
    blue: 'bg-blue-50 text-blue-700 border border-blue-200/80',
    slate: 'bg-slate-100 text-slate-700 border border-slate-200',
    rose: 'bg-rose-50 text-rose-700 border border-rose-200/80',
    verified: 'bg-emerald-100 text-emerald-800 border border-emerald-300 inline-flex items-center gap-1 font-semibold'
  };

  if (variant === 'verified') {
    return (
      <span className={`${sizeStyles[size]} ${variantStyles.verified} ${className}`}>
        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 fill-emerald-100 shrink-0" />
        <span>{children}</span>
      </span>
    );
  }

  return (
    <span className={`${sizeStyles[size]} ${variantStyles[variant]} ${className}`}>
      {children}
    </span>
  );
};

