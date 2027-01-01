import React from 'react';

interface LogoProps {
  compact?: boolean;
}

export const Logo: React.FC<LogoProps> = ({ compact = false }) => (
  <span className="inline-flex items-center gap-2.5 select-none">
    <svg
      width="32"
      height="32"
      viewBox="0 0 36 36"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="shrink-0"
      aria-hidden="true"
    >
      <rect width="36" height="36" rx="10" fill="var(--primary)" />
      <path
        d="M9 21.5L18 11L27 21.5L18 26.5L9 21.5Z"
        stroke="var(--primary-ink)"
        strokeWidth="2.1"
        strokeLinejoin="round"
      />
      <circle cx="18" cy="18.2" r="2.7" fill="#d9f99d" />
    </svg>
    {!compact && (
      <span className="flex flex-col leading-none">
        <span className="text-[17px] font-extrabold tracking-[-0.03em] text-[var(--ink)]">
          Open<span className="text-[var(--primary)]">Zamin</span>
        </span>
        <span className="mt-0.5 text-[10px] font-semibold tracking-[0.06em] text-[var(--ink-subtle)] uppercase">
          Plots only · India
        </span>
      </span>
    )}
  </span>
);
