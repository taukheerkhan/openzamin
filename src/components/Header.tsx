import React from 'react';
import {
  Bookmark,
  Building2,
  Compass,
  Home,
  LogOut,
  Moon,
  Scale,
  ShieldCheck,
  Sun,
  User,
} from 'lucide-react';
import { useOpenZamin } from '../context/OpenZaminContext';
import type { RouteName } from '../types';
import { Logo } from './Logo';

export const Header: React.FC = () => {
  const {
    route,
    navigate,
    currentUser,
    logout,
    theme,
    toggleTheme,
    compareIds,
    setCompareOpen,
  } = useOpenZamin();

  const bottomTabs: Array<{
    id: string;
    label: string;
    icon: typeof Home;
    target: RouteName;
  }> = currentUser
    ? [
        { id: 'tab-home', label: 'Home', icon: Home, target: 'home' },
        { id: 'tab-plots', label: 'Explore', icon: Compass, target: 'plots' },
        { id: 'tab-buyer', label: 'Saved', icon: Bookmark, target: 'buyer' },
        { id: 'tab-seller', label: 'Listings', icon: Building2, target: 'seller' },
        { id: 'tab-legal', label: 'Safety', icon: ShieldCheck, target: 'legal' },
      ]
    : [
        { id: 'tab-home', label: 'Home', icon: Home, target: 'home' },
        { id: 'tab-plots', label: 'Explore', icon: Compass, target: 'plots' },
        { id: 'tab-buyer', label: 'Saved', icon: Bookmark, target: 'buyer' },
        { id: 'tab-legal', label: 'Safety', icon: ShieldCheck, target: 'legal' },
      ];

  return (
    <>
      {/* Ultra-clean top bar: Logo + Name, Dark toggle, and Login button only */}
      <header className="sticky top-0 z-40 bg-[var(--header-bg)]">
        <div className="mx-auto flex h-14 max-w-7xl items-center justify-between gap-3 px-4 sm:h-16 sm:px-6 lg:px-8">
          <button
            type="button"
            onClick={() => navigate('home')}
            className="shrink-0 cursor-pointer text-left transition-opacity hover:opacity-85"
            aria-label="OpenZamin home"
            id="nav-brand-home"
          >
            <Logo size="sm" />
          </button>

          <div className="flex items-center gap-1.5">
            <button
              id="nav-theme-toggle"
              type="button"
              onClick={toggleTheme}
              className="inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full border border-[var(--border)] bg-[var(--surface)] text-[var(--ink-muted)] transition-colors hover:bg-[var(--surface-alt)] hover:text-[var(--ink)]"
              aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              title={theme === 'dark' ? 'Light mode' : 'Dark mode'}
            >
              {theme === 'dark' ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
            </button>

            {currentUser ? (
              <div className="flex items-center gap-1.5">
                <button
                  id="nav-user-btn"
                  type="button"
                  onClick={() => navigate(currentUser.role === 'seller' ? 'seller' : 'buyer')}
                  aria-label="Account"
                  title="Account"
                  className="inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full border border-[var(--border-strong)] bg-[var(--surface)] text-[var(--ink)] transition-colors hover:bg-[var(--surface-alt)]"
                >
                  <User className="h-3.5 w-3.5" />
                </button>
                <button
                  id="nav-logout-btn"
                  type="button"
                  onClick={logout}
                  aria-label="Sign out"
                  title="Sign out"
                  className="inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full border border-[var(--border)] bg-[var(--surface)] text-[var(--ink-subtle)] transition-colors hover:bg-[var(--surface-alt)] hover:text-[var(--danger-ink)]"
                >
                  <LogOut className="h-3.5 w-3.5" />
                </button>
              </div>
            ) : (
              <button
                id="nav-login-btn"
                type="button"
                onClick={() => navigate('login')}
                aria-label="Login"
                title="Login"
                className="inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full bg-[var(--primary)] text-[var(--primary-ink)] transition-colors hover:bg-[var(--primary-hover)]"
              >
                <User className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Floating Compare trigger (appears only when user adds plots to compare) */}
      {compareIds.length > 0 && (
        <button
          id="nav-compare-btn"
          type="button"
          onClick={() => setCompareOpen(true)}
          className="fixed right-4 bottom-[74px] z-40 inline-flex h-10 cursor-pointer items-center gap-2 rounded-full bg-[var(--ink)] px-4 text-[12.5px] font-semibold text-[var(--bg)] shadow-lg transition-transform hover:scale-[1.03] sm:right-6"
        >
          <Scale className="h-4 w-4" />
          <span>Compare plots ({compareIds.length})</span>
        </button>
      )}

      {/* Clean, unmistakable bottom navigation (mobile, tablet, desktop)
          Listings appears only after the user logs in */}
      <nav
        aria-label="Primary navigation"
        className="fixed inset-x-0 bottom-0 z-40 border-t border-[var(--border)] bg-[var(--header-bg)] pb-[env(safe-area-inset-bottom)]"
      >
        <div
          className={`mx-auto grid max-w-xl ${
            bottomTabs.length === 5 ? 'grid-cols-5' : 'grid-cols-4'
          }`}
        >
          {bottomTabs.map((tab) => {
            const active =
              route === tab.target ||
              (tab.target === 'plots' && route === 'plot') ||
              (tab.target === 'seller' && route === 'post');
            const Icon = tab.icon;
            return (
              <button
                key={tab.target}
                id={tab.id}
                type="button"
                onClick={() => navigate(tab.target)}
                className={`relative flex min-h-[58px] cursor-pointer flex-col items-center justify-center gap-1 text-[11.5px] transition-colors ${
                  active
                    ? 'font-semibold text-[var(--ink)]'
                    : 'font-medium text-[var(--ink-subtle)] hover:text-[var(--ink)]'
                }`}
              >
                {active && (
                  <span className="absolute inset-x-5 top-0 h-[2px] rounded-b-full bg-[var(--ink)]" />
                )}
                <Icon className="h-[19px] w-[19px]" strokeWidth={active ? 2.25 : 1.75} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </>
  );
};
