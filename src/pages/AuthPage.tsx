import React, { useState } from 'react';
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  Eye,
  EyeOff,
  Lock,
  ShieldAlert,
  ShieldCheck,
  UserCheck,
  Users,
} from 'lucide-react';
import { HERO_IMAGE } from '../data/seedPlots';
import { useOpenZamin } from '../context/OpenZaminContext';
import type { UserRole } from '../types';
import { Logo } from '../components/Logo';
import { checkPasswordStrength } from '../utils/security';

export const AuthPage: React.FC = () => {
  const {
    currentUser,
    login,
    signup,
    loginDemoBuyer,
    loginDemoSeller,
    logout,
    loginLockoutSec,
    navigate,
  } = useOpenZamin();

  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [city, setCity] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [role, setRole] = useState<UserRole>('both');
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const strength = checkPasswordStrength(password);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      if (mode === 'login') {
        const res = await login(email, password);
        if (!res.ok) {
          setError(res.error);
        } else {
          navigate('home');
        }
      } else {
        if (!acceptedTerms) {
          setError('Please accept the neutral intermediary terms and privacy notice.');
          return;
        }
        const res = await signup({ name, email, password, role, phone, city });
        if (!res.ok) {
          setError(res.error);
        } else {
          navigate(role === 'seller' ? 'seller' : 'buyer');
        }
      }
    } finally {
      setSubmitting(false);
    }
  };

  if (currentUser) {
    return (
      <main className="mx-auto max-w-2xl px-4 py-12 sm:px-6">
        <div className="soft-card rounded-3xl p-6 text-center sm:p-8">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[var(--primary-soft)] text-[var(--primary)]">
            <UserCheck className="h-6 w-6" />
          </div>
          <h1 className="mt-3 text-xl font-extrabold text-[var(--ink)]">
            Signed in as {currentUser.name}
          </h1>
          <p className="mt-1 text-sm text-[var(--ink-muted)]">
            {currentUser.email} · {currentUser.phoneMasked} · Role: <strong className="capitalize">{currentUser.role}</strong>
          </p>
          {currentUser.isDemo && (
            <p className="mx-auto mt-3 max-w-md rounded-xl bg-[var(--warn-bg)] px-3.5 py-2 text-xs font-medium text-[var(--warn-ink)]">
              You are viewing an illustrative demo workspace stored locally in this browser.
            </p>
          )}
          <div className="mt-6 flex flex-wrap justify-center gap-2.5">
            <button
              type="button"
              onClick={() => navigate('buyer')}
              className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-full bg-[var(--primary)] px-5 text-xs font-semibold text-[var(--primary-ink)] hover:bg-[var(--primary-hover)]"
            >
              <span>Open Buyer Hub</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => navigate('seller')}
              className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-full border border-[var(--border-strong)] bg-[var(--surface)] px-5 text-xs font-semibold text-[var(--ink)] hover:bg-[var(--surface-alt)]"
            >
              <span>Open Seller Hub</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={logout}
              className="inline-flex h-10 cursor-pointer items-center rounded-full border border-[var(--border)] px-4 text-xs font-semibold text-[var(--ink-muted)] hover:bg-[var(--surface-alt)]"
            >
              Sign out
            </button>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="soft-card grid grid-cols-1 overflow-hidden rounded-3xl lg:grid-cols-[1.05fr_1.15fr]">
        {/* Left editorial panel */}
        <div className="relative hidden flex-col justify-between overflow-hidden bg-[#102218] p-8 text-white lg:flex">
          <img
            src={HERO_IMAGE}
            alt="Open land across India"
            className="absolute inset-0 h-full w-full object-cover opacity-35"
          />
          <div className="absolute inset-0 bg-[#102218]/82" />
          <div className="relative z-10">
            <div className="inline-flex rounded-2xl bg-white/95 px-3 py-2 shadow-sm">
              <Logo size="sm" />
            </div>
            <h1 className="font-editorial mt-7 text-[38px] leading-[1.08]">
              One workspace for buyers &amp; direct sellers.
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-white/80">
              Browsing plots on OpenZamin is always login-free. Sign in only when you want to manage
              your shortlist, pre-token checklists, saved alerts, or view interested buyers and offers
              below your listings.
            </p>
          </div>
          <div className="relative z-10 space-y-2.5 text-xs text-white/85">
            {[
              'Masked phone numbers — shared only when seller approves',
              'Salted SHA-256 browser password hashing & login lockout',
              'Zero broker lead resale, zero forced upsells',
            ].map((item) => (
              <div key={item} className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#d9f99d]" />
                <span>{item}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Right form panel */}
        <div className="p-5 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-xl font-extrabold tracking-tight text-[var(--ink)] sm:text-2xl">
                {mode === 'login' ? 'Sign in to OpenZamin' : 'Create your free account'}
              </h2>
              <p className="mt-1 text-xs text-[var(--ink-muted)]">
                Choose a Buyer, Seller, or dual workspace — zero brokerage.
              </p>
            </div>
          </div>

          {/* 1-click Demo Workspace Buttons */}
          <div className="mt-5 rounded-2xl border border-[var(--border)] bg-[var(--surface-alt)]/70 p-3.5">
            <p className="text-[11px] font-bold uppercase tracking-wide text-[var(--ink-subtle)]">
              Instant Demo Workspaces (No password needed)
            </p>
            <div className="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-2">
              <button
                id="demo-buyer-btn"
                type="button"
                onClick={() => {
                  loginDemoBuyer();
                  navigate('buyer');
                }}
                className="inline-flex h-10 cursor-pointer items-center justify-center gap-2 rounded-xl border border-[var(--border-strong)] bg-[var(--surface)] px-3 text-xs font-bold text-[var(--ink)] transition-colors hover:border-[var(--primary)] hover:text-[var(--primary)]"
              >
                <Users className="h-3.5 w-3.5 text-[var(--primary)]" />
                <span>Try Demo Buyer</span>
              </button>
              <button
                id="demo-seller-btn"
                type="button"
                onClick={() => {
                  loginDemoSeller();
                  navigate('seller');
                }}
                className="inline-flex h-10 cursor-pointer items-center justify-center gap-2 rounded-xl bg-[var(--primary)] px-3 text-xs font-bold text-[var(--primary-ink)] transition-colors hover:bg-[var(--primary-hover)]"
              >
                <Building2 className="h-3.5 w-3.5" />
                <span>Try Demo Seller</span>
              </button>
            </div>
          </div>

          {/* Mode Toggle */}
          <div className="mt-5 grid grid-cols-2 rounded-full border border-[var(--border)] bg-[var(--surface-alt)] p-1">
            <button
              id="auth-tab-login"
              type="button"
              onClick={() => {
                setMode('login');
                setError('');
              }}
              className={`h-9 cursor-pointer rounded-full text-xs font-bold transition-colors ${
                mode === 'login' ? 'bg-[var(--surface)] text-[var(--ink)] shadow-sm' : 'text-[var(--ink-muted)]'
              }`}
            >
              Sign In
            </button>
            <button
              id="auth-tab-signup"
              type="button"
              onClick={() => {
                setMode('signup');
                setError('');
              }}
              className={`h-9 cursor-pointer rounded-full text-xs font-bold transition-colors ${
                mode === 'signup' ? 'bg-[var(--surface)] text-[var(--ink)] shadow-sm' : 'text-[var(--ink-muted)]'
              }`}
            >
              Create Account
            </button>
          </div>

          <form onSubmit={handleSubmit} className="mt-4 space-y-3.5">
            {mode === 'signup' && (
              <>
                <div>
                  <span className="text-xs font-semibold text-[var(--ink)]">Workspace Role</span>
                  <div className="mt-1.5 grid grid-cols-3 gap-2">
                    {[
                      { id: 'buyer' as const, label: 'Buyer' },
                      { id: 'seller' as const, label: 'Seller' },
                      { id: 'both' as const, label: 'Both' },
                    ].map((r) => (
                      <button
                        key={r.id}
                        type="button"
                        onClick={() => setRole(r.id)}
                        className={`h-9 cursor-pointer rounded-xl border text-xs font-bold transition-colors ${
                          role === r.id
                            ? 'border-[var(--primary)] bg-[var(--primary-soft)] text-[var(--primary)]'
                            : 'border-[var(--border)] bg-[var(--bg)] text-[var(--ink-muted)]'
                        }`}
                      >
                        {r.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label htmlFor="auth-name" className="text-xs font-semibold text-[var(--ink)]">
                      Full Name *
                    </label>
                    <input
                      id="auth-name"
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="e.g. Meera Joshi"
                      className="mt-1 h-10 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 text-sm text-[var(--ink)]"
                    />
                  </div>
                  <div>
                    <label htmlFor="auth-city" className="text-xs font-semibold text-[var(--ink)]">
                      City
                    </label>
                    <input
                      id="auth-city"
                      type="text"
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      placeholder="e.g. Pune"
                      className="mt-1 h-10 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 text-sm text-[var(--ink)]"
                    />
                  </div>
                </div>
              </>
            )}

            <div>
              <label htmlFor="auth-email" className="text-xs font-semibold text-[var(--ink)]">
                Email Address *
              </label>
              <input
                id="auth-email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.in"
                className="mt-1 h-10 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 text-sm text-[var(--ink)]"
              />
            </div>

            {mode === 'signup' && (
              <div>
                <label htmlFor="auth-phone" className="text-xs font-semibold text-[var(--ink)]">
                  Phone Number (stored masked only)
                </label>
                <input
                  id="auth-phone"
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="10-digit mobile (optional)"
                  className="tabular mt-1 h-10 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 text-sm text-[var(--ink)]"
                />
                <p className="mt-1 text-[11px] text-[var(--ink-subtle)]">
                  Only saved as a masked preview like <code className="font-mono">+91 98••••2140</code>. Never published publicly.
                </p>
              </div>
            )}

            <div>
              <label htmlFor="auth-password" className="text-xs font-semibold text-[var(--ink)]">
                Password *
              </label>
              <div className="relative mt-1">
                <input
                  id="auth-password"
                  type={showPass ? 'text' : 'password'}
                  autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={mode === 'signup' ? 'At least 8 chars with mix of letters/numbers' : 'Enter your password'}
                  className="h-10 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 pr-10 text-sm text-[var(--ink)]"
                />
                <button
                  type="button"
                  onClick={() => setShowPass((v) => !v)}
                  aria-label={showPass ? 'Hide password' : 'Show password'}
                  className="absolute top-1/2 right-2 -translate-y-1/2 cursor-pointer rounded-lg p-1.5 text-[var(--ink-subtle)] hover:text-[var(--ink)]"
                >
                  {showPass ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              {mode === 'signup' && password.length > 0 && (
                <div className="mt-2">
                  <div className="flex gap-1">
                    {[1, 2, 3, 4].map((step) => (
                      <div
                        key={step}
                        className={`h-1.5 flex-1 rounded-full transition-colors ${
                          strength.score >= step
                            ? strength.score <= 1
                              ? 'bg-rose-500'
                              : strength.score === 2
                                ? 'bg-amber-500'
                                : 'bg-[var(--primary)]'
                            : 'bg-[var(--border)]'
                        }`}
                      />
                    ))}
                  </div>
                  <p className="mt-1 text-[11px] text-[var(--ink-muted)]">
                    Strength: <strong>{strength.label}</strong> — {strength.hint}
                  </p>
                </div>
              )}
            </div>

            {mode === 'signup' && (
              <label className="flex cursor-pointer items-start gap-2 text-[12px] leading-relaxed text-[var(--ink-muted)]">
                <input
                  id="auth-terms"
                  type="checkbox"
                  checked={acceptedTerms}
                  onChange={(e) => setAcceptedTerms(e.target.checked)}
                  className="mt-0.5 h-4 w-4 accent-[var(--primary)]"
                />
                <span>
                  I accept that OpenZamin is a passive listing intermediary (no brokerage, escrow, or
                  title verification) and this static build stores data in my browser only.
                </span>
              </label>
            )}

            {error && (
              <p className="rounded-xl bg-[var(--danger-bg)] px-3 py-2 text-xs font-semibold text-[var(--danger-ink)]">
                {error}
              </p>
            )}

            {loginLockoutSec > 0 && (
              <p className="rounded-xl bg-[var(--warn-bg)] px-3 py-2 text-xs font-semibold text-[var(--warn-ink)]">
                Rate-limit lockout active: retry in {loginLockoutSec}s.
              </p>
            )}

            <button
              id="auth-submit-btn"
              type="submit"
              disabled={submitting || loginLockoutSec > 0}
              className="inline-flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[var(--primary)] text-sm font-bold text-[var(--primary-ink)] shadow-sm transition-colors hover:bg-[var(--primary-hover)] disabled:cursor-not-allowed disabled:opacity-55"
            >
              <Lock className="h-4 w-4" />
              <span>{mode === 'login' ? 'Sign In' : 'Create Free Workspace'}</span>
            </button>
          </form>

          {/* Honest static-hosting security notice */}
          <div className="mt-5 flex items-start gap-2.5 rounded-xl bg-[var(--surface-alt)] px-3.5 py-2.5 text-[11px] leading-relaxed text-[var(--ink-muted)]">
            <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent-earth)]" />
            <p>
              <strong>Honest Security Note:</strong> This GitHub Pages edition uses salted Web Crypto
              SHA-256 hashing, CSP headers, and browser-only <code className="font-mono">localStorage</code>.
              Real multi-user authentication, phone OTP, and server-side access control require a
              backend API before commercial launch.
            </p>
          </div>

          <div className="mt-3 flex items-center justify-center gap-1.5 text-[11px] text-[var(--ink-subtle)]">
            <ShieldCheck className="h-3.5 w-3.5 text-[var(--primary)]" />
            <button
              type="button"
              onClick={() => navigate('legal')}
              className="cursor-pointer font-semibold hover:text-[var(--primary)] hover:underline"
            >
              Read Privacy &amp; Intermediary Terms
            </button>
          </div>
        </div>
      </div>
    </main>
  );
};
