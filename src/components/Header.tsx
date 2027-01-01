import React from 'react';
import {
  Bookmark,
  Building2,
  Calculator,
  Compass,
  LogOut,
  Moon,
  Plus,
  Scale,
  Sun,
  User,
} from 'lucide-react';
import { useOpenZamin } from '../context/OpenZaminContext';
import type { AreaUnit } from '../types';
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

  const pendingSellerLeads = inquiries.filter((i) => i.sellerStatus === 'Pending').length;

  return (
    <>
      <header className="surface-glass sticky top-0 z-40 border-b border-[var(--border)]">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-2 px-3 sm:px-6 lg:px-8">
          <button
            type="button"
            onClick={() => navigate('home')}
            className="shrink-0 cursor-pointer text-left transition-opacity hover:opacity-85"
            aria-label="OpenZamin home"
            id="nav-brand-home"
          >
            <Logo size="sm" />
          </button>

          <nav aria-label="Primary" className="hidden items-center gap-0.5 lg:flex">
            {[
              { id: 'nav-browse', label: 'Browse', target: 'home' as const },
              { id: 'nav-tools', label: 'Tools & Portals', target: 'tools' as const },
              {
                id: 'nav-buyer',
                label: `Buyer Hub${savedIds.length ? ` (${savedIds.length})` : ''}`,
                target: 'buyer' as const,
              },
              {
                id: 'nav-seller',
                label: `Seller Hub${pendingSellerLeads ? ` (${pendingSellerLeads})` : ''}`,
                target: 'seller' as const,
              },
              { id: 'nav-legal', label: 'Safety', target: 'legal' as const },
            ].map((item) => {
              const active = route === item.target;
              return (
                <button
                  key={item.target}
                  id={item.id}
                  type="button"
                  onClick={() => navigate(item.target)}
                  className={`cursor-pointer whitespace-nowrap rounded-full px-3 py-1.5 text-[13px] font-semibold transition-colors ${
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

          {/* Compact tablet nav (md to lg) */}
          <nav aria-label="Tablet navigation" className="hidden items-center gap-0.5 md:flex lg:hidden">
            {[
              { label: 'Browse', target: 'home' as const },
              { label: 'Tools', target: 'tools' as const },
              { label: 'Buyer', target: 'buyer' as const },
              { label: 'Seller', target: 'seller' as const },
            ].map((item) => {
              const active = route === item.target;
              return (
                <button
                  key={item.target}
                  type="button"
                  onClick={() => navigate(item.target)}
                  className={`cursor-pointer whitespace-nowrap rounded-full px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                    active
                      ? 'bg-[var(--primary-soft)] text-[var(--primary)]'
                      : 'text-[var(--ink-muted)] hover:bg-[var(--surface-alt)]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          <div className="flex items-center gap-1.5 sm:gap-2">
            <label className="sr-only" htmlFor="header-unit-select">
              Display area unit
            </label>
            <select
              id="header-unit-select"
              value={displayUnit}
              onChange={(e) => setDisplayUnit(e.target.value as AreaUnit)}
              className="hidden h-9 cursor-pointer rounded-full border border-[var(--border)] bg-[var(--surface)] px-2.5 text-xs font-semibold text-[var(--ink)] transition-colors hover:border-[var(--border-strong)] xl:block"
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

            {currentUser ? (
              <div className="flex items-center gap-1">
                <button
                  id="nav-user-btn"
                  type="button"
                  onClick={() => navigate(currentUser.role === 'seller' ? 'seller' : 'buyer')}
                  className="inline-flex h-9 shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-full border border-[var(--border-strong)] bg-[var(--surface)] px-2.5 text-xs font-bold text-[var(--ink)] hover:bg-[var(--surface-alt)] sm:px-3"
                  title={`${currentUser.name} (${currentUser.role})`}
                >
                  <User className="h-3.5 w-3.5 text-[var(--primary)]" />
                  <span className="hidden max-w-[90px] truncate sm:inline">
                    {currentUser.name.split(' ')[0]}
                  </span>
                </button>
                <button
                  id="nav-logout-btn"
                  type="button"
                  onClick={logout}
                  aria-label="Sign out"
                  title="Sign out"
                  className="hidden h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full border border-[var(--border)] bg-[var(--surface)] text-[var(--ink-subtle)] hover:bg-[var(--danger-bg)] hover:text-[var(--danger-ink)] sm:inline-flex"
                >
                  <LogOut className="h-3.5 w-3.5" />
                </button>
              </div>
            ) : (
              <button
                id="nav-login-btn"
                type="button"
                onClick={() => navigate('login')}
                className="inline-flex h-9 shrink-0 cursor-pointer items-center gap-1 whitespace-nowrap rounded-full border border-[var(--border-strong)] bg-[var(--surface)] px-3 text-xs font-bold text-[var(--ink)] hover:bg-[var(--surface-alt)]"
              >
                <User className="h-3.5 w-3.5 text-[var(--primary)]" />
                <span>Sign In</span>
              </button>
            )}

            <button
              id="nav-post-plot"
              type="button"
              onClick={() => navigate('post')}
              className="hidden h-9 shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-full bg-[var(--primary)] px-3.5 text-xs font-bold text-[var(--primary-ink)] shadow-sm transition-colors hover:bg-[var(--primary-hover)] sm:inline-flex sm:px-4"
            >
              <Plus className="h-4 w-4 shrink-0" />
              <span>Post Plot</span>
            </button>
          </div>
        </div>
      </header>

      {/* Mobile floating compare shortcut */}
      {compareIds.length > 0 && (
        <div className="fixed right-3 bottom-20 z-40 sm:hidden">
          <button
            type="button"
            onClick={() => setCompareOpen(true)}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-[var(--ink)] px-3.5 py-2 text-xs font-semibold text-[var(--bg)] shadow-lg"
          >
            <Scale className="h-3.5 w-3.5 text-[#d9f99d] dark:text-[#14532d]" />
            <span>Compare ({compareIds.length})</span>
          </button>
        </div>
      )}

      {/* Mobile bottom tab bar — 5 crisp items fitting cleanly at 360px+ */}
      <nav
        aria-label="Mobile"
        className="surface-glass fixed inset-x-0 bottom-0 z-40 grid grid-cols-5 border-t border-[var(--border)] pb-[env(safe-area-inset-bottom)] md:hidden"
      >
        {[
          { label: 'Explore', icon: Compass, target: 'home' as const },
          { label: 'Tools', icon: Calculator, target: 'tools' as const },
          { label: 'Buyer', icon: Bookmark, target: 'buyer' as const },
          { label: 'Seller', icon: Building2, target: 'seller' as const },
          { label: 'Post', icon: Plus, target: 'post' as const },
        ].map((tab) => {
          const active = route === tab.target;
          const Icon = tab.icon;
          return (
            <button
              key={tab.target}
              type="button"
              onClick={() => navigate(tab.target)}
              className={`flex min-h-[54px] flex-col items-center justify-center gap-0.5 text-[10.5px] font-semibold transition-colors ${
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
