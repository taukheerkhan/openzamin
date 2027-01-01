import React, { useState } from 'react';
import {
  Building2,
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
    compareIds,
    setCompareOpen,
  } = useOpenZamin();

  const [menuOpen, setMenuOpen] = useState(false);

  const go = (target: RouteName) => {
    setMenuOpen(false);
    navigate(target);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-[var(--border)] bg-[var(--header-bg)] shadow-[0_1px_4px_rgba(0,41,112,0.06)]">
      <div className="mx-auto flex h-15 max-w-7xl items-center justify-between gap-2 px-4 sm:h-16 sm:px-6 lg:px-8">
        <button
          type="button"
          onClick={() => go('home')}
          className="shrink-0 cursor-pointer text-left hover:opacity-85"
          aria-label="OpenZamin home"
          id="nav-brand-home"
        >
          <Logo size="sm" />
        </button>

        {/* Clean central links */}
        <nav aria-label="Primary" className="hidden items-center gap-1 lg:flex">
          {[
            { id: 'nav-browse', label: 'Plots', target: 'home' as const },
            { id: 'nav-tools', label: 'Tools & Portals', target: 'tools' as const },
            { id: 'nav-legal', label: 'Safety', target: 'legal' as const },
          ].map((item) => {
            const active = route === item.target;
            return (
              <button
                key={item.target}
                id={item.id}
                type="button"
                onClick={() => go(item.target)}
                className={`cursor-pointer whitespace-nowrap rounded-xl px-3 py-1.5 text-[13px] font-bold transition-colors ${
                  active
                    ? 'bg-[var(--sky-soft)] text-[var(--primary)]'
                    : 'text-[var(--ink-muted)] hover:bg-[var(--surface-alt)] hover:text-[var(--ink)]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Right controls: SEPARATE Buyer Login & Seller Login buttons */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          <label className="sr-only" htmlFor="header-unit-select">
            Display area unit
          </label>
          <select
            id="header-unit-select"
            value={displayUnit}
            onChange={(e) => setDisplayUnit(e.target.value as AreaUnit)}
            className="hidden h-9 cursor-pointer rounded-xl border border-[var(--border-strong)] bg-[var(--surface)] px-2.5 text-xs font-semibold text-[var(--ink)] xl:block"
            title="Convert plot units"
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
              className="inline-flex h-9 shrink-0 cursor-pointer items-center gap-1 whitespace-nowrap rounded-xl border border-[var(--border-strong)] bg-[var(--surface)] px-2.5 text-xs font-bold text-[var(--ink)] hover:bg-[var(--surface-alt)]"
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
            className="inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-xl border border-[var(--border)] bg-[var(--surface)] text-[var(--ink-muted)] hover:bg-[var(--surface-alt)] hover:text-[var(--ink)]"
            aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
          >
            {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>

          {currentUser ? (
            <div className="hidden items-center gap-1.5 md:flex">
              <button
                id="nav-buyer-hub-btn"
                type="button"
                onClick={() => go('buyer')}
                className="inline-flex h-9 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-xl border border-[#00a8e8] bg-[var(--sky-soft)] px-3 text-xs font-bold text-[#0070b8] dark:text-sky-300"
              >
                <User className="h-3.5 w-3.5" />
                <span>Buyer Hub</span>
              </button>
              <button
                id="nav-seller-hub-btn"
                type="button"
                onClick={() => go('seller')}
                className="inline-flex h-9 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-xl bg-[#002970] px-3 text-xs font-bold text-white hover:bg-[#001f57]"
              >
                <Building2 className="h-3.5 w-3.5" />
                <span>Seller Hub</span>
              </button>
              <button
                id="nav-logout-btn"
                type="button"
                onClick={logout}
                aria-label="Sign out"
                title={`Sign out (${currentUser.name})`}
                className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl border border-[var(--border)] text-[var(--ink-subtle)] hover:bg-[var(--danger-bg)] hover:text-[var(--danger-ink)]"
              >
                <LogOut className="h-3.5 w-3.5" />
              </button>
            </div>
          ) : (
            <div className="hidden items-center gap-1.5 md:flex">
              <button
                id="nav-buyer-login-btn"
                type="button"
                onClick={() => go('buyer-login')}
                className="inline-flex h-9 shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-xl border border-[#00a8e8] bg-[var(--surface)] px-3 text-xs font-bold text-[#0070b8] transition-colors hover:bg-[var(--sky-soft)] dark:text-sky-300"
              >
                <User className="h-3.5 w-3.5" />
                <span>Buyer Login</span>
              </button>
              <button
                id="nav-seller-login-btn"
                type="button"
                onClick={() => go('seller-login')}
                className="inline-flex h-9 shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-xl bg-[#002970] px-3.5 text-xs font-bold text-white transition-colors hover:bg-[#001f57]"
              >
                <Building2 className="h-3.5 w-3.5" />
                <span>Seller Login</span>
              </button>
            </div>
          )}

          <button
            id="nav-post-plot"
            type="button"
            onClick={() => go('post')}
            className="hidden h-9 shrink-0 cursor-pointer items-center gap-1 whitespace-nowrap rounded-xl bg-[#00a8e8] px-3.5 text-xs font-bold text-white transition-colors hover:bg-[#0092cc] lg:inline-flex"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Post Free</span>
          </button>

          {/* Mobile slide-down menu toggle (zero bottom bar) */}
          <button
            id="nav-mobile-menu-btn"
            type="button"
            onClick={() => setMenuOpen((v) => !v)}
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={menuOpen}
            className="inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-xl border border-[var(--border)] text-[var(--ink)] hover:bg-[var(--surface-alt)] md:hidden"
          >
            {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Solid Mobile Dropdown Menu — Separate Buyer Login & Seller Login clearly shown */}
      {menuOpen && (
        <div className="border-t border-[var(--border)] bg-[var(--header-bg)] md:hidden">
          <div className="mx-auto max-w-7xl space-y-3 px-4 py-4">
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => go(currentUser ? 'buyer' : 'buyer-login')}
                className="flex h-11 cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-[#00a8e8] text-xs font-bold text-white"
              >
                <User className="h-4 w-4" />
                <span>{currentUser ? 'Buyer Hub' : 'Buyer Login'}</span>
              </button>
              <button
                type="button"
                onClick={() => go(currentUser ? 'seller' : 'seller-login')}
                className="flex h-11 cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-[#002970] text-xs font-bold text-white"
              >
                <Building2 className="h-4 w-4" />
                <span>{currentUser ? 'Seller Hub' : 'Seller Login'}</span>
              </button>
            </div>

            <nav aria-label="Mobile links" className="divide-y divide-[var(--border)] rounded-xl border border-[var(--border)] bg-[var(--surface)] px-4">
              {[
                { label: 'Explore Plots', target: 'home' as const },
                { label: 'Post a Plot Free', target: 'post' as const },
                { label: 'Tools & Govt Portals', target: 'tools' as const },
                { label: 'Safety & Legal Terms', target: 'legal' as const },
              ].map((item) => (
                <button
                  key={item.target}
                  type="button"
                  onClick={() => go(item.target)}
                  className={`flex w-full cursor-pointer items-center justify-between py-3 text-left text-[14px] ${
                    route === item.target ? 'font-bold text-[var(--primary)]' : 'font-medium text-[var(--ink)]'
                  }`}
                >
                  <span>{item.label}</span>
                </button>
              ))}
            </nav>

            <div className="flex items-center justify-between px-1">
              <span className="text-xs font-medium text-[var(--ink-subtle)]">Display unit</span>
              <select
                value={displayUnit}
                onChange={(e) => setDisplayUnit(e.target.value as AreaUnit)}
                className="h-8 rounded-lg border border-[var(--border-strong)] bg-[var(--surface)] px-2 text-xs font-semibold text-[var(--ink)]"
              >
                {ALL_UNITS.map((u) => (
                  <option key={u} value={u}>
                    {UNIT_LABELS[u]}
                  </option>
                ))}
              </select>
            </div>

            {currentUser && (
              <div className="flex items-center justify-between border-t border-[var(--border)] pt-3 text-xs text-[var(--ink-muted)]">
                <span>Signed in: <strong>{currentUser.name}</strong></span>
                <button
                  type="button"
                  onClick={() => {
                    logout();
                    setMenuOpen(false);
                  }}
                  className="cursor-pointer font-bold text-[var(--danger-ink)]"
                >
                  Sign out
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
};
