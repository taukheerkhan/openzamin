import React, { useId } from 'react';

interface LogoProps {
  compact?: boolean;
  size?: 'sm' | 'md' | 'lg';
}

export const Logo: React.FC<LogoProps> = ({ compact = false, size = 'md' }) => {
  const uid = useId().replace(/:/g, '');
  const bgId = `oz-bg-${uid}`;
  const dim = size === 'sm' ? 30 : size === 'lg' ? 44 : 36;

  return (
    <span className="inline-flex items-center gap-2.5 select-none">
      <svg
        width={dim}
        height={dim}
        viewBox="0 0 40 40"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="shrink-0"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={bgId} x1="0" y1="0" x2="40" y2="40" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#14532d" />
            <stop offset="100%" stopColor="#0b3019" />
          </linearGradient>
        </defs>
        <rect width="40" height="40" rx="11" fill={`url(#${bgId})`} />
        {/* Architectural open-parcel frame ("Open") */}
        <path
          d="M11 28V14.5C11 12.6 12.6 11 14.5 11H29"
          stroke="#ffffff"
          strokeWidth="2.8"
          strokeLinecap="round"
        />
        <path
          d="M29 18V25.5C29 27.4 27.4 29 25.5 29H18"
          stroke="#bbf7d0"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
        {/* Clean land pathway / plot diagonal ("Zamin") */}
        <path
          d="M11.5 28.5L27.5 12.5"
          stroke="#d9f99d"
          strokeWidth="2.6"
          strokeLinecap="round"
        />
        {/* Corner survey stake accent */}
        <circle cx="28.5" cy="11.5" r="2.7" fill="#d9f99d" />
      </svg>

      {!compact && (
        <span className="flex flex-col leading-none">
          <span
            className={`font-extrabold tracking-[-0.035em] text-[var(--ink)] ${
              size === 'lg' ? 'text-[22px]' : 'text-[17.5px]'
            }`}
          >
            open<span className="text-[var(--primary)]">zamin</span>
          </span>
          <span className="mt-0.5 text-[9.5px] font-semibold tracking-[0.12em] text-[var(--ink-subtle)] uppercase">
            Direct Plots
          </span>
        </span>
      )}
    </span>
  );
};
