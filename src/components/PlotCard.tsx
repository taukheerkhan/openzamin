import React, { useState } from 'react';
import {
  AlertTriangle,
  Clock,
  Compass,
  Flag,
  Heart,
  MapPin,
  Route,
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
          ? 'border-[var(--primary)] shadow-md'
          : 'border-[var(--border)] hover:border-[var(--border-strong)] hover:shadow-md'
      }`}
    >
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-[var(--surface-alt)]">
        <button
          type="button"
          onClick={() => navigate('plot', plot.id)}
          className="block h-full w-full cursor-pointer text-left"
          aria-label={`View plot: ${plot.title}`}
        >
          {imgError ? (
            <div className="flex h-full w-full flex-col items-center justify-center gap-1.5 bg-[var(--surface-alt)] text-[var(--ink-subtle)]">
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

        {/* Top-left crisp semantic tags */}
        <div className="pointer-events-none absolute top-3 left-3 flex flex-wrap gap-1.5">
          <span className="rounded-full bg-white/92 px-2.5 py-1 text-[11px] font-semibold text-neutral-900 shadow-sm backdrop-blur-sm">
            {plot.category}
          </span>
          {plot.status === 'Sold' && (
            <span className="rounded-full bg-neutral-900/90 px-2.5 py-1 text-[11px] font-semibold text-white shadow-sm">
              Sold
            </span>
          )}
          {plot.status === 'Active' && (
            <span
              className={`rounded-full px-2.5 py-1 text-[11px] font-semibold shadow-sm backdrop-blur-sm ${
                isOwner
                  ? 'bg-[#14532d]/92 text-white'
                  : 'bg-neutral-900/80 text-white'
              }`}
            >
              {isOwner ? 'Owner' : plot.sellerRole.split(' ')[0]}
            </span>
          )}
        </div>

        {/* Save button */}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            toggleSave(plot.id);
          }}
          aria-label={saved ? 'Remove from saved' : 'Save plot'}
          className="absolute top-3 right-3 inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-white/92 text-neutral-800 shadow-sm backdrop-blur-sm transition-transform hover:scale-105"
        >
          <Heart className={`h-4 w-4 ${saved ? 'fill-rose-600 text-rose-600' : ''}`} />
        </button>

        {/* Price outlier / stale warning strip */}
        {(outlier?.flag === 'low' || freshness.isStale) && plot.status === 'Active' && (
          <div className="pointer-events-none absolute inset-x-2.5 bottom-2.5">
            {outlier?.flag === 'low' ? (
              <div className="inline-flex max-w-full items-center gap-1.5 rounded-lg bg-amber-950/88 px-2.5 py-1 text-[11px] font-semibold text-amber-100 backdrop-blur-sm">
                <AlertTriangle className="h-3.5 w-3.5 shrink-0 text-amber-300" />
                <span className="truncate">{Math.abs(outlier.deltaPct)}% below local median — check docs</span>
              </div>
            ) : (
              <div className="inline-flex max-w-full items-center gap-1.5 rounded-lg bg-neutral-900/85 px-2.5 py-1 text-[11px] font-semibold text-neutral-100 backdrop-blur-sm">
                <Clock className="h-3.5 w-3.5 shrink-0 text-amber-300" />
                <span className="truncate">{freshness.label}</span>
              </div>
            )}
          </div>
        )}
      </div>

      <div className={`flex flex-1 flex-col ${compact ? 'p-3.5' : 'p-4'}`}>
        <div className="flex items-start justify-between gap-2">
          <button
            type="button"
            onClick={() => navigate('plot', plot.id)}
            className="cursor-pointer text-left"
          >
            <div className="flex items-baseline gap-2">
              <span className="tabular text-[19px] font-extrabold tracking-tight text-[var(--ink)]">
                {formatInrCompact(plot.priceInr)}
              </span>
              {plot.negotiable && (
                <span className="text-[11px] font-medium text-[var(--ink-subtle)]">Neg.</span>
              )}
            </div>
            <p className="tabular text-[12px] font-semibold text-[var(--primary)]">
              {formatRate(plot.priceInr, plot.areaSqFt, displayUnit)} · {formatArea(plot.areaSqFt, displayUnit)}
            </p>
          </button>
        </div>

        <button
          type="button"
          onClick={() => navigate('plot', plot.id)}
          className="mt-2 cursor-pointer text-left"
        >
          <h3 className="line-clamp-2 text-[14px] leading-snug font-semibold text-[var(--ink)] transition-colors group-hover:text-[var(--primary)]">
            {plot.title}
          </h3>
        </button>

        <p className="mt-1.5 flex items-center gap-1 text-[12.5px] text-[var(--ink-muted)]">
          <MapPin className="h-3.5 w-3.5 shrink-0 text-[var(--ink-subtle)]" />
          <span className="truncate">
            {plot.locality}, {plot.city}, {plot.state}
          </span>
        </p>

        {/* Key plot specs */}
        <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11.5px] font-medium text-[var(--ink-muted)]">
          <span className="tabular">{plot.dimensions}</span>
          <span className="inline-flex items-center gap-1">
            <Route className="h-3 w-3 text-[var(--ink-subtle)]" />
            {plot.roadWidthFt} ft
          </span>
          <span className="inline-flex items-center gap-1">
            <Compass className="h-3 w-3 text-[var(--ink-subtle)]" />
            {plot.facing}
          </span>
          {plot.cornerPlot && (
            <span className="font-semibold text-[var(--accent-earth)]">Corner</span>
          )}
        </div>

        <div className="mt-auto flex items-center justify-between border-t border-[var(--border)] pt-3 text-[11.5px] mt-3.5">
          <span
            className={`font-medium ${
              freshness.tone === 'stale' ? 'text-[var(--warn-ink)]' : 'text-[var(--ink-subtle)]'
            }`}
          >
            {freshness.label}
          </span>

          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => toggleCompare(plot.id)}
              className={`inline-flex cursor-pointer items-center gap-1 rounded-full px-2 py-1 font-semibold transition-colors ${
                compared
                  ? 'bg-[var(--primary-soft)] text-[var(--primary)]'
                  : 'text-[var(--ink-subtle)] hover:bg-[var(--surface-alt)] hover:text-[var(--ink)]'
              }`}
              title="Add to side-by-side compare"
            >
              <Scale className="h-3 w-3" />
              <span>{compared ? 'Added' : 'Compare'}</span>
            </button>

            <button
              type="button"
              onClick={() => openReport(plot.id)}
              className="inline-flex h-6 w-6 cursor-pointer items-center justify-center rounded-full text-[var(--ink-subtle)] transition-colors hover:bg-[var(--danger-bg)] hover:text-[var(--danger-ink)]"
              title="Report listing"
              aria-label={`Report ${plot.title}`}
            >
              <Flag className="h-3 w-3" />
            </button>
          </div>
        </div>
      </div>
    </article>
  );
};
