import React, { useState } from 'react';
import {
  AlertTriangle,
  Clock,
  Flag,
  Heart,
  MapPin,
  Scale,
} from 'lucide-react';
import { useOpenZamin } from '../context/OpenZaminContext';
import type { PlotListing } from '../types';
import {
  evaluatePriceOutlier,
  formatArea,
  formatInrCompact,
  formatRate,
  getFreshness,
} from '../utils/land';

interface PlotCardProps {
  plot: PlotListing;
  allPlots: PlotListing[];
  compact?: boolean;
  onHover?: (plotId: string | null) => void;
  highlighted?: boolean;
}

export const PlotCard: React.FC<PlotCardProps> = ({
  plot,
  allPlots,
  compact = false,
  onHover,
  highlighted = false,
}) => {
  const {
    displayUnit,
    navigate,
    savedIds,
    compareIds,
    toggleSave,
    toggleCompare,
    openReport,
  } = useOpenZamin();

  const [imgError, setImgError] = useState(false);
  const saved = savedIds.includes(plot.id);
  const compared = compareIds.includes(plot.id);
  const freshness = getFreshness(plot.lastConfirmedAt);
  const outlier = evaluatePriceOutlier(plot, allPlots);
  const isOwner = plot.sellerRole === 'Direct Owner';

  return (
    <article
      onMouseEnter={() => onHover?.(plot.id)}
      onMouseLeave={() => onHover?.(null)}
      className={`group flex flex-col overflow-hidden rounded-2xl border bg-[var(--surface)] transition-all duration-200 ${
        highlighted
          ? 'border-[var(--ink)] shadow-md'
          : 'border-[var(--border)] hover:border-[var(--border-strong)] hover:shadow-[0_10px_28px_-16px_rgba(20,25,22,0.18)]'
      }`}
    >
      {/* Clean 16:10 photography with minimal badges */}
      <div className="relative aspect-[16/10] w-full overflow-hidden bg-[var(--surface-alt)]">
        <button
          type="button"
          onClick={() => navigate('plot', plot.id)}
          className="block h-full w-full cursor-pointer text-left"
          aria-label={`View plot: ${plot.title}`}
        >
          {imgError ? (
            <div className="flex h-full w-full flex-col items-center justify-center gap-1.5 text-[var(--ink-subtle)]">
              <MapPin className="h-6 w-6 text-[var(--primary)] opacity-70" />
              <span className="text-xs font-medium">{plot.city}, {plot.state}</span>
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

        {/* Single calm role/status tag */}
        <span
          className={`pointer-events-none absolute top-3 left-3 rounded-full px-2.5 py-1 text-[11px] font-semibold tracking-wide ${
            plot.status === 'Sold'
              ? 'bg-[#1d1d1f] text-white'
              : isOwner
                ? 'bg-[#14532d] text-white'
                : 'bg-white text-[#1d1d1f] shadow-xs'
          }`}
        >
          {plot.status === 'Sold' ? 'Sold' : isOwner ? 'Direct Owner' : plot.sellerRole.split(' ')[0]}
        </span>

        {/* Crisp save button */}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            toggleSave(plot.id);
          }}
          aria-label={saved ? 'Remove from saved' : 'Save plot'}
          className="absolute top-3 right-3 inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-white text-[#1d1d1f] shadow-xs transition-transform hover:scale-105"
        >
          <Heart className={`h-4 w-4 ${saved ? 'fill-rose-600 text-rose-600' : ''}`} />
        </button>

        {/* Only show alert bar if outlier or stale */}
        {(outlier?.flag === 'low' || freshness.isStale) && plot.status === 'Active' && (
          <div className="pointer-events-none absolute inset-x-3 bottom-3">
            {outlier?.flag === 'low' ? (
              <div className="inline-flex max-w-full items-center gap-1.5 rounded-lg bg-[#422006] px-2.5 py-1 text-[11px] font-medium text-amber-100">
                <AlertTriangle className="h-3.5 w-3.5 shrink-0 text-amber-300" />
                <span className="truncate">Below local median — verify docs</span>
              </div>
            ) : (
              <div className="inline-flex max-w-full items-center gap-1.5 rounded-lg bg-[#1d1d1f] px-2.5 py-1 text-[11px] font-medium text-neutral-100">
                <Clock className="h-3.5 w-3.5 shrink-0 text-amber-300" />
                <span className="truncate">{freshness.label}</span>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Airy, uncluttered, effortless-to-read body */}
      <div className={`flex flex-1 flex-col ${compact ? 'p-4' : 'p-5'}`}>
        <button
          type="button"
          onClick={() => navigate('plot', plot.id)}
          className="cursor-pointer text-left"
        >
          {/* Price + rate on one crisp baseline */}
          <div className="flex flex-wrap items-baseline justify-between gap-x-2 gap-y-0.5">
            <div className="flex items-baseline gap-2">
              <span className="tabular text-[22px] font-bold tracking-[-0.02em] text-[var(--ink)]">
                {formatInrCompact(plot.priceInr)}
              </span>
              {plot.negotiable && (
                <span className="text-[12px] font-medium text-[var(--ink-subtle)]">Neg.</span>
              )}
            </div>
            <span className="tabular text-[13px] font-semibold text-[var(--primary)]">
              {formatRate(plot.priceInr, plot.areaSqFt, displayUnit)}
            </span>
          </div>

          {/* Clear readable headline */}
          <h3 className="mt-2 line-clamp-2 text-[15.5px] leading-[1.38] font-semibold text-[var(--ink)] transition-colors group-hover:text-[var(--primary)]">
            {plot.title}
          </h3>

          {/* Single clean location line */}
          <p className="mt-1.5 truncate text-[13.5px] text-[var(--ink-subtle)]">
            {plot.locality}, {plot.city}, {plot.state}
          </p>

          {/* One calm dot-separated spec line — zero icon soup */}
          <p className="tabular mt-3 text-[13px] font-medium text-[var(--ink-muted)]">
            {formatArea(plot.areaSqFt, displayUnit)} · {plot.roadWidthFt} ft road · {plot.facing}
            {plot.cornerPlot ? ' · Corner' : ''}
          </p>
        </button>

        {/* Quiet minimal footer */}
        <div className="mt-auto flex items-center justify-between border-t border-[var(--border)] pt-3.5 mt-4 text-[12px]">
          <span
            className={freshness.tone === 'stale' ? 'font-medium text-[var(--warn-ink)]' : 'text-[var(--ink-subtle)]'}
          >
            {freshness.label}
          </span>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => toggleCompare(plot.id)}
              className={`inline-flex cursor-pointer items-center gap-1 rounded-full px-2.5 py-1 font-medium transition-colors ${
                compared
                  ? 'bg-[var(--primary-soft)] text-[var(--primary)]'
                  : 'text-[var(--ink-muted)] hover:bg-[var(--surface-alt)] hover:text-[var(--ink)]'
              }`}
              title="Compare side by side"
            >
              <Scale className="h-3.5 w-3.5" />
              <span>{compared ? 'Added' : 'Compare'}</span>
            </button>
            <button
              type="button"
              onClick={() => openReport(plot.id)}
              className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-full text-[var(--ink-subtle)] transition-colors hover:bg-[var(--danger-bg)] hover:text-[var(--danger-ink)]"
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
