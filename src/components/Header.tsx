import React, { useState } from 'react';
import {
  Bookmark,
  Calculator,
  Grid2x2,
  Home,
  LogOut,
  Menu,
  Moon,
  Plus,
  Scale,
  Sun,
  User,
  X,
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
    savedIds,
    inquiries,
    compareIds,
    setCompareOpen,
  } = useOpenZamin();

  const [menuOpen, setMenuOpen] = useState(false);
  const pendingSellerLeads = inquiries.filter((i) => i.sellerStatus === 'Pending').length;

  const go = (target: RouteName) => {
    setMenuOpen(false);
    navigate(target);
  };

  const navItems: Array<{ id: string; label: string; target: RouteName; badge?: number }> = [
    { id: 'nav-home', label: 'Home', target: 'home' },
    { id: 'nav-plots', label: 'Plots', target: 'plots' },
    { id: 'nav-tools', label: 'Tools', target: 'tools' },
    { id: 'nav-buyer', label: 'Saved', target: 'buyer', badge: savedIds.length },
    { id: 'nav-seller', label: 'My Listings', target: 'seller', badge: pendingSellerLeads },
    { id: 'nav-legal', label: 'Safety', target: 'legal' },
  ];

  const mobileTabs: Array<{ label: string; icon: typeof Home; target: RouteName }> = [
    { label: 'Home', icon: Home, target: 'home' },
    { label: 'Plots', icon: Grid2x2, target: 'plots' },
    { label: 'Post', icon: Plus, target: 'post' },
    { label: 'Tools', icon: Calculator, target: 'tools' },
    { label: 'Saved', icon: Bookmark, target: 'buyer' },
  ];

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-[var(--border)] bg-[var(--header-bg)]">
        <div className="mx-auto flex h-14 max-w-7xl items-center justify-between gap-3 px-4 sm:h-[58px] sm:px-6 lg:px-8">
          <button
            type="button"
            onClick={() => go('home')}
            className="shrink-0 cursor-pointer text-left transition-opacity hover:opacity-80"
            aria-label="OpenZamin home"
            id="nav-brand-home"
          >
            <Logo size="sm" />
          </button>

          {/* Clean top tabs alongside Home */}
          <nav aria-label="Primary" className="hidden items-center gap-5 md:flex lg:gap-6">
            {navItems.map((item) => {
              const active =
                route === item.target || (item.target === 'plots' && route === 'plot');
              return (
                <button
                  key={item.target}
                  id={item.id}
                  type="button"
                  onClick={() => go(item.target)}
                  className={`relative cursor-pointer whitespace-nowrap py-1 text-[12.5px] transition-colors ${
                    active
                      ? 'font-semibold text-[var(--ink)]'
                      : 'font-normal text-[var(--ink-subtle)] hover:text-[var(--ink)]'
                  }`}
                >
                  <span>{item.label}</span>
                  {item.badge ? (
                    <span className="tabular ml-1 text-[11px] font-semibold text-[var(--primary)]">
                      {item.badge}
                    </span>
                  ) : null}
                  {active && (
                    <span className="absolute inset-x-0 -bottom-[17px] h-[1.5px] bg-[var(--ink)] sm:-bottom-[19px]" />
                  )}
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
                <span>({compareIds.length})</span>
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
              <div className="hidden items-center gap-1 md:flex">
                <button
                  id="nav-user-btn"
                  type="button"
                  onClick={() => go(currentUser.role === 'seller' ? 'seller' : 'buyer')}
                  className="inline-flex h-8 shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 text-[12px] font-medium text-[var(--ink)] hover:bg-[var(--surface-alt)]"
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
                onClick={() => go('login')}
                className="hidden h-8 shrink-0 cursor-pointer items-center rounded-full px-2.5 text-[12px] font-medium text-[var(--ink-subtle)] hover:text-[var(--ink)] md:inline-flex"
              >
                Sign in
              </button>
            )}

            <button
              id="nav-post-plot"
              type="button"
              onClick={() => go('post')}
              className="hidden h-8 shrink-0 cursor-pointer items-center gap-1 whitespace-nowrap rounded-full bg-[var(--ink)] px-3.5 text-[12px] font-medium text-[var(--bg)] hover:opacity-85 sm:inline-flex"
            >
              <Plus className="h-3.5 w-3.5 shrink-0" />
              <span>Post Plot</span>
            </button>

            <button
              id="nav-mobile-menu-btn"
              type="button"
              onClick={() => setMenuOpen((v) => !v)}
              aria-label={menuOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={menuOpen}
              className="inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full text-[var(--ink)] hover:bg-[var(--surface-alt)] md:hidden"
            >
              {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Clean solid mobile overflow menu for My Listings, Safety, Units, Sign In */}
        {menuOpen && (
          <div className="border-t border-[var(--border)] bg-[var(--header-bg)] md:hidden">
            <nav aria-label="More options" className="mx-auto max-w-7xl divide-y divide-[var(--border)] px-5 py-2">
              {[
                { label: 'My Listings & Enquiries', target: 'seller' as const, badge: pendingSellerLeads },
                { label: 'Safety & Legal Terms', target: 'legal' as const },
              ].map((item) => (
                <button
                  key={item.target}
                  type="button"
                  onClick={() => go(item.target)}
                  className="flex w-full cursor-pointer items-center justify-between py-3.5 text-left text-[15px] text-[var(--ink)]"
                >
                  <span>{item.label}</span>
                  {item.badge ? (
                    <span className="tabular text-xs font-semibold text-[var(--primary)]">{item.badge}</span>
                  ) : null}
                </button>
              ))}

              <div className="flex flex-col gap-3 py-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs text-[var(--ink-subtle)]">Display unit</span>
                  <select
                    value={displayUnit}
                    onChange={(e) => setDisplayUnit(e.target.value as AreaUnit)}
                    className="h-8 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-2.5 text-xs font-medium text-[var(--ink)]"
                  >
                    {ALL_UNITS.map((u) => (
                      <option key={u} value={u}>
                        {UNIT_LABELS[u]}
                      </option>
                    ))}
                  </select>
                </div>

                {currentUser ? (
                  <div className="flex items-center justify-between text-xs text-[var(--ink-muted)]">
                    <span>Signed in as <strong>{currentUser.name}</strong></span>
                    <button
                      type="button"
                      onClick={() => {
                        logout();
                        setMenuOpen(false);
                      }}
                      className="cursor-pointer font-semibold text-[var(--danger-ink)]"
                    >
                      Sign out
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => go('login')}
                    className="inline-flex h-10 w-full cursor-pointer items-center justify-center rounded-full border border-[var(--border-strong)] bg-[var(--surface)] text-sm font-medium text-[var(--ink)]"
                  >
                    Sign in / Demo Account
                  </button>
                )}
              </div>
            </nav>
          </div>
        )}
      </header>

      {/* Solid, clean mobile bottom tabs right alongside Home (NO Buyer/Seller words) */}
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
              onClick={() => go(tab.target)}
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
