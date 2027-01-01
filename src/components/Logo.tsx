import React, { useId } from 'react';

interface LogoProps {
  compact?: boolean;
  size?: 'sm' | 'md' | 'lg';
}

export const Logo: React.FC<LogoProps> = ({ compact = false, size = 'md' }) => {
  const uid = useId().replace(/:/g, '');
  const bgId = `oz-mark-${uid}`;
  // Slightly refined, compact sizing with crisp billboard-ready silhouette
  const dim = size === 'sm' ? 28 : size === 'lg' ? 42 : 34;

  return (
    <span className="inline-flex items-center gap-2 select-none">
      {/* Architectural charcoal-terracotta plot-grid mark with open boundary corner pin */}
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
            <stop offset="0%" stopColor="#26231f" />
            <stop offset="100%" stopColor="#141210" />
          </linearGradient>
        </defs>
        <rect width="48" height="48" rx="13" fill={`url(#${bgId})`} />
        {/* Clean stepped Z-parcel geometry representing surveyed land plots */}
        <path
          d="M12 16H30L18 32H36"
          stroke="#FFFFFF"
          strokeWidth="5.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {/* Warm terracotta corner beacon */}
        <circle cx="35.5" cy="15.5" r="4.5" fill="#E88462" />
      </svg>

      {!compact && (
        <span
          className={`leading-none font-extrabold tracking-[-0.04em] text-[var(--ink)] ${
            size === 'lg' ? 'text-[24px]' : size === 'sm' ? 'text-[18px]' : 'text-[21px]'
          }`}
        >
          Open<span className="text-[var(--primary)]">Zamin</span>
        </span>
      )}
    </span>
  );
};
