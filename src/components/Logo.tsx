import React, { useId } from 'react';

interface LogoProps {
  compact?: boolean;
  size?: 'sm' | 'md' | 'lg';
}

export const Logo: React.FC<LogoProps> = ({ compact = false, size = 'md' }) => {
  const uid = useId().replace(/:/g, '');
  const bgId = `oz-mark-${uid}`;
  const dim = size === 'sm' ? 34 : size === 'lg' ? 48 : 38;

  return (
    <span className="inline-flex items-center gap-2.5 select-none">
      {/* Bold billboard-ready geometric OZ land mark — legible at 16px and from afar */}
      <svg
        width={dim}
        height={dim}
        viewBox="0 0 48 48"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="shrink-0"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={bgId} x1="0" y1="0" x2="48" y2="48" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#166534" />
            <stop offset="100%" stopColor="#0f3d21" />
          </linearGradient>
        </defs>
        <rect width="48" height="48" rx="12" fill={`url(#${bgId})`} />
        {/* Thick geometric O-frame representing open land boundary */}
        <path
          d="M14 35V19C14 15.134 17.134 12 21 12H27C30.866 12 34 15.134 34 19V29C34 32.866 30.866 36 27 36H14"
          stroke="#FFFFFF"
          strokeWidth="5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {/* High-contrast plot corner cut / beacon */}
        <path d="M16 34L32 16" stroke="#D9F99D" strokeWidth="4.2" strokeLinecap="round" />
        <circle cx="33" cy="14.5" r="4.2" fill="#D9F99D" />
      </svg>

      {!compact && (
        <span
          className={`leading-none font-extrabold tracking-[-0.04em] text-[var(--ink)] ${
            size === 'lg' ? 'text-[26px]' : size === 'sm' ? 'text-[20px]' : 'text-[22px]'
          }`}
        >
          Open<span className="text-[var(--primary)]">Zamin</span>
        </span>
      )}
    </span>
  );
};
