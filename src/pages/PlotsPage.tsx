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
import { ALL_UNITS, UNIT_LABELS, daysSince, getLandTerms, ratePerSqFt } from '../utils/land';

const CATEGORIES: Array<{ id: 'All' | PlotCategory; label: string }> = [
  { id: 'All', label: 'All' },
  { id: 'Residential', label: 'Residential' },
  { id: 'Flat/Apartment', label: 'Flat/Apartment' },
  { id: 'Projects', label: 'Projects' },
  { id: 'Layouts', label: 'Layouts' },
  { id: 'PG', label: 'PG' },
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
          p.docs.layoutApproval,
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
          return new Date(b.postedAt).getTime() - new Date(a.postedAt).getTime();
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
      chips.push({ key: 'area', label: 'Area set', clear: () => setFilters((f) => ({ ...f, minAreaSqFt: null, maxAreaSqFt: null })) });
    if (filters.maxAgeDays !== null)
      chips.push({ key: 'age', label: `Last ${filters.maxAgeDays}d`, clear: () => setFilters((f) => ({ ...f, maxAgeDays: null })) });
    if (filters.facing !== 'All')
      chips.push({ key: 'facing', label: `${filters.facing} facing`, clear: () => setFilters((f) => ({ ...f, facing: 'All' })) });
    if (filters.minRoadFt !== null)
      chips.push({ key: 'road', label: `${filters.minRoadFt} ft+ road`, clear: () => setFilters((f) => ({ ...f, minRoadFt: null })) });
    if (filters.cornerOnly)
      chips.push({ key: 'corner', label: 'Corner land', clear: () => setFilters((f) => ({ ...f, cornerOnly: false })) });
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
    <main className="w-full pb-12">
      {/* Redesigned calm Search & Filter Band */}
      <section className="w-full border-b border-[var(--border)] bg-[var(--band)] py-7 sm:py-9">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <div>
              <h1 className="font-display text-[26px] font-bold tracking-[-0.025em] text-[var(--ink)] sm:text-[34px]">
                {filters.category === 'All' ? 'Explore Listings' : getLandTerms(filters.category).plural}
              </h1>
              <p className="mt-0.5 text-[13.5px] text-[var(--ink-subtle)]">
                Browse plots, flats, projects, layouts, PG, and land by city and approval
              </p>
            </div>

            {activeChips.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  const label = activeChips.slice(0, 3).map((c) => c.label).join(' · ');
                  addSavedSearch(label, { ...filters });
                }}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--surface)] px-3.5 py-1.5 text-[12px] font-semibold text-[var(--primary)] hover:border-[var(--primary)]"
              >
                <Bell className="h-3.5 w-3.5" />
                <span>Save alert</span>
              </button>
            )}
          </div>

          {/* Unified crisp search + location + budget + Filters bar */}
          <div className="mt-5 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-2 shadow-[0_8px_28px_-16px_rgba(26,25,23,0.14)] lg:flex lg:items-center lg:gap-1 lg:p-1.5">
            <div className="flex flex-1 items-center gap-2.5 px-3 py-2 lg:py-0 lg:pl-4">
              <Search className="h-[18px] w-[18px] shrink-0 text-[var(--primary)]" />
              <input
                id="plots-search-query"
                type="text"
                value={filters.query}
                onChange={(e) => setFilters((f) => ({ ...f, query: e.target.value }))}
                placeholder="City, locality, PIN, or approval..."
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

            <div className="mt-1.5 flex flex-wrap items-center gap-2 border-t border-[var(--border)] pt-2 lg:mt-0 lg:flex-nowrap lg:border-t-0 lg:border-l lg:pt-0 lg:pl-2">
              <div className="relative flex min-w-[130px] flex-1 items-center lg:w-[165px] lg:flex-none">
                <MapPin className="pointer-events-none absolute left-2.5 h-4 w-4 text-[var(--ink-subtle)]" />
                <select
                  aria-label="Filter by state or union territory"
                  value={filters.state}
                  onChange={(e) => setFilters((f) => ({ ...f, state: e.target.value, city: 'All' }))}
                  className="h-10 w-full cursor-pointer appearance-none rounded-xl bg-transparent pl-8 pr-6 text-[13px] font-medium text-[var(--ink)] focus:outline-none"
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

              <div className="relative flex min-w-[120px] flex-1 items-center border-l border-[var(--border)] pl-2 lg:w-[138px] lg:flex-none">
                <select
                  aria-label="Filter by max budget"
                  value={filters.maxPriceInr === null ? '' : String(filters.maxPriceInr)}
                  onChange={(e) =>
                    setFilters((f) => ({
                      ...f,
                      maxPriceInr: e.target.value ? Number(e.target.value) : null,
                    }))
                  }
                  className="h-10 w-full cursor-pointer appearance-none rounded-xl bg-transparent pl-1 pr-6 text-[13px] font-medium text-[var(--ink)] focus:outline-none"
                >
                  {BUDGET_PRESETS.map((b) => (
                    <option key={b.label} value={b.value ?? ''}>
                      {b.label}
                    </option>
                  ))}
                </select>
                <ChevronDown className="pointer-events-none absolute right-2 h-3.5 w-3.5 text-[var(--ink-subtle)]" />
              </div>

              <button
                id="toggle-more-filters"
                type="button"
                onClick={() => setShowMoreFilters((v) => !v)}
                className={`inline-flex h-10 w-full shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-xl px-4 text-[13px] font-semibold transition-colors lg:w-auto ${
                  showMoreFilters || activeChips.length > 0
                    ? 'bg-[var(--primary)] text-[var(--primary-ink)] hover:bg-[var(--primary-hover)]'
                    : 'bg-[var(--surface-alt)] text-[var(--ink)] hover:bg-[var(--border)]'
                }`}
              >
                <SlidersHorizontal className="h-3.5 w-3.5" />
                <span>Filters</span>
                {activeChips.length > 0 && (
                  <span className="ml-0.5 rounded-full bg-[var(--primary-ink)]/18 px-1.5 text-[11px] font-bold text-[var(--primary-ink)]">
                    {activeChips.length}
                  </span>
                )}
              </button>
            </div>
          </div>

          {/* Clean single-row category pills + unit & sort */}
          <div className="mt-4 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <div className="no-scrollbar flex items-center gap-2 overflow-x-auto pb-1 md:pb-0">
              {CATEGORIES.map((cat) => {
                const active = filters.category === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setFilters((f) => ({ ...f, category: cat.id }))}
                    className={`shrink-0 cursor-pointer rounded-full border px-3.5 py-1.5 text-[12.5px] font-medium transition-colors ${
                      active
                        ? 'border-[var(--ink)] bg-[var(--ink)] text-[var(--bg)]'
                        : 'border-[var(--border)] bg-[var(--surface)] text-[var(--ink-muted)] hover:border-[var(--border-strong)] hover:text-[var(--ink)]'
                    }`}
                  >
                    {cat.label}
                  </button>
                );
              })}
            </div>

            <div className="flex shrink-0 items-center gap-2">
              <select
                aria-label="Unit selector"
                value={displayUnit}
                onChange={(e) => setDisplayUnit(e.target.value as AreaUnit)}
                className="h-9 cursor-pointer rounded-full border border-[var(--border)] bg-[var(--surface)] px-3 text-[12px] font-medium text-[var(--ink)]"
              >
                {ALL_UNITS.map((u) => (
                  <option key={u} value={u}>
                    {UNIT_LABELS[u]}
                  </option>
                ))}
              </select>

              <select
                id="sort-select"
                aria-label="Sort plots"
                value={filters.sort}
                onChange={(e) => setFilters((f) => ({ ...f, sort: e.target.value as SortOption }))}
                className="h-9 cursor-pointer rounded-full border border-[var(--border)] bg-[var(--surface)] px-3 text-[12px] font-medium text-[var(--ink)]"
              >
                <option value="fresh">Newest</option>
                <option value="price_asc">Price: Low–High</option>
                <option value="price_desc">Price: High–Low</option>
                <option value="rate_asc">Lowest rate</option>
                <option value="rate_desc">Highest rate</option>
                <option value="area_desc">Largest area</option>
              </select>
            </div>
          </div>

          {/* Structured collapsible 3-column filter panel */}
          {showMoreFilters && (
            <div className="mt-4 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-sm">
              <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
                {/* Column 1: Location & Size */}
                <div className="space-y-3">
                  <h2 className="text-[11.5px] font-bold uppercase tracking-[0.06em] text-[var(--ink-subtle)]">
                    Location &amp; Size
                  </h2>
                  <div>
                    <label className="text-xs font-medium text-[var(--ink-muted)]">City / Town</label>
                    <select
                      value={filters.city}
                      onChange={(e) => setFilters((f) => ({ ...f, city: e.target.value }))}
                      className="mt-1 h-9 w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg)] px-3 text-xs font-medium text-[var(--ink)]"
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
                    <label className="text-xs font-medium text-[var(--ink-muted)]">Plot Area</label>
                    <select
                      value={selectedAreaIndex === -1 ? '0' : String(selectedAreaIndex)}
                      onChange={(e) => {
                        const preset = AREA_PRESETS[Number(e.target.value)] ?? AREA_PRESETS[0];
                        setFilters((f) => ({ ...f, minAreaSqFt: preset.min, maxAreaSqFt: preset.max }));
                      }}
                      className="mt-1 h-9 w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg)] px-3 text-xs font-medium text-[var(--ink)]"
                    >
                      {AREA_PRESETS.map((p, idx) => (
                        <option key={p.label} value={idx}>
                          {p.label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="text-xs font-medium text-[var(--ink-muted)]">Posted Within</label>
                    <select
                      value={filters.maxAgeDays === null ? '' : String(filters.maxAgeDays)}
                      onChange={(e) =>
                        setFilters((f) => ({
                          ...f,
                          maxAgeDays: e.target.value ? Number(e.target.value) : null,
                        }))
                      }
                      className="mt-1 h-9 w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg)] px-3 text-xs font-medium text-[var(--ink)]"
                    >
                      {POSTED_OPTIONS.map((opt) => (
                        <option key={opt.label} value={opt.value ?? ''}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Column 2: Plot Specs */}
                <div className="space-y-3">
                  <h2 className="text-[11.5px] font-bold uppercase tracking-[0.06em] text-[var(--ink-subtle)]">
                    Plot Specs
                  </h2>
                  <div>
                    <label className="text-xs font-medium text-[var(--ink-muted)]">Posted By</label>
                    <select
                      value={filters.sellerRole}
                      onChange={(e) =>
                        setFilters((f) => ({ ...f, sellerRole: e.target.value as 'All' | SellerRole }))
                      }
                      className="mt-1 h-9 w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg)] px-3 text-xs font-medium text-[var(--ink)]"
                    >
                      <option value="All">Everyone</option>
                      <option value="Direct Owner">Direct Owner only</option>
                      <option value="Developer / Layout">Developer / Layout</option>
                      <option value="Broker / Agent">Broker / Agent</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-xs font-medium text-[var(--ink-muted)]">Facing</label>
                    <select
                      value={filters.facing}
                      onChange={(e) =>
                        setFilters((f) => ({ ...f, facing: e.target.value as 'All' | FacingDirection }))
                      }
                      className="mt-1 h-9 w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg)] px-3 text-xs font-medium text-[var(--ink)]"
                    >
                      {FACING_OPTIONS.map((opt) => (
                        <option key={opt} value={opt}>
                          {opt === 'All' ? 'Any direction' : opt}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="text-xs font-medium text-[var(--ink-muted)]">Min. Road Width</label>
                    <select
                      value={filters.minRoadFt === null ? '' : String(filters.minRoadFt)}
                      onChange={(e) =>
                        setFilters((f) => ({
                          ...f,
                          minRoadFt: e.target.value ? Number(e.target.value) : null,
                        }))
                      }
                      className="mt-1 h-9 w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg)] px-3 text-xs font-medium text-[var(--ink)]"
                    >
                      <option value="">Any width</option>
                      <option value="20">20 ft &amp; wider</option>
                      <option value="30">30 ft &amp; wider</option>
                      <option value="40">40 ft &amp; wider</option>
                      <option value="60">60 ft &amp; wider</option>
                    </select>
                  </div>
                </div>

                {/* Column 3: Checks & Amenities */}
                <div className="space-y-3">
                  <h2 className="text-[11.5px] font-bold uppercase tracking-[0.06em] text-[var(--ink-subtle)]">
                    Amenities &amp; Checks
                  </h2>
                  <div className="grid grid-cols-1 gap-2.5 pt-1 text-[13px] font-medium text-[var(--ink)]">
                    {[
                      { label: 'Corner plot', val: filters.cornerOnly, set: (v: boolean) => setFilters((f) => ({ ...f, cornerOnly: v })) },
                      { label: 'Boundary wall', val: filters.boundaryOnly, set: (v: boolean) => setFilters((f) => ({ ...f, boundaryOnly: v })) },
                      { label: 'Gated layout', val: filters.gatedOnly, set: (v: boolean) => setFilters((f) => ({ ...f, gatedOnly: v })) },
                      { label: 'Water & power ready', val: filters.utilitiesReady, set: (v: boolean) => setFilters((f) => ({ ...f, utilitiesReady: v })) },
                      { label: 'Negotiable price', val: filters.negotiableOnly, set: (v: boolean) => setFilters((f) => ({ ...f, negotiableOnly: v })) },
                      { label: 'Title deed declared', val: filters.clearTitleDeclared, set: (v: boolean) => setFilters((f) => ({ ...f, clearTitleDeclared: v })) },
                    ].map((cb) => (
                      <label key={cb.label} className="inline-flex cursor-pointer items-center gap-2.5">
                        <input
                          type="checkbox"
                          checked={cb.val}
                          onChange={(e) => cb.set(e.target.checked)}
                          className="h-4 w-4 rounded accent-[var(--primary)]"
                        />
                        <span>{cb.label}</span>
                      </label>
                    ))}
                  </div>
                </div>
              </div>

              <div className="mt-5 flex items-center justify-between border-t border-[var(--border)] pt-4">
                <button
                  type="button"
                  onClick={resetFilters}
                  className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-semibold text-[var(--ink-muted)] hover:text-[var(--primary)]"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>Reset all</span>
                </button>
                <button
                  type="button"
                  onClick={() => setShowMoreFilters(false)}
                  className="h-9 cursor-pointer rounded-full bg-[var(--ink)] px-5 text-xs font-semibold text-[var(--bg)] hover:opacity-85"
                >
                  Show {visibleListings.length} listings
                </button>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Main Listings Grid */}
      <section className="mx-auto max-w-7xl px-4 py-7 sm:px-6 sm:py-9 lg:px-8">
        {activeChips.length > 0 && (
          <div className="mb-5 flex flex-wrap items-center gap-2">
            {activeChips.map((chip) => (
              <button
                key={chip.key}
                type="button"
                onClick={chip.clear}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[var(--border-strong)] bg-[var(--surface)] px-3 py-1 text-xs font-medium text-[var(--ink)] transition-colors hover:border-[var(--primary)] hover:text-[var(--primary)]"
              >
                <span>{chip.label}</span>
                <X className="h-3 w-3 opacity-70" />
              </button>
            ))}
            <button
              type="button"
              onClick={resetFilters}
              className="ml-1 cursor-pointer text-xs font-semibold text-[var(--primary)] hover:underline"
            >
              Clear all
            </button>
          </div>
        )}

        {visibleListings.length === 0 ? (
          <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] px-6 py-16 text-center">
            <h2 className="text-lg font-semibold text-[var(--ink)]">No matching listings</h2>
            <p className="mt-1.5 text-sm text-[var(--ink-subtle)]">
              Try another state, widen your budget, or clear filters.
            </p>
            <button
              type="button"
              onClick={resetFilters}
              className="mt-5 h-9 cursor-pointer rounded-full bg-[var(--primary)] px-5 text-xs font-semibold text-[var(--primary-ink)]"
            >
              Show all listings
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {visibleListings.map((plot) => (
              <PlotCard key={plot.id} plot={plot} />
            ))}
          </div>
        )}
      </section>
    </main>
  );
};
