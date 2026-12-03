import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Sprout } from 'lucide-react';
import { useBrand } from '../../context/BrandContext';

export interface LogoProps {
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  showText?: boolean;
  showTagline?: boolean;
  linkTo?: string | null;
  className?: string;
  iconOnly?: boolean;
  variant?: 'light' | 'dark' | 'auto';
}

export const Logo: React.FC<LogoProps> = ({
  size = 'md',
  showText = true,
  showTagline = false,
  linkTo = '/',
  className = '',
  iconOnly = false
}) => {
  const { appName, tagline, logoUrl, updatedAt } = useBrand();
  const [imgFailed, setImgFailed] = useState(false);

  // Reset error state whenever the global logo URL or timestamp changes
  useEffect(() => {
    setImgFailed(false);
  }, [logoUrl, updatedAt]);

  // Sizing for the pure PNG image (larger, aspect ratio preserved, full transparency, no container box)
  const imageSizes = {
    xs: 'h-6 sm:h-7',
    sm: 'h-8 sm:h-9',
    md: 'h-9 sm:h-10 md:h-11',
    lg: 'h-11 sm:h-12 md:h-14',
    xl: 'h-14 sm:h-16 md:h-20'
  };

  // Fallback icon container sizes (when image fails or no custom logo)
  const fallbackSizeClasses = {
    xs: {
      container: 'w-6 h-6 rounded-md',
      icon: 'w-3.5 h-3.5',
      text: 'text-sm font-bold',
      tagline: 'text-[8px]'
    },
    sm: {
      container: 'w-8 h-8 rounded-lg',
      icon: 'w-4 h-4',
      text: 'text-base font-bold',
      tagline: 'text-[9px]'
    },
    md: {
      container: 'w-10 h-10 rounded-xl',
      icon: 'w-5 h-5',
      text: 'text-xl font-bold',
      tagline: 'text-[11px]'
    },
    lg: {
      container: 'w-12 h-12 rounded-2xl',
      icon: 'w-7 h-7',
      text: 'text-2xl font-black',
      tagline: 'text-xs'
    },
    xl: {
      container: 'w-16 h-16 rounded-3xl',
      icon: 'w-9 h-9',
      text: 'text-3xl font-black',
      tagline: 'text-sm'
    }
  };

  const currentFallback = fallbackSizeClasses[size];

  // Build versioned cache-busting URL
  const resolvedLogoUrl = React.useMemo(() => {
    if (!logoUrl) return null;
    const versionParam = updatedAt ? `?v=${new Date(updatedAt).getTime()}` : '';
    if (logoUrl.startsWith('data:') || logoUrl.startsWith('blob:') || logoUrl.startsWith('http://') || logoUrl.startsWith('https://')) {
      return logoUrl;
    }
    return `${logoUrl}${logoUrl.includes('?') ? '&' : '?'}${versionParam}`;
  }, [logoUrl, updatedAt]);

  const hasCustomLogo = Boolean(resolvedLogoUrl) && !imgFailed;

  // When custom PNG logo is active and not collapsed to icon-only:
  // Render ONLY the PNG without separate text, tagline, or rounded box container.
  // Preserves original colors, transparency, aspect ratio, no cropping or stretching.
  let content: React.ReactNode;

  if (hasCustomLogo && !iconOnly) {
    content = (
      <div className={`inline-flex items-center group select-none ${className}`}>
        <img
          src={resolvedLogoUrl!}
          alt={appName || 'AgroHelper'}
          onError={() => setImgFailed(true)}
          className={`${imageSizes[size]} w-auto max-w-[200px] sm:max-w-[260px] md:max-w-[320px] object-contain select-none transition-transform duration-200 group-hover:scale-102`}
          loading="eager"
        />
      </div>
    );
  } else if (hasCustomLogo && iconOnly) {
    // When icon-only is specifically requested (e.g. collapsed sidebar w-20)
    content = (
      <div className={`inline-flex items-center justify-center select-none ${className}`}>
        <img
          src={resolvedLogoUrl!}
          alt={appName || 'AgroHelper'}
          onError={() => setImgFailed(true)}
          className="h-8 w-auto max-w-[56px] object-contain select-none"
          loading="eager"
        />
      </div>
    );
  } else {
    // Graceful fallback to sprout icon + text if image fails or no custom logo is set
    content = (
      <div className={`inline-flex items-center gap-2.5 group select-none ${className}`}>
        <div
          className={`${currentFallback.container} bg-gradient-to-br from-emerald-600 via-emerald-600 to-green-700 flex items-center justify-center text-white shadow-md shadow-emerald-600/20 shrink-0 group-hover:scale-105 transition-transform duration-200`}
        >
          <Sprout className={currentFallback.icon} />
        </div>

        {!iconOnly && showText && (
          <div className="flex flex-col min-w-0">
            <span className={`${currentFallback.text} tracking-tight text-slate-900 dark:text-white group-hover:text-emerald-700 dark:group-hover:text-emerald-400 transition-colors truncate`}>
              {appName || 'AgroHelper'}
            </span>
            {showTagline && (
              <span className={`${currentFallback.tagline} text-slate-500 dark:text-slate-400 font-medium -mt-1 truncate`}>
                {tagline || 'কৃষকের পাশে ডিজিটাল কৃষি স্বাস্থ্য প্ল্যাটফর্ম'}
              </span>
            )}
          </div>
        )}
      </div>
    );
  }

  if (linkTo) {
    return (
      <Link to={linkTo} className="inline-flex items-center focus:outline-hidden" title={appName || 'AgroHelper'}>
        {content}
      </Link>
    );
  }

  return <>{content}</>;
};

export default Logo;
