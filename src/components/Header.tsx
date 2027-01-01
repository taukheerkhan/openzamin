import React from 'react';
import {
  Bookmark,
  Compass,
  Moon,
  Plus,
  Scale,
  ShieldCheck,
  Sun,
} from 'lucide-react';
import { useOpenZamin } from '../context/OpenZaminContext';
import type { AreaUnit } from '../types';
import { ALL_UNITS, UNIT_LABELS } from '../utils/land';
import { Logo } from './Logo';

export const Header: React.FC = () => {
  const {
    route,
    navigate,
    displayUnit,
    setDisplayUnit,
    theme,
    toggleTheme,
    savedIds,
    compareIds,
    setCompareOpen,
  } = useOpenZamin();

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-[var(--border)] bg-[var(--bg)]/92 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
          <button
            type="button"
            onClick={() => navigate('home')}
            className="shrink-0 cursor-pointer text-left transition-opacity hover:opacity-85"
            aria-label="OpenZamin home"
            id="nav-brand-home"
          >
            <Logo />
          </button>

          <nav aria-label="Primary" className="hidden items-center gap-1 md:flex">
            {[
              { id: 'nav-browse', label: 'Browse Plots', target: 'home' as const },
              { id: 'nav-activity', label: `Saved & Activity${savedIds.length ? ` (${savedIds.length})` : ''}`, target: 'activity' as const },
              { id: 'nav-legal', label: 'Safety & Terms', target: 'legal' as const },
            ].map((item) => {
              const active = route === item.target;
              return (
                <button
                  key={item.target}
                  id={item.id}
                  type="button"
                  onClick={() => navigate(item.target)}
                  className={`cursor-pointer rounded-full px-3.5 py-1.5 text-[13.5px] font-semibold transition-colors ${
                    active
                      ? 'bg-[var(--primary-soft)] text-[var(--primary)]'
                      : 'text-[var(--ink-muted)] hover:bg-[var(--surface-alt)] hover:text-[var(--ink)]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          <div className="flex items-center gap-2">
            <label className="sr-only" htmlFor="header-unit-select">
              Display area unit
            </label>
            <select
              id="header-unit-select"
              value={displayUnit}
              onChange={(e) => setDisplayUnit(e.target.value as AreaUnit)}
              className="hidden h-9 cursor-pointer rounded-full border border-[var(--border)] bg-[var(--surface)] px-3 text-xs font-semibold text-[var(--ink)] transition-colors hover:border-[var(--border-strong)] sm:block"
              title="Convert all plot areas & rates across India"
            >
              {ALL_UNITS.map((u) => (
                <option key={u} value={u}>
                  Unit: {UNIT_LABELS[u]}
                </option>
              ))}
            </select>

            {compareIds.length > 0 && (
              <button
                id="nav-compare-btn"
                type="button"
                onClick={() => setCompareOpen(true)}
                className="hidden h-9 shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-full border border-[var(--border-strong)] bg-[var(--surface)] px-3 text-xs font-semibold text-[var(--ink)] transition-colors hover:bg-[var(--surface-alt)] sm:inline-flex"
              >
                <Scale className="h-3.5 w-3.5 text-[var(--primary)]" />
                <span>Compare ({compareIds.length})</span>
              </button>
            )}

            <button
              id="nav-theme-toggle"
              type="button"
              onClick={toggleTheme}
              className="inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full border border-[var(--border)] bg-[var(--surface)] text-[var(--ink-muted)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--ink)]"
              aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              title={theme === 'dark' ? 'Light mode' : 'Dark mode'}
            >
              {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>

            <button
              id="nav-post-plot"
              type="button"
              onClick={() => navigate('post')}
              className="inline-flex h-9 shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-full bg-[var(--primary)] px-3.5 text-xs font-semibold text-[var(--primary-ink)] shadow-sm transition-colors hover:bg-[var(--primary-hover)] sm:px-4 sm:text-[13px]"
            >
              <Plus className="h-4 w-4 shrink-0" />
              <span className="hidden sm:inline">Post Plot</span>
              <span className="sm:hidden">Post</span>
            </button>
          </div>
        </div>
      </header>

      {/* Mobile floating compare shortcut */}
      {compareIds.length > 0 && (
        <div className="fixed right-4 bottom-20 z-40 sm:hidden">
          <button
            type="button"
            onClick={() => setCompareOpen(true)}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-[var(--ink)] px-4 py-2 text-xs font-semibold text-[var(--bg)] shadow-lg"
          >
            <Scale className="h-3.5 w-3.5 text-[#d9f99d] dark:text-[#14532d]" />
            <span>Compare ({compareIds.length})</span>
          </button>
        </div>
      )}

      {/* Mobile bottom tab bar */}
      <nav
        aria-label="Mobile"
        className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-4 border-t border-[var(--border)] bg-[var(--surface)]/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-md md:hidden"
      >
        {[
          { label: 'Explore', icon: Compass, target: 'home' as const },
          { label: 'Post', icon: Plus, target: 'post' as const },
          { label: 'Saved', icon: Bookmark, target: 'activity' as const },
          { label: 'Safety', icon: ShieldCheck, target: 'legal' as const },
        ].map((tab) => {
          const active = route === tab.target;
          const Icon = tab.icon;
          return (
            <button
              key={tab.target}
              type="button"
              onClick={() => navigate(tab.target)}
              className={`flex flex-col items-center justify-center gap-1 py-2.5 text-[11px] font-semibold transition-colors ${
                active ? 'text-[var(--primary)]' : 'text-[var(--ink-subtle)]'
              }`}
            >
              <Icon className="h-4.5 w-4.5" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </nav>
    </>
  );
};
