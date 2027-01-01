import React, { useState } from 'react';
import {
  ArrowRight,
  Bell,
  Bookmark,
  Building2,
  Check,
  ChevronDown,
  CornerUpRight,
  Factory,
  Fence,
  Home,
  IndianRupee,
  LayoutGrid,
  MapPin,
  Plus,
  Route,
  Search,
  ShieldCheck,
  Sprout,
  Store,
  Trees,
  UserCheck,
  Wallet,
  X,
} from 'lucide-react';
import { ONLY_STATES, ONLY_UTS, POPULAR_CITIES } from '../data/india';
import { useOpenZamin } from '../context/OpenZaminContext';
import type { FilterState, PlotCategory } from '../types';

interface SubcategoryTile {
  id: string;
  label: string;
  hint: string;
  icon: typeof Home;
  onClick: () => void;
}

interface CategoryGroup {
  id: string;
  title: string;
  subtitle: string;
  tiles: SubcategoryTile[];
}

export const HomePage: React.FC = () => {
  const { currentUser, setFilters, navigate } = useOpenZamin();
  const [query, setQuery] = useState('');
  const [stateName, setStateName] = useState('All');

  const openPlots = (patch: Partial<FilterState>) => {
    setFilters((prev) => ({
      ...prev,
      query: '',
      state: 'All',
      city: 'All',
      category: 'All',
      sellerRole: 'All',
      maxPriceInr: null,
      minAreaSqFt: null,
      maxAreaSqFt: null,
      maxAgeDays: null,
      facing: 'All',
      minRoadFt: null,
      cornerOnly: false,
      boundaryOnly: false,
      gatedOnly: false,
      utilitiesReady: false,
      negotiableOnly: false,
      clearTitleDeclared: false,
      excludeStale: false,
      sort: 'fresh',
      ...patch,
    }));
    navigate('plots');
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    openPlots({ query: query.trim(), state: stateName });
  };

  const openCategory = (cat: 'All' | PlotCategory) => openPlots({ category: cat });

  const groups: CategoryGroup[] = [
    {
      id: 'land-types',
      title: 'Land Types',
      subtitle: 'Pick a plot type to open matching listings',
      tiles: [
        { id: 'home-cat-residential', label: 'Residential', hint: 'Home sites', icon: Home, onClick: () => openCategory('Residential') },
        { id: 'home-cat-farmland', label: 'Farmland', hint: 'Agri land', icon: Sprout, onClick: () => openCategory('Farmland') },
        { id: 'home-cat-farmhouse', label: 'Farmhouse', hint: 'Weekend NA', icon: Trees, onClick: () => openCategory('Farmhouse') },
        { id: 'home-cat-commercial', label: 'Commercial', hint: 'Retail & shops', icon: Store, onClick: () => openCategory('Commercial') },
        { id: 'home-cat-industrial', label: 'Industrial', hint: 'Yard & depot', icon: Factory, onClick: () => openCategory('Industrial') },
        { id: 'home-cat-all', label: 'All Plots', hint: 'Browse all', icon: LayoutGrid, onClick: () => openCategory('All') },
      ],
    },
    {
      id: 'quick-filters',
      title: 'Quick Filters',
      subtitle: 'Jump straight to plots that fit your need',
      tiles: [
        { id: 'qf-owners', label: 'Direct Owners', hint: 'Zero broker', icon: UserCheck, onClick: () => openPlots({ sellerRole: 'Direct Owner' }) },
        { id: 'qf-corner', label: 'Corner Plots', hint: '2+ open sides', icon: CornerUpRight, onClick: () => openPlots({ cornerOnly: true }) },
        { id: 'qf-walled', label: 'Walled Plots', hint: 'Fenced land', icon: Fence, onClick: () => openPlots({ boundaryOnly: true }) },
        { id: 'qf-road', label: 'Wide Road', hint: '30 ft+ access', icon: Route, onClick: () => openPlots({ minRoadFt: 30 }) },
        { id: 'qf-under50', label: 'Under ₹50 L', hint: 'Budget picks', icon: Wallet, onClick: () => openPlots({ maxPriceInr: 5_000_000 }) },
        { id: 'qf-under1cr', label: 'Under ₹1 Cr', hint: 'Mid range', icon: IndianRupee, onClick: () => openPlots({ maxPriceInr: 10_000_000 }) },
      ],
    },
    {
      id: 'manage',
      title: 'Post & Manage',
      subtitle: 'Publish free, track shortlists & stay safe',
      tiles: [
        { id: 'pm-post', label: 'Post a Plot', hint: 'List free', icon: Plus, onClick: () => navigate('post') },
        { id: 'pm-saved', label: 'Saved Plots', hint: 'Shortlist', icon: Bookmark, onClick: () => navigate('buyer') },
        { id: 'pm-seller', label: 'My Listings', hint: 'Enquiries', icon: Building2, onClick: () => navigate('seller') },
        { id: 'pm-alerts', label: 'Search Alerts', hint: 'Track criteria', icon: Bell, onClick: () => navigate('buyer') },
        { id: 'pm-safety', label: 'Safety Guide', hint: 'Pre-token', icon: ShieldCheck, onClick: () => navigate('legal') },
      ],
    },
  ];

  return (
    <main className="w-full bg-[var(--band)] pb-16">
      {/* HERO BAND: Generous calm headline + elevated pill search + popular cities */}
      <section className="w-full border-b border-[var(--border)] bg-[var(--bg)] pb-10 pt-9 sm:pb-14 sm:pt-14">
        <div className="mx-auto max-w-4xl px-4 text-center sm:px-6 lg:px-8">
          <h1 className="font-display text-[32px] font-bold leading-[1.1] tracking-[-0.03em] text-[var(--ink)] sm:text-[48px]">
            Direct plots &amp; land across India.
          </h1>
          <p className="mx-auto mt-3 max-w-xl text-[15px] leading-relaxed text-[var(--ink-subtle)] sm:text-[17px]">
            Every state and union territory. Clear land specs, zero broker spam, and private owner contact.
          </p>

          {/* Elevated pill search bar covering all 28 States + 8 UTs */}
          <form
            onSubmit={handleSearch}
            className="mx-auto mt-8 max-w-2xl rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-2 shadow-[0_10px_34px_-14px_rgba(20,25,22,0.14)] transition-shadow focus-within:border-[var(--border-strong)] focus-within:shadow-[0_12px_38px_-14px_rgba(20,83,45,0.22)] sm:flex sm:items-center sm:gap-1 sm:rounded-full sm:p-1.5"
          >
            <div className="flex flex-1 items-center gap-2.5 px-3 py-2 sm:py-0 sm:pl-4">
              <Search className="h-[18px] w-[18px] shrink-0 text-[var(--primary)]" />
              <input
                id="home-search-input"
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="City, locality, or PIN..."
                className="w-full bg-transparent text-[14.5px] text-[var(--ink)] placeholder:text-[var(--ink-subtle)] focus:outline-none"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  aria-label="Clear search"
                  className="cursor-pointer rounded-full p-1 text-[var(--ink-subtle)] hover:bg-[var(--surface-alt)]"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            <div className="mt-1.5 flex items-center gap-2 border-t border-[var(--border)] pt-2 sm:mt-0 sm:border-t-0 sm:border-l sm:pt-0 sm:pl-2">
              <div className="relative flex flex-1 items-center sm:w-[178px] sm:flex-none">
                <MapPin className="pointer-events-none absolute left-2.5 h-4 w-4 text-[var(--ink-subtle)]" />
                <select
                  aria-label="Choose state or union territory"
                  value={stateName}
                  onChange={(e) => setStateName(e.target.value)}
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

              <button
                id="home-search-btn"
                type="submit"
                className="inline-flex h-10 shrink-0 cursor-pointer items-center justify-center rounded-xl bg-[var(--primary)] px-6 text-[13.5px] font-semibold text-[var(--primary-ink)] transition-colors hover:bg-[var(--primary-hover)] sm:h-11 sm:rounded-full sm:px-7"
              >
                Search
              </button>
            </div>
          </form>

          {/* Popular city quick chips */}
          <div className="no-scrollbar mx-auto mt-6 flex max-w-3xl items-center justify-start gap-2 overflow-x-auto pb-1 sm:justify-center sm:flex-wrap">
            {POPULAR_CITIES.map((item) => (
              <button
                key={item.city}
                type="button"
                onClick={() => openPlots({ state: item.state, city: item.city })}
                className="shrink-0 cursor-pointer rounded-full border border-[var(--border)] bg-[var(--surface)] px-3.5 py-1.5 text-[12.5px] font-medium text-[var(--ink-muted)] transition-colors hover:border-[var(--primary)] hover:text-[var(--primary)]"
              >
                {item.city}
              </button>
            ))}
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-5xl space-y-5 px-4 pt-7 sm:space-y-6 sm:px-6 sm:pt-9 lg:px-8">
        {/* PERSONALIZED AFTER-LOGIN BAR vs CLEAR BEFORE-LOGIN BUYER/SELLER GUIDE */}
        {currentUser ? (
          <section className="rounded-2xl border border-[var(--primary)]/25 bg-[var(--primary-soft)] p-5 sm:p-6">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <div>
                <p className="text-[12px] font-semibold uppercase tracking-wide text-[var(--primary)]">
                  Signed in · {currentUser.role === 'both' ? 'Buyer & Seller' : currentUser.role}
                </p>
                <h2 className="mt-0.5 text-[20px] font-bold tracking-[-0.015em] text-[var(--ink)]">
                  Welcome back, {currentUser.name.split(' ')[0]}
                </h2>
              </div>

              <div className="flex flex-wrap gap-2">
                {(currentUser.role === 'buyer' || currentUser.role === 'both') && (
                  <>
                    <button
                      type="button"
                      onClick={() => navigate('buyer')}
                      className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full border border-[var(--border-strong)] bg-[var(--surface)] px-4 text-[12.5px] font-semibold text-[var(--ink)] hover:border-[var(--primary)]"
                    >
                      <Bookmark className="h-3.5 w-3.5 text-[var(--primary)]" />
                      <span>Shortlist &amp; Offers</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => navigate('plots')}
                      className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full border border-[var(--border-strong)] bg-[var(--surface)] px-4 text-[12.5px] font-semibold text-[var(--ink)] hover:border-[var(--primary)]"
                    >
                      <span>Browse Plots</span>
                    </button>
                  </>
                )}
                {(currentUser.role === 'seller' || currentUser.role === 'both') && (
                  <>
                    <button
                      type="button"
                      onClick={() => navigate('seller')}
                      className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full bg-[var(--primary)] px-4 text-[12.5px] font-semibold text-[var(--primary-ink)] hover:bg-[var(--primary-hover)]"
                    >
                      <Building2 className="h-3.5 w-3.5" />
                      <span>My Listings &amp; Enquiries</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => navigate('post')}
                      className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full border border-[var(--border-strong)] bg-[var(--surface)] px-4 text-[12.5px] font-semibold text-[var(--ink)] hover:border-[var(--primary)]"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      <span>Post Plot</span>
                    </button>
                  </>
                )}
              </div>
            </div>
          </section>
        ) : (
          <section
            aria-label="Buyer and seller account overview"
            className="grid grid-cols-1 gap-4 md:grid-cols-2"
          >
            <div className="flex flex-col justify-between rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-6">
              <div>
                <p className="text-[11.5px] font-semibold uppercase tracking-[0.06em] text-[var(--primary)]">
                  For Buyers
                </p>
                <h2 className="mt-1 text-[18px] font-bold text-[var(--ink)]">
                  Browse freely. Sign in to save &amp; offer.
                </h2>
                <ul className="mt-3 space-y-1.5 text-[13.5px] text-[var(--ink-muted)]">
                  {[
                    'Shortlist plots with your own private notes',
                    'Track pre-token checklist & search alerts',
                    'Request visits & share offers with phone privacy',
                  ].map((line) => (
                    <li key={line} className="flex items-start gap-2">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-[var(--primary)]" />
                      <span>{line}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="mt-5 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => navigate('plots')}
                  className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full bg-[var(--ink)] px-4 text-[12.5px] font-semibold text-[var(--bg)] hover:opacity-85"
                >
                  <span>Explore Plots</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => navigate('login')}
                  className="cursor-pointer text-[13px] font-semibold text-[var(--primary)] hover:underline"
                >
                  Login to save
                </button>
              </div>
            </div>

            <div className="flex flex-col justify-between rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-6">
              <div>
                <p className="text-[11.5px] font-semibold uppercase tracking-[0.06em] text-[var(--primary)]">
                  For Sellers
                </p>
                <h2 className="mt-1 text-[18px] font-bold text-[var(--ink)]">
                  Post free. Control who sees your number.
                </h2>
                <ul className="mt-3 space-y-1.5 text-[13.5px] text-[var(--ink-muted)]">
                  {[
                    'List residential, farm, commercial or industrial land',
                    'Read every offer & phone request under your post',
                    'Pause enquiries, mark sold, or block spam buyers',
                  ].map((line) => (
                    <li key={line} className="flex items-start gap-2">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-[var(--primary)]" />
                      <span>{line}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="mt-5 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => navigate('post')}
                  className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full bg-[var(--primary)] px-4 text-[12.5px] font-semibold text-[var(--primary-ink)] hover:bg-[var(--primary-hover)]"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>Post Plot Free</span>
                </button>
                <button
                  type="button"
                  onClick={() => navigate('login')}
                  className="cursor-pointer text-[13px] font-semibold text-[var(--primary)] hover:underline"
                >
                  Seller login
                </button>
              </div>
            </div>
          </section>
        )}

        {/* GROUPED CATEGORIES → SMALL SUBCATEGORY ICON TILES (no badge numbers, no plot posts) */}
        {groups.map((group) => (
          <section
            key={group.id}
            aria-labelledby={`group-${group.id}`}
            className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-7"
          >
            <div className="flex flex-col gap-0.5 sm:flex-row sm:items-baseline sm:justify-between">
              <h2
                id={`group-${group.id}`}
                className="text-[18px] font-bold tracking-[-0.015em] text-[var(--ink)]"
              >
                {group.title}
              </h2>
              <p className="text-[13px] text-[var(--ink-subtle)]">{group.subtitle}</p>
            </div>

            <div
              className={`mt-5 grid gap-2.5 sm:gap-3 ${
                group.tiles.length === 5
                  ? 'grid-cols-3 sm:grid-cols-5'
                  : 'grid-cols-3 sm:grid-cols-6'
              }`}
            >
              {group.tiles.map((tile) => {
                const Icon = tile.icon;
                return (
                  <button
                    key={tile.id}
                    id={tile.id}
                    type="button"
                    onClick={tile.onClick}
                    className="group flex cursor-pointer flex-col items-center rounded-2xl border border-transparent px-2 py-3.5 text-center transition-all hover:border-[var(--border)] hover:bg-[var(--surface-alt)]"
                  >
                    <span className="flex h-12 w-12 items-center justify-center rounded-2xl border border-[var(--primary)]/12 bg-[var(--primary-soft)] text-[var(--primary)] transition-transform duration-150 group-hover:scale-105 sm:h-14 sm:w-14">
                      <Icon className="h-[22px] w-[22px]" strokeWidth={1.85} />
                    </span>
                    <span className="mt-2.5 text-[12.5px] font-semibold leading-tight text-[var(--ink)] sm:text-[13px]">
                      {tile.label}
                    </span>
                    <span className="mt-0.5 hidden text-[11.5px] leading-tight text-[var(--ink-subtle)] sm:block">
                      {tile.hint}
                    </span>
                  </button>
                );
              })}
            </div>
          </section>
        ))}
      </div>
    </main>
  );
};
