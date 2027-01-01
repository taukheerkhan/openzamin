import React, { useEffect, useState } from 'react';
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  Eye,
  EyeOff,
  Lock,
  ShieldAlert,
  User,
  UserCheck,
} from 'lucide-react';
import { useOpenZamin } from '../context/OpenZaminContext';
import type { UserRole } from '../types';
import { Logo } from '../components/Logo';
import { checkPasswordStrength } from '../utils/security';

interface AuthPageProps {
  initialRole?: 'buyer' | 'seller';
}

export const AuthPage: React.FC<AuthPageProps> = ({ initialRole }) => {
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

  const effectivePortal: 'buyer' | 'seller' = initialRole ?? 'buyer';
  const isSellerPortal = effectivePortal === 'seller';

  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [city, setCity] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [role, setRole] = useState<UserRole>(effectivePortal);
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    setRole(effectivePortal);
    setError('');
  }, [effectivePortal]);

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
          navigate(isSellerPortal ? 'seller' : 'buyer');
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
      <main className="mx-auto max-w-xl px-4 py-12 sm:px-6">
        <div className="paytm-card rounded-2xl p-6 text-center sm:p-8">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[var(--sky-soft)] text-[var(--primary)]">
            <UserCheck className="h-6 w-6" />
          </div>
          <h1 className="mt-3 text-xl font-extrabold text-[var(--ink)]">
            Signed in as {currentUser.name}
          </h1>
          <p className="mt-1 text-sm text-[var(--ink-muted)]">
            {currentUser.email} · {currentUser.phoneMasked} ·{' '}
            <strong className="capitalize">{currentUser.role}</strong>
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-2.5">
            <button
              type="button"
              onClick={() => navigate('buyer')}
              className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-xl bg-[#00a8e8] px-5 text-xs font-bold text-white hover:bg-[#0092cc]"
            >
              <span>Buyer Hub</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => navigate('seller')}
              className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-xl bg-[#002970] px-5 text-xs font-bold text-white hover:bg-[#001f57]"
            >
              <span>Seller Hub</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={logout}
              className="inline-flex h-10 cursor-pointer items-center rounded-xl border border-[var(--border-strong)] px-4 text-xs font-bold text-[var(--ink-muted)] hover:bg-[var(--surface-alt)]"
            >
              Sign out
            </button>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Top Role Switcher Tabs — crystal-clear separate Buyer vs Seller Login */}
      <div className="mb-4 grid grid-cols-2 gap-2.5 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-1.5">
        <button
          id="portal-switch-buyer"
          type="button"
          onClick={() => navigate('buyer-login')}
          className={`flex h-11 cursor-pointer items-center justify-center gap-2 rounded-xl text-sm font-extrabold transition-colors ${
            !isSellerPortal
              ? 'bg-[#00a8e8] text-white shadow-xs'
              : 'text-[var(--ink-muted)] hover:bg-[var(--surface-alt)]'
          }`}
        >
          <User className="h-4 w-4" />
          <span>Buyer Login</span>
        </button>
        <button
          id="portal-switch-seller"
          type="button"
          onClick={() => navigate('seller-login')}
          className={`flex h-11 cursor-pointer items-center justify-center gap-2 rounded-xl text-sm font-extrabold transition-colors ${
            isSellerPortal
              ? 'bg-[#002970] text-white shadow-xs'
              : 'text-[var(--ink-muted)] hover:bg-[var(--surface-alt)]'
          }`}
        >
          <Building2 className="h-4 w-4" />
          <span>Seller Login</span>
        </button>
      </div>

      <div className="paytm-card grid grid-cols-1 overflow-hidden rounded-2xl lg:grid-cols-[0.95fr_1.2fr]">
        {/* Left Role-Branded Panel */}
        <div
          className={`flex flex-col justify-between p-7 text-white ${
            isSellerPortal ? 'bg-[#002970]' : 'bg-[#0070b8]'
          }`}
        >
          <div>
            <div className="inline-flex rounded-xl bg-white px-3 py-2">
              <Logo size="sm" />
            </div>
            <span className="mt-6 inline-block rounded-full bg-white/18 px-3 py-1 text-[11px] font-bold uppercase tracking-wider">
              {isSellerPortal ? 'Seller Portal' : 'Buyer Portal'}
            </span>
            <h1 className="mt-3 text-[26px] font-extrabold leading-tight">
              {isSellerPortal
                ? 'Manage your plots & buyer enquiries.'
                : 'Shortlist plots & buy directly.'}
            </h1>
            <p className="mt-2.5 text-[13.5px] leading-relaxed text-white/85">
              {isSellerPortal
                ? 'Post plots free, review every buyer offer and phone-number request below each post, and block spam.'
                : 'Save plots, complete your 8-point pre-token checklist, save budget alerts, and track seller replies.'}
            </p>
          </div>

          <ul className="mt-8 space-y-2.5 text-[12.5px] text-white/90">
            {(isSellerPortal
              ? [
                  'See buyer offers & phone-number requests clearly',
                  'Share masked contact only when you approve',
                  'Export enquiries to formula-safe CSV anytime',
                ]
              : [
                  'Zero broker spam calls — phone stays masked',
                  'Personal 8-point checklist on every saved plot',
                  'Price alerts & verified .gov.in land portals',
                ]
            ).map((item) => (
              <li key={item} className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-white" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Right Form Panel */}
        <div className="p-5 sm:p-8">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="text-xl font-extrabold text-[var(--ink)]">
                {mode === 'login'
                  ? isSellerPortal
                    ? 'Sign in as Seller'
                    : 'Sign in as Buyer'
                  : isSellerPortal
                    ? 'Create Seller Account'
                    : 'Create Buyer Account'}
              </h2>
              <p className="mt-0.5 text-xs text-[var(--ink-subtle)]">
                Free forever · No brokerage · Local browser workspace
              </p>
            </div>
          </div>

          {/* 1-click Demo Button for THIS portal */}
          <button
            id={isSellerPortal ? 'demo-seller-btn' : 'demo-buyer-btn'}
            type="button"
            onClick={() => {
              if (isSellerPortal) {
                loginDemoSeller();
                navigate('seller');
              } else {
                loginDemoBuyer();
                navigate('buyer');
              }
            }}
            className={`mt-4 inline-flex h-10 w-full cursor-pointer items-center justify-center gap-2 rounded-xl border-2 text-xs font-extrabold transition-colors ${
              isSellerPortal
                ? 'border-[#002970] text-[#002970] hover:bg-indigo-50 dark:border-sky-400 dark:text-sky-300 dark:hover:bg-slate-800'
                : 'border-[#00a8e8] text-[#0070b8] hover:bg-sky-50 dark:border-sky-400 dark:text-sky-300 dark:hover:bg-slate-800'
            }`}
          >
            {isSellerPortal ? <Building2 className="h-4 w-4" /> : <User className="h-4 w-4" />}
            <span>
              {isSellerPortal
                ? '1-Click Demo Seller (See Enquiries Dashboard)'
                : '1-Click Demo Buyer (See Saved Plots & Requests)'}
            </span>
          </button>

          {/* Sign In / Sign Up Switch */}
          <div className="mt-4 grid grid-cols-2 rounded-xl bg-[var(--surface-alt)] p-1">
            <button
              id="auth-tab-login"
              type="button"
              onClick={() => {
                setMode('login');
                setError('');
              }}
              className={`h-9 cursor-pointer rounded-lg text-xs font-bold transition-colors ${
                mode === 'login' ? 'bg-[var(--surface)] text-[var(--ink)] shadow-xs' : 'text-[var(--ink-subtle)]'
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
              className={`h-9 cursor-pointer rounded-lg text-xs font-bold transition-colors ${
                mode === 'signup' ? 'bg-[var(--surface)] text-[var(--ink)] shadow-xs' : 'text-[var(--ink-subtle)]'
              }`}
            >
              Create Account
            </button>
          </div>

          <form onSubmit={handleSubmit} className="mt-4 space-y-3.5">
            {mode === 'signup' && (
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label htmlFor="auth-name" className="text-xs font-bold text-[var(--ink)]">
                    Full Name *
                  </label>
                  <input
                    id="auth-name"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder={isSellerPortal ? 'e.g. Rajesh Patel' : 'e.g. Meera Joshi'}
                    className="mt-1 h-10 w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg)] px-3 text-sm text-[var(--ink)]"
                  />
                </div>
                <div>
                  <label htmlFor="auth-city" className="text-xs font-bold text-[var(--ink)]">
                    City
                  </label>
                  <input
                    id="auth-city"
                    type="text"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="e.g. Bengaluru"
                    className="mt-1 h-10 w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg)] px-3 text-sm text-[var(--ink)]"
                  />
                </div>
              </div>
            )}

            <div>
              <label htmlFor="auth-email" className="text-xs font-bold text-[var(--ink)]">
                Email Address *
              </label>
              <input
                id="auth-email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.in"
                className="mt-1 h-10 w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg)] px-3 text-sm text-[var(--ink)]"
              />
            </div>

            {mode === 'signup' && (
              <div>
                <label htmlFor="auth-phone" className="text-xs font-bold text-[var(--ink)]">
                  Mobile Number (kept masked)
                </label>
                <input
                  id="auth-phone"
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="10-digit mobile (optional)"
                  className="tabular mt-1 h-10 w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg)] px-3 text-sm text-[var(--ink)]"
                />
              </div>
            )}

            <div>
              <label htmlFor="auth-password" className="text-xs font-bold text-[var(--ink)]">
                Password *
              </label>
              <div className="relative mt-1">
                <input
                  id="auth-password"
                  type={showPass ? 'text' : 'password'}
                  autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={mode === 'signup' ? '8+ chars with letters & numbers' : 'Enter your password'}
                  className="h-10 w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg)] px-3 pr-10 text-sm text-[var(--ink)]"
                />
                <button
                  type="button"
                  onClick={() => setShowPass((v) => !v)}
                  aria-label={showPass ? 'Hide password' : 'Show password'}
                  className="absolute top-1/2 right-2 -translate-y-1/2 cursor-pointer rounded-lg p-1.5 text-[var(--ink-subtle)]"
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
                        className={`h-1.5 flex-1 rounded-full ${
                          strength.score >= step
                            ? strength.score <= 1
                              ? 'bg-rose-500'
                              : strength.score === 2
                                ? 'bg-amber-500'
                                : 'bg-emerald-600'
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
              <label className="flex cursor-pointer items-start gap-2 text-[11.5px] leading-relaxed text-[var(--ink-muted)]">
                <input
                  id="auth-terms"
                  type="checkbox"
                  checked={acceptedTerms}
                  onChange={(e) => setAcceptedTerms(e.target.checked)}
                  className="mt-0.5 h-4 w-4 accent-[#002970]"
                />
                <span>
                  I accept OpenZamin is a passive listing board only and this GitHub Pages build
                  stores accounts locally in my browser.
                </span>
              </label>
            )}

            {error && (
              <p className="rounded-xl bg-[var(--danger-bg)] px-3 py-2 text-xs font-bold text-[var(--danger-ink)]">
                {error}
              </p>
            )}

            {loginLockoutSec > 0 && (
              <p className="rounded-xl bg-[var(--warn-bg)] px-3 py-2 text-xs font-bold text-[var(--warn-ink)]">
                Too many attempts — retry in {loginLockoutSec}s.
              </p>
            )}

            <button
              id="auth-submit-btn"
              type="submit"
              disabled={submitting || loginLockoutSec > 0}
              className={`inline-flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-xl text-sm font-bold text-white transition-colors disabled:opacity-55 ${
                isSellerPortal ? 'bg-[#002970] hover:bg-[#001f57]' : 'bg-[#00a8e8] hover:bg-[#0092cc]'
              }`}
            >
              <Lock className="h-4 w-4" />
              <span>
                {mode === 'login'
                  ? isSellerPortal
                    ? 'Sign In to Seller Hub'
                    : 'Sign In to Buyer Hub'
                  : isSellerPortal
                    ? 'Create Seller Account'
                    : 'Create Buyer Account'}
              </span>
            </button>
          </form>

          <div className="mt-4 flex items-start gap-2 rounded-xl bg-[var(--surface-alt)] px-3 py-2 text-[11px] text-[var(--ink-subtle)]">
            <ShieldAlert className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--accent-earth)]" />
            <p>
              Static GitHub Pages demo uses salted SHA-256 hashing + 5-attempt lockout in browser{' '}
              <code className="font-mono">localStorage</code>. Real OTP &amp; multi-user auth require a backend.
            </p>
          </div>
        </div>
      </div>
    </main>
  );
};
