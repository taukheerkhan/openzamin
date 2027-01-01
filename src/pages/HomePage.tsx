import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  Bookmark,
  Calculator,
  FileCheck2,
  MapPin,
  Plus,
  Search,
  ShieldCheck,
} from 'lucide-react';
import coastalImg from '../assets/coastal.jpg';
import commercialImg from '../assets/commercial.jpg';
import farmlandImg from '../assets/farmland.jpg';
import gatedWestImg from '../assets/gated-west.jpg';
import heroImg from '../assets/hero.jpg';
import industrialImg from '../assets/industrial.jpg';
import resSouthImg from '../assets/res-south.jpg';
import { INDIA_STATES } from '../data/india';
import { useOpenZamin } from '../context/OpenZaminContext';
import type { PlotCategory } from '../types';

const CATEGORY_CARDS: Array<{
  id: 'All' | PlotCategory;
  title: string;
  desc: string;
  img: string;
}> = [
  {
    id: 'Residential',
    title: 'Residential',
    desc: 'Home sites, villa plots & gated layouts',
    img: resSouthImg,
  },
  {
    id: 'Farmland',
    title: 'Farmland',
    desc: 'Agricultural land, orchards & acreage',
    img: farmlandImg,
  },
  {
    id: 'Farmhouse',
    title: 'Farmhouse',
    desc: 'Weekend retreats & NA estate parcels',
    img: gatedWestImg,
  },
  {
    id: 'Commercial',
    title: 'Commercial',
    desc: 'Showroom, clinic & highway corner plots',
    img: commercialImg,
  },
  {
    id: 'Industrial',
    title: 'Industrial',
    desc: 'Warehousing, logistics & freight yards',
    img: industrialImg,
  },
  {
    id: 'All',
    title: 'All Plots',
    desc: 'Browse every open land listing across India',
    img: heroImg,
  },
];

export const HomePage: React.FC = () => {
  const { listings, setFilters, navigate } = useOpenZamin();
  const [query, setQuery] = useState('');
  const [stateName, setStateName] = useState('All');
  const [imgErr, setImgErr] = useState<Record<string, boolean>>({});

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = { All: 0 };
    for (const p of listings) {
      if (p.status === 'Hidden') continue;
      counts.All = (counts.All || 0) + 1;
      counts[p.category] = (counts[p.category] || 0) + 1;
    }
    return counts;
  }, [listings]);

  const openCategory = (cat: 'All' | PlotCategory) => {
    setFilters((f) => ({ ...f, category: cat, query: '', state: 'All', city: 'All' }));
    navigate('plots');
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setFilters((f) => ({
      ...f,
      query: query.trim(),
      state: stateName,
      city: 'All',
      category: 'All',
    }));
    navigate('plots');
  };

  return (
    <main className="w-full">
      {/* BAND 1: Calm, crystal-clear Hero — zero posts clutter */}
      <section className="w-full bg-[var(--band)] pb-12 pt-10 sm:pb-16 sm:pt-16">
        <div className="mx-auto max-w-4xl px-4 text-center sm:px-6 lg:px-8">
          <h1 className="font-display text-[36px] font-semibold leading-[1.08] tracking-[-0.03em] text-[var(--ink)] sm:text-[54px]">
            Simple, direct land buying across India.
          </h1>
          <p className="mx-auto mt-4 max-w-xl text-[16px] leading-relaxed text-[var(--ink-subtle)] sm:text-[18px]">
            Pick the kind of plot you want to explore. No clutter, no spam calls, and zero
            brokerage.
          </p>

          {/* Clean single search form that opens the Plots tab */}
          <form
            onSubmit={handleSearch}
            className="mx-auto mt-8 grid max-w-2xl grid-cols-1 divide-y divide-[var(--border)] overflow-hidden rounded-2xl border border-[var(--border-strong)] bg-[var(--surface)] sm:grid-cols-[1.4fr_1fr_auto] sm:divide-x sm:divide-y-0 sm:rounded-full"
          >
            <div className="flex items-center gap-2.5 px-4 py-2.5">
              <Search className="h-4 w-4 shrink-0 text-[var(--ink-subtle)]" />
              <input
                id="home-search-input"
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search city, locality, or PIN"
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
              className="h-11 cursor-pointer bg-[var(--ink)] px-6 text-[13.5px] font-medium text-[var(--bg)] transition-opacity hover:opacity-85"
            >
              Search
            </button>
          </form>
        </div>
      </section>

      {/* BAND 2: Separate Categories — the heart of the Home Page (NO posts below!) */}
      <section className="w-full bg-[var(--bg)] py-12 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
            <div>
              <h2 className="font-display text-[24px] font-semibold tracking-[-0.02em] text-[var(--ink)] sm:text-[32px]">
                Explore by Category
              </h2>
              <p className="mt-1 text-[14.5px] text-[var(--ink-subtle)]">
                Choose a land type to open matching listings.
              </p>
            </div>
            <button
              type="button"
              onClick={() => openCategory('All')}
              className="inline-flex cursor-pointer items-center gap-1 self-start text-[13.5px] font-medium text-[var(--primary)] hover:underline sm:self-auto"
            >
              <span>View all {categoryCounts.All ?? 0} plots</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>

          <div className="mt-7 grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3">
            {CATEGORY_CARDS.map((cat) => {
              const count = categoryCounts[cat.id] ?? 0;
              const src = cat.id === 'Farmhouse' ? coastalImg : cat.img;
              return (
                <button
                  key={cat.id}
                  id={`home-cat-${cat.id.toLowerCase()}`}
                  type="button"
                  onClick={() => openCategory(cat.id)}
                  className="group apple-card flex cursor-pointer flex-col overflow-hidden rounded-2xl text-left"
                >
                  <div className="aspect-[16/10] w-full overflow-hidden bg-[var(--surface-alt)]">
                    {imgErr[cat.id] ? (
                      <div className="flex h-full w-full items-center justify-center text-sm font-medium text-[var(--ink-subtle)]">
                        <MapPin className="mr-1.5 h-4 w-4 text-[var(--primary)]" />
                        {cat.title}
                      </div>
                    ) : (
                      <img
                        src={src}
                        alt={cat.title}
                        onError={() => setImgErr((prev) => ({ ...prev, [cat.id]: true }))}
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                      />
                    )}
                  </div>
                  <div className="flex flex-1 flex-col justify-between p-5">
                    <div>
                      <div className="flex items-baseline justify-between gap-2">
                        <h3 className="text-[19px] font-semibold text-[var(--ink)]">
                          {cat.title}
                        </h3>
                        <span className="tabular text-[12.5px] font-medium text-[var(--ink-subtle)]">
                          {count} {count === 1 ? 'plot' : 'plots'}
                        </span>
                      </div>
                      <p className="mt-1 text-[13.5px] leading-relaxed text-[var(--ink-subtle)]">
                        {cat.desc}
                      </p>
                    </div>
                    <span className="mt-4 inline-flex items-center gap-1 text-[13px] font-medium text-[var(--primary)] group-hover:underline">
                      <span>Open {cat.title}</span>
                      <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* BAND 3: Quick Actions — Buy vs Sell + Tools */}
      <section className="w-full border-y border-[var(--border)] bg-[var(--band)] py-12 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            <div className="flex flex-col justify-between rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 sm:p-8">
              <div>
                <h2 className="text-[22px] font-semibold tracking-tight text-[var(--ink)]">
                  Looking to buy land?
                </h2>
                <p className="mt-2 max-w-md text-[14.5px] leading-relaxed text-[var(--ink-subtle)]">
                  Browse real plot specs, save your shortlist with a pre-token checklist, and
                  compare rates without sharing your phone number publicly.
                </p>
              </div>
              <div className="mt-6 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => openCategory('All')}
                  className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-full bg-[var(--ink)] px-5 text-[13px] font-medium text-[var(--bg)] hover:opacity-85"
                >
                  <span>Browse Plots</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => navigate('buyer')}
                  className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-full border border-[var(--border-strong)] bg-[var(--surface)] px-5 text-[13px] font-medium text-[var(--ink)] hover:bg-[var(--surface-alt)]"
                >
                  <Bookmark className="h-3.5 w-3.5" />
                  <span>Saved Shortlist</span>
                </button>
              </div>
            </div>

            <div className="flex flex-col justify-between rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 sm:p-8">
              <div>
                <h2 className="text-[22px] font-semibold tracking-tight text-[var(--ink)]">
                  Have a plot to sell?
                </h2>
                <p className="mt-2 max-w-md text-[14.5px] leading-relaxed text-[var(--ink-subtle)]">
                  Post for free with zero commission. Read every buyer offer and phone-number
                  request in a clean list right under your listing.
                </p>
              </div>
              <div className="mt-6 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => navigate('post')}
                  className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-full bg-[var(--primary)] px-5 text-[13px] font-medium text-[var(--primary-ink)] hover:bg-[var(--primary-hover)]"
                >
                  <Plus className="h-4 w-4" />
                  <span>Post a Plot Free</span>
                </button>
                <button
                  type="button"
                  onClick={() => navigate('seller')}
                  className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-full border border-[var(--border-strong)] bg-[var(--surface)] px-5 text-[13px] font-medium text-[var(--ink)] hover:bg-[var(--surface-alt)]"
                >
                  <span>My Listings</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* BAND 4: Easy 3-step explanation */}
      <section className="w-full bg-[var(--bg)] py-12 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h2 className="font-display text-[22px] font-semibold tracking-[-0.02em] text-[var(--ink)] sm:text-[26px]">
            How OpenZamin works
          </h2>
          <div className="mt-7 grid grid-cols-1 gap-8 md:grid-cols-3">
            {[
              {
                icon: Search,
                title: '1. Choose your category',
                desc: 'Start with residential, farmland, farmhouse, commercial, or industrial land — no mixed apartments or noise.',
              },
              {
                icon: FileCheck2,
                title: '2. Check land details first',
                desc: 'Every listing shows survey reference, road width, facing, freshness date, and official state portal links.',
              },
              {
                icon: ShieldCheck,
                title: '3. Deal directly & privately',
                desc: 'No public phone leaks, no broker resale, and no escrow fees. Buyers and sellers talk only when approved.',
              },
            ].map((step) => {
              const Icon = step.icon;
              return (
                <div key={step.title}>
                  <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--band)] text-[var(--primary)]">
                    <Icon className="h-5 w-5" />
                  </span>
                  <h3 className="mt-3.5 text-[16px] font-semibold text-[var(--ink)]">{step.title}</h3>
                  <p className="mt-1.5 text-[14px] leading-relaxed text-[var(--ink-subtle)]">
                    {step.desc}
                  </p>
                </div>
              );
            })}
          </div>

          <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-[var(--border)] pt-7">
            <div className="flex items-center gap-3">
              <Calculator className="h-5 w-5 text-[var(--primary)]" />
              <p className="text-[14px] text-[var(--ink-muted)]">
                Need to convert gunta, cent, gaj, or bigha, or open your state’s land-record portal?
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigate('tools')}
              className="inline-flex cursor-pointer items-center gap-1 text-[13.5px] font-semibold text-[var(--primary)] hover:underline"
            >
              <span>Open Tools &amp; Portals</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </section>
    </main>
  );
};
