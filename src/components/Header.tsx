import React from 'react';
import {
  Bookmark,
  Building2,
  Grid2x2,
  Home,
  LogOut,
  Moon,
  Plus,
  Scale,
  Sun,
  User,
} from 'lucide-react';
import { useOpenZamin } from '../context/OpenZaminContext';
import type { AreaUnit, RouteName } from '../types';
import { ALL_UNITS, UNIT_LABELS } from '../utils/land';
import { Logo } from './Logo';

export const Header: React.FC = () => {
  const {
    route,
    navigate,
    currentUser,
    logout,
    displayUnit,
    setDisplayUnit,
    theme,
    toggleTheme,
    compareIds,
    setCompareOpen,
  } = useOpenZamin();

  const navItems: Array<{ id: string; label: string; target: RouteName }> = [
    { id: 'nav-home', label: 'Home', target: 'home' },
    { id: 'nav-plots', label: 'Plots', target: 'plots' },
    { id: 'nav-buyer', label: 'Saved', target: 'buyer' },
    { id: 'nav-seller', label: 'My Listings', target: 'seller' },
    { id: 'nav-legal', label: 'Safety', target: 'legal' },
  ];

  const mobileTabs: Array<{ label: string; icon: typeof Home; target: RouteName }> = [
    { label: 'Home', icon: Home, target: 'home' },
    { label: 'Plots', icon: Grid2x2, target: 'plots' },
    { label: 'Post', icon: Plus, target: 'post' },
    { label: 'Saved', icon: Bookmark, target: 'buyer' },
    { label: 'Listings', icon: Building2, target: 'seller' },
  ];

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-[var(--border)] bg-[var(--header-bg)]">
        <div className="mx-auto flex h-14 max-w-7xl items-center justify-between gap-3 px-4 sm:h-[60px] sm:px-6 lg:px-8">
          <button
            type="button"
            onClick={() => navigate('home')}
            className="shrink-0 cursor-pointer text-left transition-opacity hover:opacity-85"
            aria-label="OpenZamin home"
            id="nav-brand-home"
          >
            <Logo size="sm" />
          </button>

          {/* Clean top navigation — no tools link, no count numbers */}
          <nav aria-label="Primary" className="hidden items-center gap-6 md:flex">
            {navItems.map((item) => {
              const active =
                route === item.target || (item.target === 'plots' && route === 'plot');
              return (
                <button
                  key={item.target}
                  id={item.id}
                  type="button"
                  onClick={() => navigate(item.target)}
                  className={`relative cursor-pointer whitespace-nowrap py-1 text-[13px] transition-colors ${
                    active
                      ? 'font-semibold text-[var(--ink)]'
                      : 'font-normal text-[var(--ink-subtle)] hover:text-[var(--ink)]'
                  }`}
                >
                  <span>{item.label}</span>
                  {active && (
                    <span className="absolute inset-x-0 -bottom-[17px] h-[1.5px] bg-[var(--ink)] sm:-bottom-[20px]" />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Right actions: NO hamburger side menu — direct Login button */}
          <div className="flex items-center gap-2">
            <label className="sr-only" htmlFor="header-unit-select">
              Display area unit
            </label>
            <select
              id="header-unit-select"
              value={displayUnit}
              onChange={(e) => setDisplayUnit(e.target.value as AreaUnit)}
              className="hidden h-8 cursor-pointer rounded-full border border-[var(--border)] bg-[var(--surface)] px-2.5 text-[11.5px] font-medium text-[var(--ink)] xl:block"
              title="Convert all plot areas & rates"
            >
              {ALL_UNITS.map((u) => (
                <option key={u} value={u}>
                  {UNIT_LABELS[u]}
                </option>
              ))}
            </select>

            {compareIds.length > 0 && (
              <button
                id="nav-compare-btn"
                type="button"
                onClick={() => setCompareOpen(true)}
                className="inline-flex h-8 shrink-0 cursor-pointer items-center gap-1 whitespace-nowrap rounded-full border border-[var(--border-strong)] bg-[var(--surface)] px-2.5 text-[11.5px] font-medium text-[var(--ink)] hover:bg-[var(--surface-alt)]"
              >
                <Scale className="h-3.5 w-3.5 text-[var(--primary)]" />
                <span className="hidden sm:inline">Compare</span>
              </button>
            )}

            <button
              id="nav-theme-toggle"
              type="button"
              onClick={toggleTheme}
              className="inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full text-[var(--ink-subtle)] hover:bg-[var(--surface-alt)] hover:text-[var(--ink)]"
              aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            >
              {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>

            {currentUser ? (
              <div className="flex items-center gap-1">
                <button
                  id="nav-user-btn"
                  type="button"
                  onClick={() => navigate(currentUser.role === 'seller' ? 'seller' : 'buyer')}
                  className="inline-flex h-8 shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-full border border-[var(--border-strong)] bg-[var(--surface)] px-3 text-[12px] font-semibold text-[var(--ink)] hover:bg-[var(--surface-alt)]"
                >
                  <User className="h-3.5 w-3.5 text-[var(--primary)]" />
                  <span className="max-w-[90px] truncate">{currentUser.name.split(' ')[0]}</span>
                </button>
                <button
                  id="nav-logout-btn"
                  type="button"
                  onClick={logout}
                  aria-label="Sign out"
                  className="inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full text-[var(--ink-subtle)] hover:bg-[var(--surface-alt)] hover:text-[var(--danger-ink)]"
                >
                  <LogOut className="h-3.5 w-3.5" />
                </button>
              </div>
            ) : (
              <button
                id="nav-login-btn"
                type="button"
                onClick={() => navigate('login')}
                className="inline-flex h-8 shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-full bg-[var(--primary)] px-4 text-[12.5px] font-semibold text-[var(--primary-ink)] transition-colors hover:bg-[var(--primary-hover)]"
              >
                <User className="h-3.5 w-3.5" />
                <span>Login</span>
              </button>
            )}

            <button
              id="nav-post-plot"
              type="button"
              onClick={() => navigate('post')}
              className="hidden h-8 shrink-0 cursor-pointer items-center gap-1 whitespace-nowrap rounded-full border border-[var(--border-strong)] bg-[var(--surface)] px-3.5 text-[12px] font-semibold text-[var(--ink)] hover:bg-[var(--surface-alt)] sm:inline-flex"
            >
              <Plus className="h-3.5 w-3.5 shrink-0" />
              <span>Post Plot</span>
            </button>
          </div>
        </div>
      </header>

      {/* Clean solid mobile bottom tabs — no Tools, no count numbers */}
      <nav
        aria-label="Mobile tabs"
        className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-5 border-t border-[var(--border)] bg-[var(--header-bg)] pb-[env(safe-area-inset-bottom)] md:hidden"
      >
        {mobileTabs.map((tab) => {
          const active = route === tab.target || (tab.target === 'plots' && route === 'plot');
          const Icon = tab.icon;
          return (
            <button
              key={tab.target}
              type="button"
              onClick={() => navigate(tab.target)}
              className={`flex min-h-[56px] cursor-pointer flex-col items-center justify-center gap-0.5 text-[11px] transition-colors ${
                active ? 'font-semibold text-[var(--ink)]' : 'font-normal text-[var(--ink-subtle)]'
              }`}
            >
              <Icon className="h-[19px] w-[19px]" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </nav>
    </>
  );
};
