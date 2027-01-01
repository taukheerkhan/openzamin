import React, { useMemo, useState } from 'react';
import {
  ArrowLeftRight,
  ArrowRight,
  Bell,
  Building2,
  Calculator,
  CornerUpRight,
  Factory,
  Home,
  Landmark,
  LayoutGrid,
  Map as MapIcon,
  RotateCcw,
  Search,
  ShieldCheck,
  SlidersHorizontal,
  Sprout,
  Store,
  Trees,
  User,
  UserCheck,
  X,
} from 'lucide-react';
import { INDIA_STATES } from '../data/india';
import { useOpenZamin } from '../context/OpenZaminContext';
import { IndiaPlotMap } from '../components/IndiaPlotMap';
import { PlotCard } from '../components/PlotCard';
import type { AreaUnit, FacingDirection, PlotCategory, SellerRole, SortOption } from '../types';
import { ALL_UNITS, UNIT_LABELS, getFreshness, ratePerSqFt } from '../utils/land';

const CATEGORY_TILES: Array<{
  id: 'All' | PlotCategory;
  title: string;
  subtitle: string;
  icon: typeof Home;
  iconBg: string;
  iconColor: string;
}> = [
  { id: 'All', title: 'All Plots', subtitle: 'Browse all', icon: LayoutGrid, iconBg: 'bg-sky-100 dark:bg-sky-950/70', iconColor: 'text-[#0070b8] dark:text-sky-300' },
  { id: 'Residential', title: 'Residential', subtitle: 'Home sites', icon: Home, iconBg: 'bg-emerald-100 dark:bg-emerald-950/70', iconColor: 'text-[#0f7b4f] dark:text-emerald-300' },
  { id: 'Farmland', title: 'Farmland', subtitle: 'Agri & orchard', icon: Sprout, iconBg: 'bg-lime-100 dark:bg-lime-950/70', iconColor: 'text-lime-700 dark:text-lime-300' },
  { id: 'Farmhouse', title: 'Farmhouse', subtitle: 'Weekend NA', icon: Trees, iconBg: 'bg-teal-100 dark:bg-teal-950/70', iconColor: 'text-teal-700 dark:text-teal-300' },
  { id: 'Commercial', title: 'Commercial', subtitle: 'Retail & shops', icon: Store, iconBg: 'bg-indigo-100 dark:bg-indigo-950/70', iconColor: 'text-indigo-700 dark:text-indigo-300' },
  { id: 'Industrial', title: 'Industrial', subtitle: 'Yards & depots', icon: Factory, iconBg: 'bg-amber-100 dark:bg-amber-950/70', iconColor: 'text-amber-700 dark:text-amber-300' },
];

const BUDGET_PRESETS = [
  { label: 'Any Budget', value: null },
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
    currentUser,
    loginDemoBuyer,
    loginDemoSeller,
    addSavedSearch,
    navigate,
  } = useOpenZamin();

  const [showMoreFilters, setShowMoreFilters] = useState(false);
  const [highlightedId, setHighlightedId] = useState<string | null>(null);

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = { All: 0 };
    for (const p of listings) {
      if (p.status === 'Hidden') continue;
      counts.All = (counts.All || 0) + 1;
      counts[p.category] = (counts[p.category] || 0) + 1;
    }
    return counts;
  }, [listings]);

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

  const scrollToListings = () => {
    document.getElementById('listings-section')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const quickServices = [
    {
      label: 'Direct Owners',
      active: filters.sellerRole === 'Direct Owner',
      icon: UserCheck,
      onClick: () => {
        setFilters((f) => ({
          ...f,
          sellerRole: f.sellerRole === 'Direct Owner' ? 'All' : 'Direct Owner',
        }));
        scrollToListings();
      },
    },
    {
      label: 'Corner Plots',
      active: filters.cornerOnly,
      icon: CornerUpRight,
      onClick: () => {
        setFilters((f) => ({ ...f, cornerOnly: !f.cornerOnly }));
        scrollToListings();
      },
    },
    {
      label: 'Price Map',
      active: viewMode === 'map',
      icon: MapIcon,
      onClick: () => {
        setViewMode('map');
        scrollToListings();
      },
    },
    {
      label: 'Area Converter',
      active: false,
      icon: ArrowLeftRight,
      onClick: () => navigate('tools'),
    },
    {
      label: 'Duty & EMI',
      active: false,
      icon: Calculator,
      onClick: () => navigate('tools'),
    },
    {
      label: 'Govt Portals',
      active: false,
      icon: Landmark,
      onClick: () => navigate('tools'),
    },
  ];

  return (
    <main className="w-full pb-12">
      {/* PAYTM-STYLE HERO BAND: Search on left + Separate Buyer & Seller Login cards on right */}
      <section className="paytm-hero-band w-full text-white">
        <div className="mx-auto max-w-7xl px-4 py-7 sm:px-6 sm:py-9 lg:px-8">
          <div className="grid grid-cols-1 items-center gap-6 lg:grid-cols-[1.25fr_1fr]">
            {/* Left: Headline + Unified Search */}
            <div>
              <h1 className="text-[28px] font-extrabold leading-tight tracking-[-0.02em] sm:text-[38px]">
                Buy &amp; Sell Plots Directly Across India
              </h1>
              <p className="mt-2 max-w-xl text-[14px] text-sky-100 sm:text-[15.5px]">
                Plots and open land only — zero brokerage, masked phone privacy, and direct owner contact.
              </p>

              <div className="mt-5 grid grid-cols-1 gap-2 rounded-2xl bg-white p-2 text-[var(--ink)] shadow-lg sm:grid-cols-[1.45fr_1fr_auto]">
                <div className="flex items-center gap-2 px-3 py-1.5">
                  <Search className="h-4.5 w-4.5 shrink-0 text-[#64748b]" />
                  <input
                    id="search-query"
                    type="text"
                    value={filters.query}
                    onChange={(e) => setFilters((f) => ({ ...f, query: e.target.value }))}
                    placeholder="City, locality, PIN, or survey no."
                    className="w-full bg-transparent text-[13.5px] font-medium text-[#0f1b2d] placeholder:text-[#64748b] focus:outline-none"
                  />
                  {filters.query && (
                    <button
                      type="button"
                      onClick={() => setFilters((f) => ({ ...f, query: '' }))}
                      aria-label="Clear search"
                      className="cursor-pointer rounded-full p-1 text-[#64748b] hover:bg-slate-100"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>

                <div className="flex items-center border-t border-slate-200 px-2 sm:border-t-0 sm:border-l">
                  <select
                    id="search-state"
                    aria-label="Filter by state"
                    value={filters.state}
                    onChange={(e) =>
                      setFilters((f) => ({ ...f, state: e.target.value, city: 'All' }))
                    }
                    className="h-10 w-full cursor-pointer bg-transparent px-1 text-[13px] font-semibold text-[#0f1b2d] focus:outline-none"
                  >
                    <option value="All">All India (12 states)</option>
                    {INDIA_STATES.map((s) => (
                      <option key={s.code} value={s.name}>
                        {s.name}
                      </option>
                    ))}
                  </select>
                </div>

                <button
                  type="button"
                  onClick={scrollToListings}
                  className="inline-flex h-10 cursor-pointer items-center justify-center rounded-xl bg-[#00a8e8] px-5 text-[13.5px] font-bold text-white transition-colors hover:bg-[#0092cc]"
                >
                  Search ({visibleListings.length})
                </button>
              </div>
            </div>

            {/* Right: TWO SEPARATE LOGIN CARDS (Buyer Login & Seller Login) */}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {/* Buyer Login Card */}
              <div className="flex flex-col rounded-2xl bg-white p-4 text-[#0f1b2d] shadow-md sm:p-5">
                <div className="flex items-center gap-3">
                  <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-sky-100 text-[#0070b8]">
                    <User className="h-5 w-5" />
                  </span>
                  <div>
                    <h2 className="text-[15px] font-extrabold leading-tight text-[#002970]">
                      For Buyers
                    </h2>
                    <p className="text-[11.5px] font-medium text-[#64748b]">
                      Shortlist &amp; offers
                    </p>
                  </div>
                </div>
                <p className="mt-2.5 text-[12px] leading-relaxed text-[#42546b]">
                  Save plots, track your 8-point checklist, alerts &amp; seller replies.
                </p>
                <div className="mt-auto flex flex-col gap-1.5 pt-3.5">
                  <button
                    id="home-buyer-login-btn"
                    type="button"
                    onClick={() => navigate(currentUser?.role === 'buyer' || currentUser?.role === 'both' ? 'buyer' : 'buyer-login')}
                    className="inline-flex h-9 w-full cursor-pointer items-center justify-center gap-1 rounded-xl bg-[#00a8e8] text-[12.5px] font-bold text-white transition-colors hover:bg-[#0092cc]"
                  >
                    <span>{currentUser?.role === 'buyer' ? 'Open Buyer Hub' : 'Buyer Login'}</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      loginDemoBuyer();
                      navigate('buyer');
                    }}
                    className="cursor-pointer py-0.5 text-[11px] font-semibold text-[#0070b8] hover:underline"
                  >
                    Try Demo Buyer →
                  </button>
                </div>
              </div>

              {/* Seller Login Card */}
              <div className="flex flex-col rounded-2xl bg-white p-4 text-[#0f1b2d] shadow-md sm:p-5">
                <div className="flex items-center gap-3">
                  <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-indigo-100 text-[#002970]">
                    <Building2 className="h-5 w-5" />
                  </span>
                  <div>
                    <h2 className="text-[15px] font-extrabold leading-tight text-[#002970]">
                      For Sellers
                    </h2>
                    <p className="text-[11.5px] font-medium text-[#64748b]">
                      Post free &amp; leads
                    </p>
                  </div>
                </div>
                <p className="mt-2.5 text-[12px] leading-relaxed text-[#42546b]">
                  List plots free and view buyer offers &amp; phone-number requests.
                </p>
                <div className="mt-auto flex flex-col gap-1.5 pt-3.5">
                  <button
                    id="home-seller-login-btn"
                    type="button"
                    onClick={() => navigate(currentUser?.role === 'seller' || currentUser?.role === 'both' ? 'seller' : 'seller-login')}
                    className="inline-flex h-9 w-full cursor-pointer items-center justify-center gap-1 rounded-xl bg-[#002970] text-[12.5px] font-bold text-white transition-colors hover:bg-[#001f57]"
                  >
                    <span>{currentUser?.role === 'seller' || currentUser?.role === 'both' ? 'Open Seller Hub' : 'Seller Login'}</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      loginDemoSeller();
                      navigate('seller');
                    }}
                    className="cursor-pointer py-0.5 text-[11px] font-semibold text-[#002970] hover:underline"
                  >
                    Try Demo Seller →
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl space-y-4 px-4 pt-5 sm:px-6 lg:px-8">
        {/* PAYTM-STYLE MODULE 1: Plot Categories Icon Grid */}
        <section className="paytm-card rounded-2xl p-4 sm:p-6">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-[16px] font-extrabold text-[var(--ink)] sm:text-[18px]">
              Choose Plot Category
            </h2>
            {filters.category !== 'All' && (
              <button
                type="button"
                onClick={() => setFilters((f) => ({ ...f, category: 'All' }))}
                className="cursor-pointer text-xs font-bold text-[var(--primary)] hover:underline"
              >
                Show all
              </button>
            )}
          </div>

          <div className="mt-4 grid grid-cols-3 gap-2.5 sm:grid-cols-6 sm:gap-3">
            {CATEGORY_TILES.map((cat) => {
              const active = filters.category === cat.id;
              const Icon = cat.icon;
              const count = categoryCounts[cat.id] ?? 0;
              return (
                <button
                  key={cat.id}
                  id={`cat-tile-${cat.id.toLowerCase()}`}
                  type="button"
                  onClick={() => {
                    setFilters((f) => ({ ...f, category: cat.id }));
                    scrollToListings();
                  }}
                  className={`flex cursor-pointer flex-col items-center rounded-2xl border px-2 py-3.5 text-center transition-all ${
                    active
                      ? 'border-[var(--sky)] bg-[var(--sky-soft)]'
                      : 'border-transparent hover:border-[var(--border)] hover:bg-[var(--surface-alt)]'
                  }`}
                >
                  <span
                    className={`relative flex h-12 w-12 items-center justify-center rounded-2xl sm:h-14 sm:w-14 ${cat.iconBg} ${cat.iconColor}`}
                  >
                    <Icon className="h-6 w-6" />
                    <span className="tabular absolute -top-1.5 -right-1.5 rounded-full bg-[var(--navy)] px-1.5 py-0.5 text-[10px] font-bold leading-none text-white">
                      {count}
                    </span>
                  </span>
                  <span className="mt-2.5 text-[12.5px] font-bold leading-tight text-[var(--ink)] sm:text-[13px]">
                    {cat.title}
                  </span>
                  <span className="mt-0.5 hidden text-[11px] text-[var(--ink-subtle)] sm:block">
                    {cat.subtitle}
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        {/* PAYTM-STYLE MODULE 2: Quick Tools & Smart Filters Strip */}
        <section className="paytm-card rounded-2xl p-4 sm:px-6 sm:py-5">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-[14px] font-extrabold text-[var(--ink)] sm:text-[15px]">
              Quick Filters &amp; Plot Tools
            </h2>
            <span className="text-[11px] font-semibold text-[var(--ink-subtle)]">
              Free · Zero commission
            </span>
          </div>

          <div className="mt-3.5 grid grid-cols-3 gap-2.5 sm:grid-cols-6 sm:gap-3">
            {quickServices.map((svc) => {
              const Icon = svc.icon;
              return (
                <button
                  key={svc.label}
                  type="button"
                  onClick={svc.onClick}
                  className={`flex cursor-pointer flex-col items-center rounded-xl border px-2 py-2.5 text-center transition-colors ${
                    svc.active
                      ? 'border-[var(--sky)] bg-[var(--sky-soft)] text-[var(--primary)]'
                      : 'border-transparent text-[var(--ink-muted)] hover:bg-[var(--surface-alt)] hover:text-[var(--ink)]'
                  }`}
                >
                  <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[var(--surface-alt)] text-[var(--navy)] dark:text-sky-300">
                    <Icon className="h-4.5 w-4.5" />
                  </span>
                  <span className="mt-1.5 text-[11.5px] font-semibold leading-tight">
                    {svc.label}
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        {/* LISTINGS SECTION */}
        <section id="listings-section" className="pt-3">
          {/* Toolbar + Budget Quick Pills */}
          <div className="flex flex-col gap-3 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4">
            <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-[18px] font-extrabold text-[var(--ink)]">
                  {filters.category === 'All' ? 'Available Plots' : `${filters.category} Plots`}
                </h2>
                <span className="tabular rounded-full bg-[var(--primary-soft)] px-2.5 py-0.5 text-xs font-bold text-[var(--primary)]">
                  {visibleListings.length}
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
                      className="inline-flex cursor-pointer items-center gap-1 rounded-full bg-[var(--sky-soft)] px-2.5 py-1 text-[11px] font-bold text-[var(--primary)]"
                    >
                      <Bell className="h-3 w-3" /> Save alert
                    </button>
                    <button
                      type="button"
                      onClick={resetFilters}
                      className="cursor-pointer text-xs font-bold text-[var(--danger-ink)] hover:underline"
                    >
                      Clear
                    </button>
                  </>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <select
                  aria-label="Unit selector"
                  value={displayUnit}
                  onChange={(e) => setDisplayUnit(e.target.value as AreaUnit)}
                  className="h-9 cursor-pointer rounded-xl border border-[var(--border-strong)] bg-[var(--surface)] px-2.5 text-xs font-semibold text-[var(--ink)] xl:hidden"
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
                  className={`inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-xl border px-3 text-xs font-bold transition-colors ${
                    showMoreFilters || activeFilterCount > 0
                      ? 'border-[var(--sky)] bg-[var(--sky-soft)] text-[var(--primary)]'
                      : 'border-[var(--border-strong)] bg-[var(--surface)] text-[var(--ink)]'
                  }`}
                >
                  <SlidersHorizontal className="h-3.5 w-3.5" />
                  <span>More Filters{activeFilterCount ? ` (${activeFilterCount})` : ''}</span>
                </button>

                <select
                  id="sort-select"
                  aria-label="Sort plots"
                  value={filters.sort}
                  onChange={(e) => setFilters((f) => ({ ...f, sort: e.target.value as SortOption }))}
                  className="h-9 cursor-pointer rounded-xl border border-[var(--border-strong)] bg-[var(--surface)] px-2.5 text-xs font-semibold text-[var(--ink)]"
                >
                  <option value="fresh">Sort: Freshest</option>
                  <option value="price_asc">Price: Low–High</option>
                  <option value="price_desc">Price: High–Low</option>
                  <option value="rate_asc">Lowest rate / unit</option>
                  <option value="rate_desc">Highest rate / unit</option>
                  <option value="area_desc">Largest area</option>
                </select>

                <div className="inline-flex h-9 rounded-xl border border-[var(--border-strong)] bg-[var(--surface-alt)] p-0.5">
                  <button
                    id="view-grid-btn"
                    type="button"
                    onClick={() => setViewMode('grid')}
                    className={`inline-flex cursor-pointer items-center gap-1 rounded-lg px-2.5 text-xs font-bold ${
                      viewMode === 'grid'
                        ? 'bg-[var(--navy)] text-white'
                        : 'text-[var(--ink-muted)]'
                    }`}
                  >
                    <LayoutGrid className="h-3.5 w-3.5" />
                    <span>Grid</span>
                  </button>
                  <button
                    id="view-map-btn"
                    type="button"
                    onClick={() => setViewMode('map')}
                    className={`inline-flex cursor-pointer items-center gap-1 rounded-lg px-2.5 text-xs font-bold ${
                      viewMode === 'map'
                        ? 'bg-[var(--navy)] text-white'
                        : 'text-[var(--ink-muted)]'
                    }`}
                  >
                    <MapIcon className="h-3.5 w-3.5" />
                    <span>Map</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Budget quick pills */}
            <div className="no-scrollbar flex items-center gap-2 overflow-x-auto border-t border-[var(--border)] pt-3">
              {BUDGET_PRESETS.map((b) => {
                const active = filters.maxPriceInr === b.value;
                return (
                  <button
                    key={b.label}
                    type="button"
                    onClick={() => setFilters((f) => ({ ...f, maxPriceInr: b.value }))}
                    className={`shrink-0 cursor-pointer rounded-full border px-3 py-1 text-xs font-semibold transition-colors ${
                      active
                        ? 'border-[var(--navy)] bg-[var(--navy)] text-white'
                        : 'border-[var(--border)] bg-[var(--surface-alt)] text-[var(--ink-muted)] hover:border-[var(--border-strong)] hover:text-[var(--ink)]'
                    }`}
                  >
                    {b.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Expandable Advanced Filters */}
          {showMoreFilters && (
            <div className="animate-page-in mt-3 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 sm:p-5">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                <div>
                  <label className="text-[11px] font-bold uppercase text-[var(--ink-subtle)]">City</label>
                  <select
                    value={filters.city}
                    onChange={(e) => setFilters((f) => ({ ...f, city: e.target.value }))}
                    className="mt-1 h-9 w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg)] px-3 text-xs font-semibold text-[var(--ink)]"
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
                  <label className="text-[11px] font-bold uppercase text-[var(--ink-subtle)]">Listed By</label>
                  <select
                    value={filters.sellerRole}
                    onChange={(e) =>
                      setFilters((f) => ({ ...f, sellerRole: e.target.value as 'All' | SellerRole }))
                    }
                    className="mt-1 h-9 w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg)] px-3 text-xs font-semibold text-[var(--ink)]"
                  >
                    <option value="All">Anyone</option>
                    <option value="Direct Owner">Direct Owner only</option>
                    <option value="Layout Seller">Layout Seller</option>
                    <option value="Authorized Rep">Authorized Rep</option>
                    <option value="Agent / Broker">Agent / Broker</option>
                  </select>
                </div>

                <div>
                  <label className="text-[11px] font-bold uppercase text-[var(--ink-subtle)]">Facing</label>
                  <select
                    value={filters.facing}
                    onChange={(e) =>
                      setFilters((f) => ({ ...f, facing: e.target.value as 'All' | FacingDirection }))
                    }
                    className="mt-1 h-9 w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg)] px-3 text-xs font-semibold text-[var(--ink)]"
                  >
                    {FACING_OPTIONS.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt === 'All' ? 'Any direction' : opt}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-[11px] font-bold uppercase text-[var(--ink-subtle)]">Min. Road Width</label>
                  <select
                    value={filters.minRoadFt === null ? '' : String(filters.minRoadFt)}
                    onChange={(e) =>
                      setFilters((f) => ({
                        ...f,
                        minRoadFt: e.target.value ? Number(e.target.value) : null,
                      }))
                    }
                    className="mt-1 h-9 w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg)] px-3 text-xs font-semibold text-[var(--ink)]"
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
                <div className="flex flex-wrap items-center gap-4 text-xs font-semibold text-[var(--ink)]">
                  <label className="inline-flex cursor-pointer items-center gap-1.5">
                    <input
                      type="checkbox"
                      checked={filters.cornerOnly}
                      onChange={(e) => setFilters((f) => ({ ...f, cornerOnly: e.target.checked }))}
                      className="h-4 w-4 accent-[var(--navy)]"
                    />
                    <span>Corner plots only</span>
                  </label>
                  <label className="inline-flex cursor-pointer items-center gap-1.5">
                    <input
                      type="checkbox"
                      checked={filters.boundaryOnly}
                      onChange={(e) => setFilters((f) => ({ ...f, boundaryOnly: e.target.checked }))}
                      className="h-4 w-4 accent-[var(--navy)]"
                    />
                    <span>Boundary wall</span>
                  </label>
                  <label className="inline-flex cursor-pointer items-center gap-1.5">
                    <input
                      type="checkbox"
                      checked={filters.excludeStale}
                      onChange={(e) => setFilters((f) => ({ ...f, excludeStale: e.target.checked }))}
                      className="h-4 w-4 accent-[var(--navy)]"
                    />
                    <span>Hide unconfirmed (&gt;30d)</span>
                  </label>
                </div>

                <button
                  type="button"
                  onClick={resetFilters}
                  className="inline-flex cursor-pointer items-center gap-1 text-xs font-bold text-[var(--primary)] hover:underline"
                >
                  <RotateCcw className="h-3.5 w-3.5" /> Reset all
                </button>
              </div>
            </div>
          )}

          {/* Listings Grid or Map */}
          {visibleListings.length === 0 ? (
            <div className="paytm-card mt-4 rounded-2xl px-6 py-14 text-center">
              <h3 className="text-base font-bold text-[var(--ink)]">No plots match these filters</h3>
              <p className="mt-1 text-xs text-[var(--ink-subtle)]">
                Switch category, widen your budget, or clear filters to browse all listings.
              </p>
              <button
                type="button"
                onClick={resetFilters}
                className="mt-4 cursor-pointer rounded-xl bg-[var(--navy)] px-5 py-2 text-xs font-bold text-white"
              >
                Show all plots
              </button>
            </div>
          ) : viewMode === 'map' ? (
            <div className="mt-4 grid grid-cols-1 gap-5 lg:grid-cols-[1.05fr_1fr]">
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
            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {visibleListings.map((plot) => (
                <PlotCard key={plot.id} plot={plot} allPlots={listings} />
              ))}
            </div>
          )}
        </section>

        {/* Quiet Paytm-style safety banner at bottom */}
        <section className="flex flex-col items-start justify-between gap-4 rounded-2xl border border-[var(--border)] bg-[var(--band)] p-5 sm:flex-row sm:items-center sm:px-6">
          <div className="flex items-start gap-3">
            <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--navy)] text-white">
              <ShieldCheck className="h-5 w-5" />
            </span>
            <div>
              <h3 className="text-[14.5px] font-extrabold text-[var(--ink)]">
                Direct, neutral &amp; built for Indian land safety
              </h3>
              <p className="mt-0.5 text-[12.5px] text-[var(--ink-muted)]">
                No brokerage, no escrow, no public phone numbers. Always verify originals on official
                state portals with your own lawyer.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => navigate('legal')}
            className="inline-flex h-9 shrink-0 cursor-pointer items-center gap-1 rounded-xl border border-[var(--border-strong)] bg-[var(--surface)] px-4 text-xs font-bold text-[var(--navy)] hover:bg-[var(--surface-alt)] dark:text-sky-300"
          >
            <span>Safety Guide</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </section>
      </div>
    </main>
  );
};
