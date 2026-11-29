import React from 'react';

interface BrandLogoProps {
  size?: 'sm' | 'md';
  showTagline?: boolean;
  darkBg?: boolean;
  className?: string;
}

export function BrandLogo({
  size = 'md',
  showTagline = true,
  darkBg = false,
  className = '',
}: BrandLogoProps) {
  const iconSize = size === 'sm' ? 'h-8 w-auto' : 'h-10 w-auto';
  const titleSize = size === 'sm' ? 'text-lg' : 'text-xl sm:text-[22px]';
  const taglineSize = size === 'sm' ? 'text-[8px]' : 'text-[9px] sm:text-[9.5px]';

  return (
    <div className={`inline-flex items-center gap-2.5 select-none ${className}`}>
      <img
        src="/logo-icon.png"
        alt="YuviStack Logo"
        className={`${iconSize} object-contain shrink-0 ${darkBg ? 'bg-white rounded-lg p-0.5' : 'mix-blend-multiply'}`}
      />
      <div className="flex flex-col leading-none">
        <span className={`${titleSize} font-extrabold tracking-tight leading-none`}>
          <span className={darkBg ? 'text-white' : 'text-[#051b47]'}>Yuvi</span>
          <span className="text-[#f26500]">Stack</span>
        </span>
        {showTagline && (
          <span
            className={`${taglineSize} font-bold uppercase tracking-[0.12em] mt-1 flex items-center gap-1.5 whitespace-nowrap ${
              darkBg ? 'text-slate-300' : 'text-slate-600'
            }`}
          >
            <span className={`inline-block h-[1px] w-2.5 ${darkBg ? 'bg-slate-400' : 'bg-slate-400'}`} />
            ALL-IN-ONE LEARNING WORKSPACE
            <span className={`inline-block h-[1px] w-2.5 ${darkBg ? 'bg-slate-400' : 'bg-slate-400'}`} />
          </span>
        )}
      </div>
    </div>
  );
}
