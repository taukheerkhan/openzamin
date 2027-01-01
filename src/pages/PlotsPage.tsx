import React, { useMemo, useState } from 'react';
import {
  Bell,
  ChevronDown,
  MapPin,
  RotateCcw,
  Search,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import { ONLY_STATES, ONLY_UTS } from '../data/india';
import { useOpenZamin } from '../context/OpenZaminContext';
import { PlotCard } from '../components/PlotCard';
import type { AreaUnit, FacingDirection, PlotCategory, SellerRole, SortOption } from '../types';
import { ALL_UNITS, UNIT_LABELS, daysSince, getFreshness, ratePerSqFt } from '../utils/land';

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

const AREA_PRESETS = [
  { label: 'Any area', min: null, max: null },
  { label: 'Up to 1,500 sq.ft', min: null, max: 1500 },
  { label: '1,500 – 3,000 sq.ft', min: 1500, max: 3000 },
  { label: '3,000+ sq.ft', min: 3000, max: null },
  { label: '1+ Acre', min: 43560, max: null },
];

const POSTED_OPTIONS = [
  { label: 'Anytime', value: null },
  { label: 'Last 24 hours', value: 1 },
  { label: 'Last 7 days', value: 7 },
  { label: 'Last 30 days', value: 30 },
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
    displayUnit,
    setDisplayUnit,
    addSavedSearch,
  } = useOpenZamin();

  const [showMoreFilters, setShowMoreFilters] = useState(false);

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
      if (filters.maxAreaSqFt !== null && p.areaSqFt > filters.maxAreaSqFt) return false;
      if (filters.maxAgeDays !== null && daysSince(p.postedAt) > filters.maxAgeDays) return false;
      if (filters.facing !== 'All' && p.facing !== filters.facing) return false;
      if (filters.minRoadFt !== null && p.roadWidthFt < filters.minRoadFt) return false;
      if (filters.cornerOnly && !p.cornerPlot) return false;
      if (filters.boundaryOnly && !p.boundaryWall) return false;
      if (filters.gatedOnly && !p.gatedLayout) return false;
      if (filters.utilitiesReady && !(p.waterAvailable && p.electricityAvailable)) return false;
      if (filters.negotiableOnly && !p.negotiable) return false;
      if (filters.clearTitleDeclared && p.docs.titleDeedAvailable !== 'Yes') return false;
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

  const activeChips = useMemo(() => {
    const chips: Array<{ key: string; label: string; clear: () => void }> = [];
    if (filters.category !== 'All')
      chips.push({ key: 'cat', label: filters.category, clear: () => setFilters((f) => ({ ...f, category: 'All' })) });
    if (filters.state !== 'All')
      chips.push({ key: 'state', label: filters.state, clear: () => setFilters((f) => ({ ...f, state: 'All', city: 'All' })) });
    if (filters.city !== 'All')
      chips.push({ key: 'city', label: filters.city, clear: () => setFilters((f) => ({ ...f, city: 'All' })) });
    if (filters.sellerRole !== 'All')
      chips.push({ key: 'role', label: filters.sellerRole, clear: () => setFilters((f) => ({ ...f, sellerRole: 'All' })) });
    if (filters.maxPriceInr !== null) {
      const b = BUDGET_PRESETS.find((x) => x.value === filters.maxPriceInr);
      chips.push({ key: 'budget', label: b?.label ?? 'Budget set', clear: () => setFilters((f) => ({ ...f, maxPriceInr: null })) });
    }
    if (filters.minAreaSqFt !== null || filters.maxAreaSqFt !== null)
      chips.push({ key: 'area', label: 'Area filter', clear: () => setFilters((f) => ({ ...f, minAreaSqFt: null, maxAreaSqFt: null })) });
    if (filters.maxAgeDays !== null)
      chips.push({ key: 'age', label: `Last ${filters.maxAgeDays}d`, clear: () => setFilters((f) => ({ ...f, maxAgeDays: null })) });
    if (filters.facing !== 'All')
      chips.push({ key: 'facing', label: `${filters.facing} facing`, clear: () => setFilters((f) => ({ ...f, facing: 'All' })) });
    if (filters.minRoadFt !== null)
      chips.push({ key: 'road', label: `${filters.minRoadFt} ft+ road`, clear: () => setFilters((f) => ({ ...f, minRoadFt: null })) });
    if (filters.cornerOnly)
      chips.push({ key: 'corner', label: 'Corner plot', clear: () => setFilters((f) => ({ ...f, cornerOnly: false })) });
    if (filters.boundaryOnly)
      chips.push({ key: 'wall', label: 'Boundary wall', clear: () => setFilters((f) => ({ ...f, boundaryOnly: false })) });
    if (filters.gatedOnly)
      chips.push({ key: 'gated', label: 'Gated layout', clear: () => setFilters((f) => ({ ...f, gatedOnly: false })) });
    if (filters.utilitiesReady)
      chips.push({ key: 'util', label: 'Water & power', clear: () => setFilters((f) => ({ ...f, utilitiesReady: false })) });
    if (filters.negotiableOnly)
      chips.push({ key: 'neg', label: 'Negotiable', clear: () => setFilters((f) => ({ ...f, negotiableOnly: false })) });
    if (filters.clearTitleDeclared)
      chips.push({ key: 'title', label: 'Title declared', clear: () => setFilters((f) => ({ ...f, clearTitleDeclared: false })) });
    if (filters.excludeStale)
      chips.push({ key: 'stale', label: 'Confirmed recently', clear: () => setFilters((f) => ({ ...f, excludeStale: false })) });
    return chips;
  }, [filters, setFilters]);

  const availableCities = useMemo(() => {
    if (filters.state === 'All') {
      return Array.from(new Set(listings.map((p) => p.city))).sort();
    }
    return Array.from(
      new Set(listings.filter((p) => p.state === filters.state).map((p) => p.city)),
    ).sort();
  }, [listings, filters.state]);

  const selectedAreaIndex = AREA_PRESETS.findIndex(
    (p) => p.min === filters.minAreaSqFt && p.max === filters.maxAreaSqFt,
  );

  return (
    <main className="w-full">
      {/* Top seamless band with redesigned search bar */}
      <section className="w-full border-b border-[var(--border)] bg-[var(--band)] py-8 sm:py-10">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <h1 className="font-display text-[28px] font-bold tracking-[-0.025em] text-[var(--ink)] sm:text-[36px]">
                {filters.category === 'All' ? 'All Plots' : `${filters.category} Plots`}
              </h1>
              <div className="mt-1 flex flex-wrap items-center gap-3 text-[13.5px] text-[var(--ink-subtle)]">
                <span>Direct listings across Indian states &amp; union territories</span>
                {activeChips.length > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      const label = activeChips.slice(0, 3).map((c) => c.label).join(' · ');
                      addSavedSearch(label, { ...filters });
                    }}
                    className="inline-flex cursor-pointer items-center gap-1 font-semibold text-[var(--primary)] hover:underline"
                  >
                    <Bell className="h-3.5 w-3.5" />
                    <span>Save alert</span>
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Elevated pill search bar */}
          <div className="mt-5 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-2 shadow-[0_8px_28px_-14px_rgba(20,25,22,0.12)] sm:flex sm:items-center sm:gap-1 sm:rounded-full sm:p-1.5">
            <div className="flex flex-1 items-center gap-2.5 px-3 py-2 sm:py-0 sm:pl-4">
              <Search className="h-[18px] w-[18px] shrink-0 text-[var(--primary)]" />
              <input
                id="plots-search-query"
                type="text"
                value={filters.query}
                onChange={(e) => setFilters((f) => ({ ...f, query: e.target.value }))}
                placeholder="Search city, locality, PIN, or survey no..."
                className="w-full bg-transparent text-[14.5px] text-[var(--ink)] placeholder:text-[var(--ink-subtle)] focus:outline-none"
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

            <div className="mt-1.5 flex flex-wrap items-center gap-2 border-t border-[var(--border)] pt-2 sm:mt-0 sm:flex-nowrap sm:border-t-0 sm:border-l sm:pt-0 sm:pl-2">
              <div className="relative flex flex-1 items-center sm:w-[178px] sm:flex-none">
                <MapPin className="pointer-events-none absolute left-2.5 h-4 w-4 text-[var(--ink-subtle)]" />
                <select
                  aria-label="Filter by state or union territory"
                  value={filters.state}
                  onChange={(e) => setFilters((f) => ({ ...f, state: e.target.value, city: 'All' }))}
                  className="h-10 w-full cursor-pointer appearance-none rounded-xl bg-transparent pl-8 pr-7 text-[13px] font-medium text-[var(--ink)] focus:outline-none"
                >
                  <option value="All">All India</option>
                  <optgroup label="States">
                    {ONLY_STATES.map((s) => (
                      <option key={s.code} value={s.name}>
                        {s.name}
                      </option>
                    ))}
                  </optgroup>
                  <optgroup label="Union Territories">
                    {ONLY_UTS.map((s) => (
                      <option key={s.code} value={s.name}>
                        {s.name}
                      </option>
                    ))}
                  </optgroup>
                </select>
                <ChevronDown className="pointer-events-none absolute right-2 h-3.5 w-3.5 text-[var(--ink-subtle)]" />
              </div>

              <div className="relative flex flex-1 items-center border-l border-[var(--border)] pl-2 sm:w-[140px] sm:flex-none">
                <select
                  aria-label="Filter by max budget"
                  value={filters.maxPriceInr === null ? '' : String(filters.maxPriceInr)}
                  onChange={(e) =>
                    setFilters((f) => ({
                      ...f,
                      maxPriceInr: e.target.value ? Number(e.target.value) : null,
                    }))
                  }
                  className="h-10 w-full cursor-pointer appearance-none rounded-xl bg-transparent pl-2 pr-7 text-[13px] font-medium text-[var(--ink)] focus:outline-none"
                >
                  {BUDGET_PRESETS.map((b) => (
                    <option key={b.label} value={b.value ?? ''}>
                      {b.label}
                    </option>
                  ))}
                </select>
                <ChevronDown className="pointer-events-none absolute right-2 h-3.5 w-3.5 text-[var(--ink-subtle)]" />
              </div>
            </div>
          </div>

          {/* Clean category pills */}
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

      {/* Main Listings Grid */}
      <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
        <div className="flex flex-wrap items-center gap-2 pb-4">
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
            className={`inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full border px-4 text-xs font-semibold transition-colors ${
              showMoreFilters || activeChips.length > 0
                ? 'border-[var(--ink)] bg-[var(--surface-alt)] text-[var(--ink)]'
                : 'border-[var(--border)] bg-[var(--surface)] text-[var(--ink-muted)] hover:border-[var(--border-strong)]'
            }`}
          >
            <SlidersHorizontal className="h-3.5 w-3.5" />
            <span>Filters</span>
          </button>

          <select
            id="sort-select"
            aria-label="Sort plots"
            value={filters.sort}
            onChange={(e) => setFilters((f) => ({ ...f, sort: e.target.value as SortOption }))}
            className="h-9 cursor-pointer rounded-full border border-[var(--border)] bg-[var(--surface)] px-3 text-xs font-medium text-[var(--ink)]"
          >
            <option value="fresh">Sort: Freshest</option>
            <option value="price_asc">Price: Low–High</option>
            <option value="price_desc">Price: High–Low</option>
            <option value="rate_asc">Lowest rate</option>
            <option value="rate_desc">Highest rate</option>
            <option value="area_desc">Largest area</option>
          </select>
        </div>

        {/* Removable active filter chips (99acres / Airbnb style) */}
        {activeChips.length > 0 && (
          <div className="mb-5 flex flex-wrap items-center gap-2">
            {activeChips.map((chip) => (
              <button
                key={chip.key}
                type="button"
                onClick={chip.clear}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[var(--border-strong)] bg-[var(--surface)] px-3 py-1 text-xs font-medium text-[var(--ink)] hover:bg-[var(--surface-alt)]"
              >
                <span>{chip.label}</span>
                <X className="h-3 w-3 text-[var(--ink-subtle)]" />
              </button>
            ))}
            <button
              type="button"
              onClick={resetFilters}
              className="cursor-pointer px-2 text-xs font-semibold text-[var(--primary)] hover:underline"
            >
              Clear all
            </button>
          </div>
        )}

        {/* Expandable 99acres-class Plot Filters */}
        {showMoreFilters && (
          <div className="animate-page-in mb-6 rounded-2xl border border-[var(--border)] bg-[var(--band)] p-5">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <div>
                <label className="text-[11px] font-semibold uppercase tracking-wide text-[var(--ink-subtle)]">City</label>
                <select
                  value={filters.city}
                  onChange={(e) => setFilters((f) => ({ ...f, city: e.target.value }))}
                  className="mt-1 h-10 w-full rounded-xl border border-[var(--border-strong)] bg-[var(--surface)] px-3 text-xs font-medium text-[var(--ink)]"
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
                <label className="text-[11px] font-semibold uppercase tracking-wide text-[var(--ink-subtle)]">Listed By</label>
                <select
                  value={filters.sellerRole}
                  onChange={(e) =>
                    setFilters((f) => ({ ...f, sellerRole: e.target.value as 'All' | SellerRole }))
                  }
                  className="mt-1 h-10 w-full rounded-xl border border-[var(--border-strong)] bg-[var(--surface)] px-3 text-xs font-medium text-[var(--ink)]"
                >
                  <option value="All">Anyone</option>
                  <option value="Direct Owner">Direct Owner only</option>
                  <option value="Layout Seller">Layout Seller</option>
                  <option value="Authorized Rep">Authorized Rep</option>
                  <option value="Agent / Broker">Agent / Broker</option>
                </select>
              </div>

              <div>
                <label className="text-[11px] font-semibold uppercase tracking-wide text-[var(--ink-subtle)]">Plot Area</label>
                <select
                  value={selectedAreaIndex >= 0 ? String(selectedAreaIndex) : '0'}
                  onChange={(e) => {
                    const preset = AREA_PRESETS[Number(e.target.value)] ?? AREA_PRESETS[0];
                    setFilters((f) => ({ ...f, minAreaSqFt: preset.min, maxAreaSqFt: preset.max }));
                  }}
                  className="mt-1 h-10 w-full rounded-xl border border-[var(--border-strong)] bg-[var(--surface)] px-3 text-xs font-medium text-[var(--ink)]"
                >
                  {AREA_PRESETS.map((p, idx) => (
                    <option key={p.label} value={idx}>
                      {p.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-[11px] font-semibold uppercase tracking-wide text-[var(--ink-subtle)]">Posted Within</label>
                <select
                  value={filters.maxAgeDays === null ? '' : String(filters.maxAgeDays)}
                  onChange={(e) =>
                    setFilters((f) => ({
                      ...f,
                      maxAgeDays: e.target.value ? Number(e.target.value) : null,
                    }))
                  }
                  className="mt-1 h-10 w-full rounded-xl border border-[var(--border-strong)] bg-[var(--surface)] px-3 text-xs font-medium text-[var(--ink)]"
                >
                  {POSTED_OPTIONS.map((opt) => (
                    <option key={opt.label} value={opt.value ?? ''}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-[11px] font-semibold uppercase tracking-wide text-[var(--ink-subtle)]">Facing</label>
                <select
                  value={filters.facing}
                  onChange={(e) =>
                    setFilters((f) => ({ ...f, facing: e.target.value as 'All' | FacingDirection }))
                  }
                  className="mt-1 h-10 w-full rounded-xl border border-[var(--border-strong)] bg-[var(--surface)] px-3 text-xs font-medium text-[var(--ink)]"
                >
                  {FACING_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt === 'All' ? 'Any direction' : opt}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-[11px] font-semibold uppercase tracking-wide text-[var(--ink-subtle)]">Min. Road Width</label>
                <select
                  value={filters.minRoadFt === null ? '' : String(filters.minRoadFt)}
                  onChange={(e) =>
                    setFilters((f) => ({
                      ...f,
                      minRoadFt: e.target.value ? Number(e.target.value) : null,
                    }))
                  }
                  className="mt-1 h-10 w-full rounded-xl border border-[var(--border-strong)] bg-[var(--surface)] px-3 text-xs font-medium text-[var(--ink)]"
                >
                  <option value="">Any width</option>
                  <option value="20">20 ft &amp; wider</option>
                  <option value="30">30 ft &amp; wider</option>
                  <option value="40">40 ft &amp; wider</option>
                  <option value="60">60 ft &amp; wider</option>
                </select>
              </div>
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border)] pt-4">
              <div className="flex flex-wrap items-center gap-x-5 gap-y-2.5 text-xs font-medium text-[var(--ink)]">
                {[
                  { label: 'Corner plot', val: filters.cornerOnly, set: (v: boolean) => setFilters((f) => ({ ...f, cornerOnly: v })) },
                  { label: 'Boundary wall', val: filters.boundaryOnly, set: (v: boolean) => setFilters((f) => ({ ...f, boundaryOnly: v })) },
                  { label: 'Gated layout', val: filters.gatedOnly, set: (v: boolean) => setFilters((f) => ({ ...f, gatedOnly: v })) },
                  { label: 'Water & power ready', val: filters.utilitiesReady, set: (v: boolean) => setFilters((f) => ({ ...f, utilitiesReady: v })) },
                  { label: 'Negotiable only', val: filters.negotiableOnly, set: (v: boolean) => setFilters((f) => ({ ...f, negotiableOnly: v })) },
                  { label: 'Title deed declared', val: filters.clearTitleDeclared, set: (v: boolean) => setFilters((f) => ({ ...f, clearTitleDeclared: v })) },
                  { label: 'Confirmed recently', val: filters.excludeStale, set: (v: boolean) => setFilters((f) => ({ ...f, excludeStale: v })) },
                ].map((cb) => (
                  <label key={cb.label} className="inline-flex cursor-pointer items-center gap-2">
                    <input
                      type="checkbox"
                      checked={cb.val}
                      onChange={(e) => cb.set(e.target.checked)}
                      className="h-4 w-4 accent-[var(--primary)]"
                    />
                    <span>{cb.label}</span>
                  </label>
                ))}
              </div>

              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex cursor-pointer items-center gap-1 text-xs font-semibold text-[var(--primary)] hover:underline"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Reset all</span>
              </button>
            </div>
          </div>
        )}

        {/* Spacious uncluttered card grid */}
        {visibleListings.length === 0 ? (
          <div className="rounded-2xl bg-[var(--band)] px-6 py-16 text-center">
            <h2 className="text-lg font-semibold text-[var(--ink)]">No matching plots</h2>
            <p className="mt-1.5 text-sm text-[var(--ink-subtle)]">
              Try another state, widen your budget, or clear filters.
            </p>
            <button
              type="button"
              onClick={resetFilters}
              className="mt-5 cursor-pointer rounded-full bg-[var(--ink)] px-5 py-2 text-xs font-medium text-[var(--bg)]"
            >
              Show all plots
            </button>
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
