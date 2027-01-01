import React from 'react';

interface LogoProps {
  compact?: boolean;
  size?: 'sm' | 'md' | 'lg';
}

export const Logo: React.FC<LogoProps> = ({ compact = false, size = 'md' }) => {
  const dim = size === 'sm' ? 28 : size === 'lg' ? 42 : 34;

  return (
    <span className="inline-flex items-center gap-2 select-none">
      {/* Crisp monochrome architectural Z-parcel mark — white, black & gray only */}
      <svg
        width={dim}
        height={dim}
        viewBox="0 0 48 48"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="shrink-0"
        aria-hidden="true"
      >
        <rect width="48" height="48" rx="12" fill="#111111" stroke="#333333" strokeWidth="1" />
        <path
          d="M12 16H30L18 32H36"
          stroke="#FFFFFF"
          strokeWidth="5.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="35.5" cy="15.5" r="4.2" fill="#B5B5B5" />
      </svg>

      {!compact && (
        <span
          className={`leading-none font-extrabold tracking-[-0.04em] text-[var(--ink)] ${
            size === 'lg' ? 'text-[24px]' : size === 'sm' ? 'text-[18px]' : 'text-[21px]'
          }`}
        >
          Open<span className="font-semibold text-[var(--ink-subtle)]">Zamin</span>
        </span>
      )}
    </span>
  );
};
