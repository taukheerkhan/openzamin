import React, { useMemo, useState } from 'react';
import {
  ArrowLeftRight,
  Bell,
  Bookmark,
  Building2,
  Calculator,
  CornerUpRight,
  Factory,
  Fence,
  Home,
  IndianRupee,
  Landmark,
  LayoutGrid,
  Map as MapIcon,
  Plus,
  Route,
  Search,
  ShieldCheck,
  Sprout,
  Store,
  Trees,
  UserCheck,
  Wallet,
} from 'lucide-react';
import { INDIA_STATES } from '../data/india';
import { useOpenZamin } from '../context/OpenZaminContext';
import type { FilterState, PlotCategory } from '../types';

interface SubcategoryTile {
  id: string;
  label: string;
  hint: string;
  icon: typeof Home;
  badge?: number;
  onClick: () => void;
}

interface CategoryGroup {
  id: string;
  title: string;
  subtitle: string;
  tiles: SubcategoryTile[];
}

export const HomePage: React.FC = () => {
  const { listings, savedIds, inquiries, setFilters, setViewMode, navigate } = useOpenZamin();
  const [query, setQuery] = useState('');
  const [stateName, setStateName] = useState('All');

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = { All: 0 };
    for (const p of listings) {
      if (p.status === 'Hidden') continue;
      counts.All = (counts.All || 0) + 1;
      counts[p.category] = (counts[p.category] || 0) + 1;
    }
    return counts;
  }, [listings]);

  const pendingEnquiries = useMemo(
    () => inquiries.filter((i) => i.sellerStatus === 'Pending').length,
    [inquiries],
  );

  const openPlots = (patch: Partial<FilterState>, mapMode = false) => {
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
    setViewMode(mapMode ? 'map' : 'grid');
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
          badge: categoryCounts.Residential ?? 0,
          onClick: () => openCategory('Residential'),
        },
        {
          id: 'home-cat-farmland',
          label: 'Farmland',
          hint: 'Agri land',
          icon: Sprout,
          badge: categoryCounts.Farmland ?? 0,
          onClick: () => openCategory('Farmland'),
        },
        {
          id: 'home-cat-farmhouse',
          label: 'Farmhouse',
          hint: 'Weekend NA',
          icon: Trees,
          badge: categoryCounts.Farmhouse ?? 0,
          onClick: () => openCategory('Farmhouse'),
        },
        {
          id: 'home-cat-commercial',
          label: 'Commercial',
          hint: 'Retail & corner',
          icon: Store,
          badge: categoryCounts.Commercial ?? 0,
          onClick: () => openCategory('Commercial'),
        },
        {
          id: 'home-cat-industrial',
          label: 'Industrial',
          hint: 'Yard & depot',
          icon: Factory,
          badge: categoryCounts.Industrial ?? 0,
          onClick: () => openCategory('Industrial'),
        },
        {
          id: 'home-cat-all',
          label: 'All Plots',
          hint: 'Browse all',
          icon: LayoutGrid,
          badge: categoryCounts.All ?? 0,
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
      id: 'tools-guides',
      title: 'Tools & Land Records',
      subtitle: 'Useful checks before you buy',
      tiles: [
        {
          id: 'tg-map',
          label: 'Price Map',
          hint: 'India view',
          icon: MapIcon,
          onClick: () => openPlots({}, true),
        },
        {
          id: 'tg-converter',
          label: 'Unit Converter',
          hint: 'Gaj & Gunta',
          icon: ArrowLeftRight,
          onClick: () => navigate('tools'),
        },
        {
          id: 'tg-duty',
          label: 'Stamp Duty',
          hint: 'State est.',
          icon: Calculator,
          onClick: () => navigate('tools'),
        },
        {
          id: 'tg-portals',
          label: 'Govt Portals',
          hint: '12 states',
          icon: Landmark,
          onClick: () => navigate('tools'),
        },
        {
          id: 'tg-safety',
          label: 'Safety Guide',
          hint: 'Pre-token',
          icon: ShieldCheck,
          onClick: () => navigate('legal'),
        },
        {
          id: 'tg-alerts',
          label: 'Alerts',
          hint: 'Saved search',
          icon: Bell,
          onClick: () => navigate('buyer'),
        },
      ],
    },
    {
      id: 'manage',
      title: 'Post & Manage',
      subtitle: 'Your listings and shortlist',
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
          badge: savedIds.length || undefined,
          onClick: () => navigate('buyer'),
        },
        {
          id: 'pm-seller',
          label: 'My Listings',
          hint: 'Enquiries',
          icon: Building2,
          badge: pendingEnquiries || undefined,
          onClick: () => navigate('seller'),
        },
      ],
    },
  ];

  return (
    <main className="w-full bg-[var(--band)] pb-14">
      {/* Compact Header Band: Simple headline + single clean search bar */}
      <section className="w-full border-b border-[var(--border)] bg-[var(--bg)] pb-8 pt-8 sm:pb-10 sm:pt-11">
        <div className="mx-auto max-w-4xl px-4 text-center sm:px-6 lg:px-8">
          <h1 className="font-display text-[30px] font-semibold leading-[1.12] tracking-[-0.025em] text-[var(--ink)] sm:text-[42px]">
            Plots &amp; land across India.
          </h1>
          <p className="mx-auto mt-2.5 max-w-lg text-[14.5px] leading-relaxed text-[var(--ink-subtle)] sm:text-[16px]">
            Choose a category below to browse listings, tools, or post your plot free.
          </p>

          <form
            onSubmit={handleSearch}
            className="mx-auto mt-6 grid max-w-2xl grid-cols-1 divide-y divide-[var(--border)] overflow-hidden rounded-2xl border border-[var(--border-strong)] bg-[var(--surface)] sm:grid-cols-[1.45fr_1fr_auto] sm:divide-x sm:divide-y-0 sm:rounded-full"
          >
            <div className="flex items-center gap-2.5 px-4 py-2">
              <Search className="h-4 w-4 shrink-0 text-[var(--ink-subtle)]" />
              <input
                id="home-search-input"
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="City, locality, or PIN"
                className="w-full bg-transparent text-[14px] text-[var(--ink)] placeholder:text-[var(--ink-subtle)] focus:outline-none"
              />
            </div>

            <div className="px-2">
              <select
                aria-label="Choose state"
                value={stateName}
                onChange={(e) => setStateName(e.target.value)}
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

            <button
              id="home-search-btn"
              type="submit"
              className="h-11 cursor-pointer bg-[var(--primary)] px-6 text-[13.5px] font-semibold text-[var(--primary-ink)] transition-colors hover:bg-[var(--primary-hover)]"
            >
              Search
            </button>
          </form>
        </div>
      </section>

      {/* Grouped Categories → Small Subcategory Icon Tiles (NO plot posts on Home) */}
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
                group.tiles.length <= 3
                  ? 'grid-cols-3'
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
                    <span className="relative flex h-11 w-11 items-center justify-center rounded-xl bg-[var(--primary-soft)] text-[var(--primary)] transition-transform duration-150 group-hover:scale-105 sm:h-12 sm:w-12">
                      <Icon className="h-5 w-5" strokeWidth={1.9} />
                      {tile.badge !== undefined && (
                        <span className="tabular absolute -top-1.5 -right-1.5 min-w-[19px] rounded-full bg-[var(--ink)] px-1.5 py-0.5 text-[10px] font-semibold leading-none text-[var(--bg)]">
                          {tile.badge}
                        </span>
                      )}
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
