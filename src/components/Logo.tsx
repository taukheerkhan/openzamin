import React, { useId } from 'react';

interface LogoProps {
  compact?: boolean;
  size?: 'sm' | 'md' | 'lg';
}

export const Logo: React.FC<LogoProps> = ({ compact = false, size = 'md' }) => {
  const uid = useId().replace(/:/g, '');
  const gradId = `oz-grad-${uid}`;
  const foldId = `oz-fold-${uid}`;
  const dim = size === 'sm' ? 28 : size === 'lg' ? 42 : 34;

  return (
    <span className="inline-flex items-center gap-2.5 select-none">
      <svg
        width={dim}
        height={dim}
        viewBox="0 0 40 40"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="shrink-0 drop-shadow-[0_2px_6px_rgba(20,83,45,0.28)]"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={gradId} x1="0" y1="0" x2="40" y2="40" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#1b6d3e" />
            <stop offset="100%" stopColor="#0d3b20" />
          </linearGradient>
          <linearGradient id={foldId} x1="9" y1="12" x2="31" y2="29" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#d9f99d" stopOpacity="0.95" />
            <stop offset="100%" stopColor="#34d399" stopOpacity="0.85" />
          </linearGradient>
        </defs>
        <rect width="40" height="40" rx="11" fill={`url(#${gradId})`} />
        <rect x="0.75" y="0.75" width="38.5" height="38.5" rx="10.25" stroke="#a7f3d0" strokeOpacity="0.22" strokeWidth="1.5" />
        {/* Open parcel diamond contour */}
        <path
          d="M8.5 23.5L20 12L31.5 23.5L20 30L8.5 23.5Z"
          stroke="#ffffff"
          strokeWidth="2.2"
          strokeLinejoin="round"
        />
        {/* Rising horizon / boundary fold inside parcel */}
        <path
          d="M8.5 23.5L20 18.4L31.5 23.5"
          stroke={`url(#${foldId})`}
          strokeWidth="1.65"
          strokeLinejoin="round"
        />
        {/* Survey corner marker dot */}
        <circle cx="20" cy="18.4" r="3" fill="#d9f99d" />
      </svg>

      {!compact && (
        <span className="flex flex-col leading-none">
          <span
            className={`font-extrabold tracking-[-0.03em] text-[var(--ink)] ${
              size === 'lg' ? 'text-[22px]' : 'text-[17px]'
            }`}
          >
            Open<span className="text-[var(--primary)]">Zamin</span>
          </span>
          <span className="mt-0.5 text-[9.5px] font-bold tracking-[0.09em] text-[var(--ink-subtle)] uppercase">
            Plots only · India
          </span>
        </span>
      )}
    </span>
  );
};
