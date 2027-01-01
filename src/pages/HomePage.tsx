import React, { useState } from 'react';
import {
  Bell,
  Bookmark,
  Building2,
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
import { INDIA_STATES } from '../data/india';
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
  const { setFilters, navigate } = useOpenZamin();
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
      facing: 'All',
      minRoadFt: null,
      cornerOnly: false,
      boundaryOnly: false,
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
      subtitle: 'Pick a plot category to explore listings',
      tiles: [
        {
          id: 'home-cat-residential',
          label: 'Residential',
          hint: 'Home sites',
          icon: Home,
          onClick: () => openCategory('Residential'),
        },
        {
          id: 'home-cat-farmland',
          label: 'Farmland',
          hint: 'Agri land',
          icon: Sprout,
          onClick: () => openCategory('Farmland'),
        },
        {
          id: 'home-cat-farmhouse',
          label: 'Farmhouse',
          hint: 'Weekend NA',
          icon: Trees,
          onClick: () => openCategory('Farmhouse'),
        },
        {
          id: 'home-cat-commercial',
          label: 'Commercial',
          hint: 'Retail & corner',
          icon: Store,
          onClick: () => openCategory('Commercial'),
        },
        {
          id: 'home-cat-industrial',
          label: 'Industrial',
          hint: 'Yard & depot',
          icon: Factory,
          onClick: () => openCategory('Industrial'),
        },
        {
          id: 'home-cat-all',
          label: 'All Plots',
          hint: 'Browse all',
          icon: LayoutGrid,
          onClick: () => openCategory('All'),
        },
      ],
    },
    {
      id: 'quick-filters',
      title: 'Quick Filters',
      subtitle: 'Jump straight to what matters',
      tiles: [
        {
          id: 'qf-owners',
          label: 'Direct Owners',
          hint: 'Zero broker',
          icon: UserCheck,
          onClick: () => openPlots({ sellerRole: 'Direct Owner' }),
        },
        {
          id: 'qf-corner',
          label: 'Corner Plots',
          hint: '2+ open sides',
          icon: CornerUpRight,
          onClick: () => openPlots({ cornerOnly: true }),
        },
        {
          id: 'qf-walled',
          label: 'Walled Plots',
          hint: 'Fenced land',
          icon: Fence,
          onClick: () => openPlots({ boundaryOnly: true }),
        },
        {
          id: 'qf-road',
          label: 'Wide Road',
          hint: '30 ft+ access',
          icon: Route,
          onClick: () => openPlots({ minRoadFt: 30 }),
        },
        {
          id: 'qf-under50',
          label: 'Under ₹50 L',
          hint: 'Budget picks',
          icon: Wallet,
          onClick: () => openPlots({ maxPriceInr: 5_000_000 }),
        },
        {
          id: 'qf-under1cr',
          label: 'Under ₹1 Cr',
          hint: 'Mid range',
          icon: IndianRupee,
          onClick: () => openPlots({ maxPriceInr: 10_000_000 }),
        },
      ],
    },
    {
      id: 'manage',
      title: 'Post & Manage',
      subtitle: 'List a plot, view shortlist or enquiries',
      tiles: [
        {
          id: 'pm-post',
          label: 'Post a Plot',
          hint: 'Free listing',
          icon: Plus,
          onClick: () => navigate('post'),
        },
        {
          id: 'pm-saved',
          label: 'Saved Plots',
          hint: 'Shortlist',
          icon: Bookmark,
          onClick: () => navigate('buyer'),
        },
        {
          id: 'pm-seller',
          label: 'My Listings',
          hint: 'Enquiries',
          icon: Building2,
          onClick: () => navigate('seller'),
        },
        {
          id: 'pm-alerts',
          label: 'Alerts',
          hint: 'Saved search',
          icon: Bell,
          onClick: () => navigate('buyer'),
        },
        {
          id: 'pm-safety',
          label: 'Safety Guide',
          hint: 'Pre-token',
          icon: ShieldCheck,
          onClick: () => navigate('legal'),
        },
      ],
    },
  ];

  return (
    <main className="w-full bg-[var(--band)] pb-14">
      {/* Compact Header Band with redesigned airy pill search bar */}
      <section className="w-full border-b border-[var(--border)] bg-[var(--bg)] pb-9 pt-8 sm:pb-11 sm:pt-11">
        <div className="mx-auto max-w-4xl px-4 text-center sm:px-6 lg:px-8">
          <h1 className="font-display text-[30px] font-semibold leading-[1.12] tracking-[-0.025em] text-[var(--ink)] sm:text-[42px]">
            Plots &amp; land across India.
          </h1>
          <p className="mx-auto mt-2.5 max-w-lg text-[14.5px] leading-relaxed text-[var(--ink-subtle)] sm:text-[16px]">
            Choose a category below to browse listings or post your plot free.
          </p>

          {/* Redesigned modern elevated pill search bar */}
          <form
            onSubmit={handleSearch}
            className="mx-auto mt-7 max-w-2xl rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-2 shadow-[0_8px_30px_-12px_rgba(20,25,22,0.12)] transition-shadow focus-within:border-[var(--border-strong)] focus-within:shadow-[0_10px_34px_-12px_rgba(20,83,45,0.2)] sm:flex sm:items-center sm:gap-1 sm:rounded-full sm:p-1.5"
          >
            <div className="flex flex-1 items-center gap-2.5 px-3 py-2 sm:py-0 sm:pl-4">
              <Search className="h-[18px] w-[18px] shrink-0 text-[var(--primary)]" />
              <input
                id="home-search-input"
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search city, locality, or PIN..."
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
              <div className="relative flex flex-1 items-center sm:w-[162px] sm:flex-none">
                <MapPin className="pointer-events-none absolute left-2.5 h-4 w-4 text-[var(--ink-subtle)]" />
                <select
                  aria-label="Choose state"
                  value={stateName}
                  onChange={(e) => setStateName(e.target.value)}
                  className="h-10 w-full cursor-pointer appearance-none rounded-xl bg-transparent pl-8 pr-7 text-[13px] font-medium text-[var(--ink)] focus:outline-none"
                >
                  <option value="All">All India</option>
                  {INDIA_STATES.map((s) => (
                    <option key={s.code} value={s.name}>
                      {s.name}
                    </option>
                  ))}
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
        </div>
      </section>

      {/* Grouped Categories → Small Subcategory Icon Tiles (no badge numbers, no plot posts) */}
      <div className="mx-auto max-w-5xl space-y-4 px-4 pt-6 sm:space-y-5 sm:px-6 sm:pt-8 lg:px-8">
        {groups.map((group) => (
          <section
            key={group.id}
            aria-labelledby={`group-${group.id}`}
            className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 sm:p-6"
          >
            <div className="flex flex-col gap-0.5 sm:flex-row sm:items-baseline sm:justify-between">
              <h2
                id={`group-${group.id}`}
                className="text-[16px] font-semibold tracking-[-0.01em] text-[var(--ink)] sm:text-[17px]"
              >
                {group.title}
              </h2>
              <p className="text-[12.5px] text-[var(--ink-subtle)]">{group.subtitle}</p>
            </div>

            <div
              className={`mt-4 grid gap-2 sm:gap-3 ${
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
                    className="group flex cursor-pointer flex-col items-center rounded-xl px-2 py-3 text-center transition-colors hover:bg-[var(--surface-alt)]"
                  >
                    <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[var(--primary-soft)] text-[var(--primary)] transition-transform duration-150 group-hover:scale-105 sm:h-12 sm:w-12">
                      <Icon className="h-5 w-5" strokeWidth={1.9} />
                    </span>
                    <span className="mt-2 text-[12px] font-semibold leading-tight text-[var(--ink)] sm:text-[12.5px]">
                      {tile.label}
                    </span>
                    <span className="mt-0.5 hidden text-[11px] leading-tight text-[var(--ink-subtle)] sm:block">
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
