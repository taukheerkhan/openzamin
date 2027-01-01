import React, { useMemo, useState } from 'react';
import {
  Bell,
  LayoutGrid,
  Map as MapIcon,
  RotateCcw,
  Search,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import { INDIA_STATES } from '../data/india';
import { useOpenZamin } from '../context/OpenZaminContext';
import { IndiaPlotMap } from '../components/IndiaPlotMap';
import { PlotCard } from '../components/PlotCard';
import type { AreaUnit, FacingDirection, PlotCategory, SellerRole, SortOption } from '../types';
import { ALL_UNITS, UNIT_LABELS, getFreshness, ratePerSqFt } from '../utils/land';

const CATEGORIES: Array<{ id: 'All' | PlotCategory; label: string }> = [
  { id: 'All', label: 'All Plots' },
  { id: 'Residential', label: 'Residential' },
  { id: 'Farmland', label: 'Farmland' },
  { id: 'Farmhouse', label: 'Farmhouse' },
  { id: 'Commercial', label: 'Commercial' },
  { id: 'Industrial', label: 'Industrial' },
];

const BUDGET_PRESETS = [
  { label: 'Any budget', value: null },
  { label: 'Under ₹25 L', value: 2_500_000 },
  { label: 'Under ₹50 L', value: 5_000_000 },
  { label: 'Under ₹1 Cr', value: 10_000_000 },
  { label: 'Under ₹2.5 Cr', value: 25_000_000 },
];

const FACING_OPTIONS: Array<'All' | FacingDirection> = [
  'All',
  'East',
  'North',
  'North-East',
  'West',
  'South',
  'North-West',
  'South-East',
  'South-West',
];

export const PlotsPage: React.FC = () => {
  const {
    listings,
    filters,
    setFilters,
    resetFilters,
    viewMode,
    setViewMode,
    displayUnit,
    setDisplayUnit,
    addSavedSearch,
  } = useOpenZamin();

  const [showMoreFilters, setShowMoreFilters] = useState(false);
  const [highlightedId, setHighlightedId] = useState<string | null>(null);

  const visibleListings = useMemo(() => {
    const q = filters.query.trim().toLowerCase();
    const list = listings.filter((p) => {
      if (p.status === 'Hidden') return false;
      if (filters.state !== 'All' && p.state !== filters.state) return false;
      if (filters.city !== 'All' && p.city !== filters.city) return false;
      if (filters.category !== 'All' && p.category !== filters.category) return false;
      if (filters.sellerRole !== 'All' && p.sellerRole !== filters.sellerRole) return false;
      if (filters.maxPriceInr !== null && p.priceInr > filters.maxPriceInr) return false;
      if (filters.minAreaSqFt !== null && p.areaSqFt < filters.minAreaSqFt) return false;
      if (filters.facing !== 'All' && p.facing !== filters.facing) return false;
      if (filters.minRoadFt !== null && p.roadWidthFt < filters.minRoadFt) return false;
      if (filters.cornerOnly && !p.cornerPlot) return false;
      if (filters.boundaryOnly && !p.boundaryWall) return false;
      if (filters.excludeStale && getFreshness(p.lastConfirmedAt).isStale) return false;

      if (q) {
        const haystack = [
          p.title,
          p.city,
          p.state,
          p.locality,
          p.pincode,
          p.category,
          p.surveyPlotNo,
          p.sellerRole,
        ]
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });

    const sorted = [...list];
    sorted.sort((a, b) => {
      switch (filters.sort) {
        case 'price_asc':
          return a.priceInr - b.priceInr;
        case 'price_desc':
          return b.priceInr - a.priceInr;
        case 'rate_asc':
          return ratePerSqFt(a) - ratePerSqFt(b);
        case 'rate_desc':
          return ratePerSqFt(b) - ratePerSqFt(a);
        case 'area_desc':
          return b.areaSqFt - a.areaSqFt;
        case 'fresh':
        default:
          return new Date(b.lastConfirmedAt).getTime() - new Date(a.lastConfirmedAt).getTime();
      }
    });
    return sorted;
  }, [listings, filters]);

  const activeFilterCount = [
    filters.state !== 'All',
    filters.city !== 'All',
    filters.category !== 'All',
    filters.sellerRole !== 'All',
    filters.maxPriceInr !== null,
    filters.facing !== 'All',
    filters.minRoadFt !== null,
    filters.cornerOnly,
    filters.boundaryOnly,
    filters.excludeStale,
  ].filter(Boolean).length;

  const availableCities = useMemo(() => {
    if (filters.state === 'All') {
      return Array.from(new Set(listings.map((p) => p.city))).sort();
    }
    return Array.from(
      new Set(listings.filter((p) => p.state === filters.state).map((p) => p.city)),
    ).sort();
  }, [listings, filters.state]);

  return (
    <main className="w-full">
      {/* Top seamless band: Title, Search & Category Switcher */}
      <section className="w-full border-b border-[var(--border)] bg-[var(--band)] py-8 sm:py-10">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <h1 className="font-display text-[28px] font-semibold tracking-[-0.025em] text-[var(--ink)] sm:text-[36px]">
                {filters.category === 'All' ? 'All Plots' : `${filters.category} Plots`}
              </h1>
              <div className="mt-1 flex flex-wrap items-center gap-3 text-[13.5px] text-[var(--ink-subtle)]">
                <span className="tabular">
                  {visibleListings.length} {visibleListings.length === 1 ? 'listing' : 'listings'} available
                </span>
                {activeFilterCount > 0 && (
                  <>
                    <button
                      type="button"
                      onClick={() => {
                        const label = [
                          filters.state !== 'All' ? filters.state : 'All India',
                          filters.category !== 'All' ? filters.category : 'All Plots',
                          filters.city !== 'All' ? filters.city : null,
                        ]
                          .filter(Boolean)
                          .join(' · ');
                        addSavedSearch(label, {
                          state: filters.state,
                          city: filters.city,
                          category: filters.category,
                          sellerRole: filters.sellerRole,
                          maxPriceInr: filters.maxPriceInr,
                          facing: filters.facing,
                          minRoadFt: filters.minRoadFt,
                          cornerOnly: filters.cornerOnly,
                          boundaryOnly: filters.boundaryOnly,
                          excludeStale: filters.excludeStale,
                        });
                      }}
                      className="inline-flex cursor-pointer items-center gap-1 font-medium text-[var(--primary)] hover:underline"
                    >
                      <Bell className="h-3.5 w-3.5" />
                      <span>Save alert</span>
                    </button>
                    <button
                      type="button"
                      onClick={resetFilters}
                      className="cursor-pointer font-medium text-[var(--ink)] hover:underline"
                    >
                      Clear filters
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>

          {/* Search bar */}
          <div className="mt-5 grid grid-cols-1 divide-y divide-[var(--border)] overflow-hidden rounded-2xl border border-[var(--border-strong)] bg-[var(--surface)] md:grid-cols-[1.5fr_1fr_1fr] md:divide-x md:divide-y-0 md:rounded-full">
            <div className="flex items-center gap-2.5 px-4 py-2.5">
              <Search className="h-4 w-4 shrink-0 text-[var(--ink-subtle)]" />
              <input
                id="plots-search-query"
                type="text"
                value={filters.query}
                onChange={(e) => setFilters((f) => ({ ...f, query: e.target.value }))}
                placeholder="City, locality, PIN, or survey no."
                className="w-full bg-transparent text-[14px] text-[var(--ink)] placeholder:text-[var(--ink-subtle)] focus:outline-none"
              />
              {filters.query && (
                <button
                  type="button"
                  onClick={() => setFilters((f) => ({ ...f, query: '' }))}
                  aria-label="Clear search"
                  className="cursor-pointer rounded-full p-1 text-[var(--ink-subtle)] hover:bg-[var(--surface-alt)]"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            <div className="px-2">
              <select
                aria-label="Filter by state"
                value={filters.state}
                onChange={(e) => setFilters((f) => ({ ...f, state: e.target.value, city: 'All' }))}
                className="h-11 w-full cursor-pointer bg-transparent px-2 text-[13.5px] font-medium text-[var(--ink)] focus:outline-none"
              >
                <option value="All">All India (12 states)</option>
                {INDIA_STATES.map((s) => (
                  <option key={s.code} value={s.name}>
                    {s.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="px-2">
              <select
                aria-label="Filter by max budget"
                value={filters.maxPriceInr === null ? '' : String(filters.maxPriceInr)}
                onChange={(e) =>
                  setFilters((f) => ({
                    ...f,
                    maxPriceInr: e.target.value ? Number(e.target.value) : null,
                  }))
                }
                className="h-11 w-full cursor-pointer bg-transparent px-2 text-[13.5px] font-medium text-[var(--ink)] focus:outline-none"
              >
                {BUDGET_PRESETS.map((b) => (
                  <option key={b.label} value={b.value ?? ''}>
                    {b.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Clean category tabs */}
          <div className="no-scrollbar mt-5 flex items-center gap-2 overflow-x-auto pb-1">
            {CATEGORIES.map((cat) => {
              const active = filters.category === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setFilters((f) => ({ ...f, category: cat.id }))}
                  className={`shrink-0 cursor-pointer rounded-full border px-4 py-1.5 text-[13px] font-medium transition-colors ${
                    active
                      ? 'border-[var(--ink)] bg-[var(--ink)] text-[var(--bg)]'
                      : 'border-[var(--border-strong)] bg-[var(--surface)] text-[var(--ink-muted)] hover:text-[var(--ink)]'
                  }`}
                >
                  {cat.label}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Main Listings Band */}
      <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-5">
          <div className="flex flex-wrap items-center gap-2">
            <select
              aria-label="Unit selector"
              value={displayUnit}
              onChange={(e) => setDisplayUnit(e.target.value as AreaUnit)}
              className="h-9 cursor-pointer rounded-full border border-[var(--border)] bg-[var(--surface)] px-3 text-xs font-medium text-[var(--ink)] xl:hidden"
            >
              {ALL_UNITS.map((u) => (
                <option key={u} value={u}>
                  {UNIT_LABELS[u]}
                </option>
              ))}
            </select>

            <button
              id="toggle-more-filters"
              type="button"
              onClick={() => setShowMoreFilters((v) => !v)}
              className={`inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full border px-3.5 text-xs font-medium transition-colors ${
                showMoreFilters || activeFilterCount > 0
                  ? 'border-[var(--ink)] bg-[var(--surface-alt)] text-[var(--ink)]'
                  : 'border-[var(--border)] bg-[var(--surface)] text-[var(--ink-muted)] hover:border-[var(--border-strong)]'
              }`}
            >
              <SlidersHorizontal className="h-3.5 w-3.5" />
              <span>Filters{activeFilterCount ? ` (${activeFilterCount})` : ''}</span>
            </button>

            <select
              id="sort-select"
              aria-label="Sort plots"
              value={filters.sort}
              onChange={(e) => setFilters((f) => ({ ...f, sort: e.target.value as SortOption }))}
              className="h-9 cursor-pointer rounded-full border border-[var(--border)] bg-[var(--surface)] px-3 text-xs font-medium text-[var(--ink)]"
            >
              <option value="fresh">Freshest</option>
              <option value="price_asc">Price: Low–High</option>
              <option value="price_desc">Price: High–Low</option>
              <option value="rate_asc">Lowest rate</option>
              <option value="rate_desc">Highest rate</option>
              <option value="area_desc">Largest area</option>
            </select>
          </div>

          <div className="inline-flex h-9 rounded-full border border-[var(--border)] bg-[var(--surface-alt)] p-0.5">
            <button
              id="view-grid-btn"
              type="button"
              onClick={() => setViewMode('grid')}
              className={`inline-flex cursor-pointer items-center gap-1 rounded-full px-3 text-xs font-medium transition-colors ${
                viewMode === 'grid'
                  ? 'bg-[var(--surface)] text-[var(--ink)] shadow-xs'
                  : 'text-[var(--ink-subtle)]'
              }`}
            >
              <LayoutGrid className="h-3.5 w-3.5" />
              <span>Grid</span>
            </button>
            <button
              id="view-map-btn"
              type="button"
              onClick={() => setViewMode('map')}
              className={`inline-flex cursor-pointer items-center gap-1 rounded-full px-3 text-xs font-medium transition-colors ${
                viewMode === 'map'
                  ? 'bg-[var(--surface)] text-[var(--ink)] shadow-xs'
                  : 'text-[var(--ink-subtle)]'
              }`}
            >
              <MapIcon className="h-3.5 w-3.5" />
              <span>Map</span>
            </button>
          </div>
        </div>

        {/* Expandable Filters */}
        {showMoreFilters && (
          <div className="animate-page-in mb-6 rounded-2xl border border-[var(--border)] bg-[var(--band)] p-5">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div>
                <label className="text-[11px] font-medium text-[var(--ink-subtle)]">City</label>
                <select
                  value={filters.city}
                  onChange={(e) => setFilters((f) => ({ ...f, city: e.target.value }))}
                  className="mt-1 h-9 w-full rounded-xl border border-[var(--border-strong)] bg-[var(--surface)] px-3 text-xs font-medium text-[var(--ink)]"
                >
                  <option value="All">All cities</option>
                  {availableCities.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-[11px] font-medium text-[var(--ink-subtle)]">Listed By</label>
                <select
                  value={filters.sellerRole}
                  onChange={(e) =>
                    setFilters((f) => ({ ...f, sellerRole: e.target.value as 'All' | SellerRole }))
                  }
                  className="mt-1 h-9 w-full rounded-xl border border-[var(--border-strong)] bg-[var(--surface)] px-3 text-xs font-medium text-[var(--ink)]"
                >
                  <option value="All">Anyone</option>
                  <option value="Direct Owner">Direct Owner only</option>
                  <option value="Layout Seller">Layout Seller</option>
                  <option value="Authorized Rep">Authorized Rep</option>
                  <option value="Agent / Broker">Agent / Broker</option>
                </select>
              </div>

              <div>
                <label className="text-[11px] font-medium text-[var(--ink-subtle)]">Facing</label>
                <select
                  value={filters.facing}
                  onChange={(e) =>
                    setFilters((f) => ({ ...f, facing: e.target.value as 'All' | FacingDirection }))
                  }
                  className="mt-1 h-9 w-full rounded-xl border border-[var(--border-strong)] bg-[var(--surface)] px-3 text-xs font-medium text-[var(--ink)]"
                >
                  {FACING_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt === 'All' ? 'Any direction' : opt}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-[11px] font-medium text-[var(--ink-subtle)]">Min. Road Width</label>
                <select
                  value={filters.minRoadFt === null ? '' : String(filters.minRoadFt)}
                  onChange={(e) =>
                    setFilters((f) => ({
                      ...f,
                      minRoadFt: e.target.value ? Number(e.target.value) : null,
                    }))
                  }
                  className="mt-1 h-9 w-full rounded-xl border border-[var(--border-strong)] bg-[var(--surface)] px-3 text-xs font-medium text-[var(--ink)]"
                >
                  <option value="">Any width</option>
                  <option value="20">20 ft &amp; wider</option>
                  <option value="30">30 ft &amp; wider</option>
                  <option value="40">40 ft &amp; wider</option>
                  <option value="60">60 ft &amp; wider</option>
                </select>
              </div>
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border)] pt-3.5">
              <div className="flex flex-wrap items-center gap-5 text-xs font-medium text-[var(--ink)]">
                <label className="inline-flex cursor-pointer items-center gap-2">
                  <input
                    type="checkbox"
                    checked={filters.cornerOnly}
                    onChange={(e) => setFilters((f) => ({ ...f, cornerOnly: e.target.checked }))}
                    className="h-4 w-4 accent-[var(--ink)]"
                  />
                  <span>Corner plots only</span>
                </label>
                <label className="inline-flex cursor-pointer items-center gap-2">
                  <input
                    type="checkbox"
                    checked={filters.boundaryOnly}
                    onChange={(e) => setFilters((f) => ({ ...f, boundaryOnly: e.target.checked }))}
                    className="h-4 w-4 accent-[var(--ink)]"
                  />
                  <span>Boundary wall</span>
                </label>
                <label className="inline-flex cursor-pointer items-center gap-2">
                  <input
                    type="checkbox"
                    checked={filters.excludeStale}
                    onChange={(e) => setFilters((f) => ({ ...f, excludeStale: e.target.checked }))}
                    className="h-4 w-4 accent-[var(--ink)]"
                  />
                  <span>Hide unconfirmed (&gt;30d)</span>
                </label>
              </div>

              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex cursor-pointer items-center gap-1 text-xs font-medium text-[var(--primary)] hover:underline"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Reset all</span>
              </button>
            </div>
          </div>
        )}

        {/* Results */}
        {visibleListings.length === 0 ? (
          <div className="rounded-2xl bg-[var(--band)] px-6 py-16 text-center">
            <h2 className="text-lg font-semibold text-[var(--ink)]">No matching plots</h2>
            <p className="mt-1.5 text-sm text-[var(--ink-subtle)]">
              Try another category, widen your budget, or clear filters.
            </p>
            <button
              type="button"
              onClick={resetFilters}
              className="mt-5 cursor-pointer rounded-full bg-[var(--ink)] px-5 py-2 text-xs font-medium text-[var(--bg)]"
            >
              Show all plots
            </button>
          </div>
        ) : viewMode === 'map' ? (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1.05fr_1fr]">
            <div className="lg:sticky lg:top-20 lg:self-start">
              <IndiaPlotMap
                plots={visibleListings}
                highlightedId={highlightedId}
                onSelectHighlight={setHighlightedId}
              />
            </div>
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
              {visibleListings.map((plot) => (
                <PlotCard
                  key={plot.id}
                  plot={plot}
                  allPlots={listings}
                  compact
                  highlighted={highlightedId === plot.id}
                  onHover={setHighlightedId}
                />
              ))}
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {visibleListings.map((plot) => (
              <PlotCard key={plot.id} plot={plot} allPlots={listings} />
            ))}
          </div>
        )}
      </section>
    </main>
  );
};
