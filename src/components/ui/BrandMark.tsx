import React from 'react';
import { siteContent } from '@/config/content';

interface BrandMarkProps {
  variant?: 'light' | 'dark';
  showSubtitle?: boolean;
  size?: 'sm' | 'md';
}

export const BrandMark: React.FC<BrandMarkProps> = ({
  variant = 'dark',
  showSubtitle = false,
  size = 'md',
}) => {
  const isLight = variant === 'light';
  const boxSize = size === 'sm' ? 'h-7 w-7' : 'h-8 w-8';

  return (
    <span className="inline-flex items-center gap-2.5 select-none">
      <span
        className={`${boxSize} inline-flex shrink-0 items-center justify-center rounded-md border ${
          isLight
            ? 'border-white/20 bg-white/10 text-white'
            : 'border-navy-900 bg-navy-900 text-white'
        }`}
        aria-hidden="true"
      >
        <svg viewBox="0 0 24 24" className="h-4.5 w-4.5" fill="none">
          <rect
            x="3.5"
            y="4"
            width="17"
            height="6.5"
            rx="1.25"
            stroke="currentColor"
            strokeWidth="1.75"
          />
          <rect
            x="3.5"
            y="13.5"
            width="17"
            height="6.5"
            rx="1.25"
            stroke="currentColor"
            strokeWidth="1.75"
          />
          <circle cx="7.5" cy="7.25" r="1.1" fill="#60A5FA" />
          <circle cx="7.5" cy="16.75" r="1.1" fill="#60A5FA" />
          <path
            d="M11.5 7.25h5M11.5 16.75h5"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
        </svg>
      </span>
      <span className="flex flex-col leading-none">
        <span
          className={`${size === 'sm' ? 'text-[15px]' : 'text-[16px]'} font-semibold tracking-tight ${
            isLight ? 'text-white' : 'text-navy-900'
          }`}
        >
          {siteContent.brand.prefix}
          <span className={isLight ? 'text-blue-300' : 'text-blue-700'}>
            {siteContent.brand.accent}
          </span>
        </span>
        {showSubtitle && (
          <span
            className={`mt-0.5 text-[10.5px] font-medium tracking-wide uppercase ${
              isLight ? 'text-slate-300' : 'text-slate-500'
            }`}
          >
            {siteContent.brand.subtitle}
          </span>
        )}
      </span>
    </span>
  );
};
