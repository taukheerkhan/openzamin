import React, { useMemo, useState } from 'react';
import {
  Bell,
  Clock,
  EyeOff,
  LayoutGrid,
  Map as MapIcon,
  RotateCcw,
  Search,
  ShieldCheck,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import { INDIA_STATES } from '../data/india';
import { HERO_IMAGE } from '../data/seedPlots';
import { useOpenZamin } from '../context/OpenZaminContext';
import { IndiaPlotMap } from '../components/IndiaPlotMap';
import { PlotCard } from '../components/PlotCard';
import type { AreaUnit, FacingDirection, PlotCategory, SellerRole, SortOption } from '../types';
import { ALL_UNITS, UNIT_LABELS, getFreshness, ratePerSqFt } from '../utils/land';

const CATEGORIES: Array<'All' | PlotCategory> = [
  'All',
  'Residential',
  'Farmland',
  'Farmhouse',
  'Commercial',
  'Industrial',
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

export const HomePage: React.FC = () => {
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
    navigate,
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
    <main className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
      {/* Editorial Hero with Unified Search Pill */}
      <section className="relative mt-4 overflow-hidden rounded-3xl border border-[var(--border)] bg-[#142019]">
        <img
          src={HERO_IMAGE}
          alt="Aerial view of open land plots across India"
          className="absolute inset-0 h-full w-full object-cover opacity-55"
        />
        <div className="hero-blend absolute inset-0" />

        <div className="relative px-5 py-9 sm:px-9 sm:py-12 lg:py-14">
          <div className="max-w-2xl">
            <h1 className="font-editorial text-[36px] leading-[1.06] tracking-[-0.015em] text-white sm:text-[52px]">
              Buy &amp; sell plots across India, without the spam calls.
            </h1>
            <p className="mt-3 max-w-xl text-[14px] leading-relaxed text-white/85 sm:text-[15.5px]">
              Plots and open land only — dedicated Buyer &amp; Seller workspaces, masked number
              requests, offer tracking, outlier price alerts, and zero broker resale.
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => navigate('buyer')}
                className="cursor-pointer rounded-full border border-white/25 bg-white/12 px-3.5 py-1.5 text-xs font-semibold text-white backdrop-blur-sm transition-colors hover:bg-white/22"
              >
                Buyer Hub →
              </button>
              <button
                type="button"
                onClick={() => navigate('seller')}
                className="cursor-pointer rounded-full border border-[#d9f99d]/40 bg-[#d9f99d]/16 px-3.5 py-1.5 text-xs font-semibold text-[#ecfccb] backdrop-blur-sm transition-colors hover:bg-[#d9f99d]/26"
              >
                Seller Hub &amp; Offers →
              </button>
              <button
                type="button"
                onClick={() => navigate('tools')}
                className="cursor-pointer rounded-full border border-white/20 bg-white/8 px-3.5 py-1.5 text-xs font-semibold text-white/90 backdrop-blur-sm transition-colors hover:bg-white/18"
              >
                Unit Converter &amp; Govt Portals
              </button>
            </div>
          </div>

          {/* Search Bar */}
          <div className="mt-6 grid grid-cols-1 gap-2 rounded-2xl bg-white p-2 shadow-xl md:grid-cols-[1.5fr_1fr_1fr_auto] md:rounded-full">
            <div className="flex items-center gap-2 px-3 py-1.5">
              <Search className="h-4.5 w-4.5 shrink-0 text-neutral-400" />
              <input
                id="search-query"
                type="text"
                value={filters.query}
                onChange={(e) => setFilters((f) => ({ ...f, query: e.target.value }))}
                placeholder="City, locality, state, PIN or survey no."
                className="w-full bg-transparent text-[13.5px] font-medium text-neutral-900 placeholder:text-neutral-400 focus:outline-none"
              />
              {filters.query && (
                <button
                  type="button"
                  onClick={() => setFilters((f) => ({ ...f, query: '' }))}
                  aria-label="Clear search"
                  className="cursor-pointer rounded-full p-1 text-neutral-400 hover:bg-neutral-100 hover:text-neutral-700"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            <select
              id="search-state"
              aria-label="Filter by state"
              value={filters.state}
              onChange={(e) =>
                setFilters((f) => ({ ...f, state: e.target.value, city: 'All' }))
              }
              className="h-10 cursor-pointer border-t border-neutral-200 bg-transparent px-3 text-[13px] font-semibold text-neutral-800 focus:outline-none md:border-t-0 md:border-l"
            >
              <option value="All">All India (12 states)</option>
              {INDIA_STATES.map((s) => (
                <option key={s.code} value={s.name}>
                  {s.name}
                </option>
              ))}
            </select>

            <select
              id="search-budget"
              aria-label="Filter by max budget"
              value={filters.maxPriceInr === null ? '' : String(filters.maxPriceInr)}
              onChange={(e) =>
                setFilters((f) => ({
                  ...f,
                  maxPriceInr: e.target.value ? Number(e.target.value) : null,
                }))
              }
              className="h-10 cursor-pointer border-t border-neutral-200 bg-transparent px-3 text-[13px] font-semibold text-neutral-800 focus:outline-none md:border-t-0 md:border-l"
            >
              {BUDGET_PRESETS.map((b) => (
                <option key={b.label} value={b.value ?? ''}>
                  {b.label}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={() => {
                document.getElementById('listings-section')?.scrollIntoView({ behavior: 'smooth' });
              }}
              className="inline-flex h-10 cursor-pointer items-center justify-center rounded-xl bg-[#14532d] px-5 text-[13px] font-semibold text-white transition-colors hover:bg-[#0f4022] md:rounded-full"
            >
              Show {visibleListings.length} plots
            </button>
          </div>

          {/* Subtle anti-spam / neutrality guarantee strip */}
          <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 text-[12px] font-medium text-white/85">
            <span className="inline-flex items-center gap-1.5">
              <EyeOff className="h-3.5 w-3.5 text-[#d9f99d]" />
              No forced login or phone leaks
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Clock className="h-3.5 w-3.5 text-[#d9f99d]" />
              Freshness-dated &amp; duplicate-checked
            </span>
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck className="h-3.5 w-3.5 text-[#d9f99d]" />
              Neutral board — deal directly
            </span>
          </div>
        </div>
      </section>

      {/* Filter & View Controls */}
      <section id="listings-section" className="mt-7">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          {/* Category pills */}
          <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto pb-1">
            {CATEGORIES.map((cat) => {
              const active = filters.category === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setFilters((f) => ({ ...f, category: cat }))}
                  className={`shrink-0 cursor-pointer rounded-full border px-3.5 py-1.5 text-[12.5px] font-semibold transition-colors ${
                    active
                      ? 'border-[var(--primary)] bg-[var(--primary)] text-[var(--primary-ink)]'
                      : 'border-[var(--border)] bg-[var(--surface)] text-[var(--ink-muted)] hover:border-[var(--border-strong)] hover:text-[var(--ink)]'
                  }`}
                >
                  {cat === 'All' ? 'All Plots' : cat}
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Quick unit switcher on mobile too */}
            <select
              aria-label="Unit selector"
              value={displayUnit}
              onChange={(e) => setDisplayUnit(e.target.value as AreaUnit)}
              className="h-9 cursor-pointer rounded-full border border-[var(--border)] bg-[var(--surface)] px-3 text-xs font-semibold text-[var(--ink)] sm:hidden"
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
              className={`inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full border px-3.5 text-xs font-semibold transition-colors ${
                showMoreFilters || activeFilterCount > 0
                  ? 'border-[var(--primary)] bg-[var(--primary-soft)] text-[var(--primary)]'
                  : 'border-[var(--border)] bg-[var(--surface)] text-[var(--ink-muted)] hover:text-[var(--ink)]'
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
              className="h-9 cursor-pointer rounded-full border border-[var(--border)] bg-[var(--surface)] px-3 text-xs font-semibold text-[var(--ink)]"
            >
              <option value="fresh">Sort: Freshest</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
              <option value="rate_asc">Rate: Lowest / unit</option>
              <option value="rate_desc">Rate: Highest / unit</option>
              <option value="area_desc">Area: Largest</option>
            </select>

            <div className="inline-flex h-9 rounded-full border border-[var(--border)] bg-[var(--surface)] p-0.5">
              <button
                id="view-grid-btn"
                type="button"
                onClick={() => setViewMode('grid')}
                className={`inline-flex cursor-pointer items-center gap-1 rounded-full px-3 text-xs font-semibold transition-colors ${
                  viewMode === 'grid'
                    ? 'bg-[var(--ink)] text-[var(--bg)]'
                    : 'text-[var(--ink-muted)] hover:text-[var(--ink)]'
                }`}
              >
                <LayoutGrid className="h-3.5 w-3.5" />
                <span>Grid</span>
              </button>
              <button
                id="view-map-btn"
                type="button"
                onClick={() => setViewMode('map')}
                className={`inline-flex cursor-pointer items-center gap-1 rounded-full px-3 text-xs font-semibold transition-colors ${
                  viewMode === 'map'
                    ? 'bg-[var(--ink)] text-[var(--bg)]'
                    : 'text-[var(--ink-muted)] hover:text-[var(--ink)]'
                }`}
              >
                <MapIcon className="h-3.5 w-3.5" />
                <span>Map</span>
              </button>
            </div>
          </div>
        </div>

        {/* Expandable Advanced Filters */}
        {showMoreFilters && (
          <div className="animate-page-in mt-3 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <div>
                <label className="text-[11px] font-semibold uppercase tracking-wide text-[var(--ink-subtle)]">
                  City
                </label>
                <select
                  value={filters.city}
                  onChange={(e) => setFilters((f) => ({ ...f, city: e.target.value }))}
                  className="mt-1 h-9 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 text-xs font-semibold text-[var(--ink)]"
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
                <label className="text-[11px] font-semibold uppercase tracking-wide text-[var(--ink-subtle)]">
                  Listed By
                </label>
                <select
                  value={filters.sellerRole}
                  onChange={(e) =>
                    setFilters((f) => ({ ...f, sellerRole: e.target.value as 'All' | SellerRole }))
                  }
                  className="mt-1 h-9 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 text-xs font-semibold text-[var(--ink)]"
                >
                  <option value="All">Anyone</option>
                  <option value="Direct Owner">Direct Owner only</option>
                  <option value="Layout Seller">Layout Seller</option>
                  <option value="Authorized Rep">Authorized Rep</option>
                  <option value="Agent / Broker">Agent / Broker</option>
                </select>
              </div>

              <div>
                <label className="text-[11px] font-semibold uppercase tracking-wide text-[var(--ink-subtle)]">
                  Facing
                </label>
                <select
                  value={filters.facing}
                  onChange={(e) =>
                    setFilters((f) => ({ ...f, facing: e.target.value as 'All' | FacingDirection }))
                  }
                  className="mt-1 h-9 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 text-xs font-semibold text-[var(--ink)]"
                >
                  {FACING_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt === 'All' ? 'Any direction' : opt}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-[11px] font-semibold uppercase tracking-wide text-[var(--ink-subtle)]">
                  Min. Road Width
                </label>
                <select
                  value={filters.minRoadFt === null ? '' : String(filters.minRoadFt)}
                  onChange={(e) =>
                    setFilters((f) => ({
                      ...f,
                      minRoadFt: e.target.value ? Number(e.target.value) : null,
                    }))
                  }
                  className="mt-1 h-9 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 text-xs font-semibold text-[var(--ink)]"
                >
                  <option value="">Any width</option>
                  <option value="20">20 ft &amp; wider</option>
                  <option value="30">30 ft &amp; wider</option>
                  <option value="40">40 ft &amp; wider</option>
                  <option value="60">60 ft &amp; wider</option>
                </select>
              </div>
            </div>

            <div className="mt-3.5 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border)] pt-3">
              <div className="flex flex-wrap items-center gap-4 text-xs font-medium text-[var(--ink)]">
                <label className="inline-flex cursor-pointer items-center gap-1.5">
                  <input
                    type="checkbox"
                    checked={filters.cornerOnly}
                    onChange={(e) => setFilters((f) => ({ ...f, cornerOnly: e.target.checked }))}
                    className="h-4 w-4 accent-[var(--primary)]"
                  />
                  <span>Corner plots only</span>
                </label>
                <label className="inline-flex cursor-pointer items-center gap-1.5">
                  <input
                    type="checkbox"
                    checked={filters.boundaryOnly}
                    onChange={(e) => setFilters((f) => ({ ...f, boundaryOnly: e.target.checked }))}
                    className="h-4 w-4 accent-[var(--primary)]"
                  />
                  <span>Boundary wall / fenced</span>
                </label>
                <label className="inline-flex cursor-pointer items-center gap-1.5">
                  <input
                    type="checkbox"
                    checked={filters.excludeStale}
                    onChange={(e) => setFilters((f) => ({ ...f, excludeStale: e.target.checked }))}
                    className="h-4 w-4 accent-[var(--primary)]"
                  />
                  <span>Hide unconfirmed (&gt;30d)</span>
                </label>
              </div>

              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex cursor-pointer items-center gap-1 text-xs font-semibold text-[var(--primary)] hover:underline"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Reset filters</span>
              </button>
            </div>
          </div>
        )}

        {/* Result header */}
        <div className="mt-5 flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2.5">
            <p className="text-[13.5px] font-semibold text-[var(--ink)]">
              <span className="tabular">{visibleListings.length}</span>{' '}
              {visibleListings.length === 1 ? 'plot' : 'plots'} listed across India
            </p>
            {activeFilterCount > 0 && (
              <>
                <button
                  type="button"
                  onClick={() => {
                    const label = [
                      filters.state !== 'All' ? filters.state : 'All India',
                      filters.category !== 'All' ? filters.category : 'All Plots',
                      filters.city !== 'All' ? filters.city : null,
                      filters.sellerRole !== 'All' ? filters.sellerRole : null,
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
                  className="inline-flex cursor-pointer items-center gap-1 rounded-full bg-[var(--primary-soft)] px-2.5 py-1 text-[11px] font-bold text-[var(--primary)] hover:opacity-90"
                >
                  <Bell className="h-3 w-3" />
                  <span>Save alert</span>
                </button>
                <button
                  type="button"
                  onClick={resetFilters}
                  className="cursor-pointer text-xs font-semibold text-[var(--primary)] hover:underline"
                >
                  Clear filters
                </button>
              </>
            )}
          </div>
          <p className="text-xs text-[var(--ink-subtle)]">
            All specs &amp; documents are self-declared by sellers. Always verify originals.
          </p>
        </div>

        {/* Listings Area */}
        {visibleListings.length === 0 ? (
          <div className="mt-6 rounded-2xl border border-[var(--border)] bg-[var(--surface)] px-6 py-14 text-center">
            <h2 className="text-lg font-bold text-[var(--ink)]">No plots match your filters</h2>
            <p className="mt-1.5 text-sm text-[var(--ink-muted)]">
              Try widening your budget, removing a state filter, or list your own plot free.
            </p>
            <div className="mt-5 flex flex-wrap justify-center gap-2.5">
              <button
                type="button"
                onClick={resetFilters}
                className="cursor-pointer rounded-full border border-[var(--border-strong)] px-4 py-2 text-xs font-semibold text-[var(--ink)] hover:bg-[var(--surface-alt)]"
              >
                Reset all filters
              </button>
              <button
                type="button"
                onClick={() => navigate('post')}
                className="cursor-pointer rounded-full bg-[var(--primary)] px-4 py-2 text-xs font-semibold text-[var(--primary-ink)]"
              >
                Post a plot free
              </button>
            </div>
          </div>
        ) : viewMode === 'map' ? (
          <div className="mt-5 grid grid-cols-1 gap-5 lg:grid-cols-[1.05fr_1fr]">
            <div className="lg:sticky lg:top-20 lg:self-start">
              <IndiaPlotMap
                plots={visibleListings}
                highlightedId={highlightedId}
                onSelectHighlight={setHighlightedId}
              />
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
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
          <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {visibleListings.map((plot) => (
              <PlotCard key={plot.id} plot={plot} allPlots={listings} />
            ))}
          </div>
        )}
      </section>

      {/* Why OpenZamin — quiet, scannable, practical difference vs legacy portals */}
      <section className="mt-14 border-t border-[var(--border)] pt-10">
        <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
          <div>
            <h2 className="text-xl font-extrabold tracking-tight text-[var(--ink)] sm:text-2xl">
              Built to fix what frustrates plot buyers &amp; sellers
            </h2>
            <p className="mt-1 text-sm text-[var(--ink-muted)]">
              Practical safeguards inspired by real complaints on Indian property forums.
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigate('legal')}
            className="cursor-pointer self-start text-xs font-semibold text-[var(--primary)] hover:underline sm:self-auto"
          >
            Read safety &amp; terms →
          </button>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            {
              title: 'Zero spam-call leaks',
              desc: 'No public phone numbers and no brochure-download lead traps. Contact is single-slot per plot.',
            },
            {
              title: 'Price outlier alerts',
              desc: 'Every listing compares ₹/sq.ft against its local median so bait-and-switch ads stand out immediately.',
            },
            {
              title: 'Duplicate & stale checks',
              desc: 'Survey/plot matching catches reposts; listings unconfirmed past 30 days are visibly marked.',
            },
            {
              title: 'Strictly P2P & neutral',
              desc: 'No fake “verified” stamp, no brokerage, no escrow. Deals and legal checks stay between buyer & seller.',
            },
          ].map((item) => (
            <div
              key={item.title}
              className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5"
            >
              <h3 className="text-[14.5px] font-bold text-[var(--ink)]">{item.title}</h3>
              <p className="mt-1.5 text-[13px] leading-relaxed text-[var(--ink-muted)]">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
};
