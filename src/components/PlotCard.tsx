import React, { useState } from 'react';
import { Flag, Heart, MapPin, Shield } from 'lucide-react';
import { useOpenZamin } from '../context/OpenZaminContext';
import type { PlotListing } from '../types';
import { formatArea, formatInrCompact, formatRate, getLandTerms } from '../utils/land';

interface PlotCardProps {
  plot: PlotListing;
  allPlots?: PlotListing[];
  compact?: boolean;
  onHover?: (plotId: string | null) => void;
  highlighted?: boolean;
}

function formatApprovalLabel(raw?: string): string {
  if (!raw) return 'Self-declared parcel';
  const cleaned = raw.replace(/\s*\(self-declared\)\s*/gi, '').trim();
  return cleaned || 'Self-declared parcel';
}

export const PlotCard: React.FC<PlotCardProps> = ({
  plot,
  compact = false,
  onHover,
  highlighted = false,
}) => {
  const {
    displayUnit,
    navigate,
    savedIds,
    toggleSave,
    openReport,
  } = useOpenZamin();

  const [imgError, setImgError] = useState(false);
  const saved = savedIds.includes(plot.id);
  const isOwner = plot.sellerRole === 'Direct Owner';
  const approval = formatApprovalLabel(plot.docs.layoutApproval);
  const terms = getLandTerms(plot.category);

  return (
    <article
      onMouseEnter={() => onHover?.(plot.id)}
      onMouseLeave={() => onHover?.(null)}
      className={`group flex flex-col overflow-hidden rounded-2xl border bg-[var(--surface)] transition-all duration-200 ${
        highlighted
          ? 'border-[var(--ink)] shadow-md'
          : 'border-[var(--border)] hover:border-[var(--border-strong)] hover:shadow-[0_12px_30px_-18px_rgba(0,0,0,0.18)]'
      }`}
    >
      {/* Clean 16:10 photo with single status/owner tag and save heart */}
      <div className="relative aspect-[16/10] w-full overflow-hidden bg-[var(--surface-alt)]">
        <button
          type="button"
          onClick={() => navigate('plot', plot.id)}
          className="block h-full w-full cursor-pointer text-left"
          aria-label={`View ${terms.noun}: ${plot.title}`}
        >
          {imgError ? (
            <div className="flex h-full w-full flex-col items-center justify-center gap-1.5 text-[var(--ink-subtle)]">
              <MapPin className="h-6 w-6 text-[var(--primary)] opacity-75" />
              <span className="text-xs font-medium">
                {plot.city}, {plot.state}
              </span>
            </div>
          ) : (
            <img
              src={plot.images[0]}
              alt={plot.title}
              loading="lazy"
              onError={() => setImgError(true)}
              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
            />
          )}
        </button>

        {/* Single calm role / status badge */}
        <span
          className={`pointer-events-none absolute top-3 left-3 rounded-full px-2.5 py-1 text-[11px] font-semibold tracking-wide ${
            plot.status === 'Sold'
              ? 'bg-[#111111] text-white'
              : isOwner
                ? 'bg-[#111111] text-white'
                : 'bg-white text-[#111111] shadow-xs'
          }`}
        >
          {plot.status === 'Sold' ? 'Sold' : isOwner ? 'Direct Owner' : plot.sellerRole.split(' ')[0]}
        </span>

        {/* Save heart */}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            toggleSave(plot.id);
          }}
          aria-label={saved ? 'Remove from saved' : `Save ${terms.noun}`}
          className="absolute top-3 right-3 inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-white text-[#111111] shadow-xs transition-transform hover:scale-105"
        >
          <Heart className={`h-4 w-4 ${saved ? 'fill-[#111111] text-[#111111]' : ''}`} />
        </button>
      </div>

      {/* Airy, effortless-to-read content (zero Compare, zero Confirmed) */}
      <div className={`flex flex-1 flex-col ${compact ? 'p-4' : 'p-5'}`}>
        <button
          type="button"
          onClick={() => navigate('plot', plot.id)}
          className="cursor-pointer text-left"
        >
          {/* Price & rate */}
          <div className="flex flex-wrap items-baseline justify-between gap-x-2 gap-y-0.5">
            <div className="flex items-baseline gap-1.5">
              <span className="tabular text-[22px] font-bold tracking-[-0.02em] text-[var(--ink)]">
                {formatInrCompact(plot.priceInr)}
                {plot.category === 'PG' && (
                  <span className="ml-0.5 text-[13px] font-medium text-[var(--ink-subtle)]">/mo</span>
                )}
              </span>
              {plot.negotiable && (
                <span className="text-[11.5px] font-semibold text-[var(--ink-positive)]">Neg.</span>
              )}
            </div>
            <span className="tabular text-[13px] font-semibold text-[var(--ink-positive)]">
              {plot.category === 'PG'
                ? 'Monthly'
                : formatRate(plot.priceInr, plot.areaSqFt, displayUnit)}
            </span>
          </div>

          {/* Clear readable headline */}
          <h3 className="mt-2 line-clamp-2 text-[15.5px] leading-[1.38] font-semibold text-[var(--ink)] transition-colors group-hover:text-[var(--ink)]">
            {plot.title}
          </h3>

          {/* Single location line */}
          <p className="mt-1.5 truncate text-[13.5px] text-[var(--ink-subtle)]">
            {plot.locality}, {plot.city}
          </p>

          {/* Clean dot-separated core specs */}
          <p className="tabular mt-3 text-[13px] font-medium text-[var(--ink-muted)]">
            {formatArea(plot.areaSqFt, displayUnit)} · {plot.roadWidthFt} ft road · {plot.facing}
            {plot.cornerPlot ? ' · Corner' : ''}
          </p>
        </button>

        {/* Quiet authority approval footer (replaces Compare & Confirmed) */}
        <div className="mt-auto pt-4">
          <div className="flex items-center justify-between gap-2 border-t border-[var(--border)] pt-3">
            <span
              title="Self-declared authority/zoning status — verify independently before paying any advance"
              className="inline-flex min-w-0 items-center gap-1.5 rounded-full bg-[var(--accent-earth-soft)] px-2.5 py-1 text-[11.5px] font-semibold text-[var(--ink-muted)]"
            >
              <Shield className="h-3 w-3 shrink-0 text-[var(--ink-positive)]" />
              <span className="truncate">{approval}</span>
            </span>

            <button
              type="button"
              onClick={() => openReport(plot.id)}
              className="inline-flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-full text-[var(--ink-subtle)] transition-colors hover:bg-[var(--danger-bg)] hover:text-[var(--danger-ink)]"
              title="Report listing"
              aria-label={`Report ${plot.title}`}
            >
              <Flag className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>
    </article>
  );
};
