import React, { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import { useOpenZamin } from '../context/OpenZaminContext';
import type { UserRole } from '../types';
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
          setError('Please accept the terms to continue.');
          return;
        }
        const res = await signup({ name, email, password, role, phone, city: '' });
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
      <main className="mx-auto max-w-sm px-4 py-14">
        <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 text-center">
          <h1 className="text-lg font-semibold text-[var(--ink)]">Signed in</h1>
          <p className="mt-1 text-xs text-[var(--ink-subtle)]">{currentUser.email}</p>
          <div className="mt-6 flex flex-col gap-2.5">
            <button
              type="button"
              onClick={() => navigate(currentUser.role === 'seller' ? 'seller' : 'buyer')}
              className="h-10 w-full cursor-pointer rounded-full bg-[var(--primary)] text-sm font-medium text-[var(--primary-ink)] hover:bg-[var(--primary-hover)]"
            >
              Continue
            </button>
            <button
              type="button"
              onClick={logout}
              className="h-10 w-full cursor-pointer rounded-full border border-[var(--border-strong)] text-sm font-medium text-[var(--ink)] hover:bg-[var(--surface-alt)]"
            >
              Sign out
            </button>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-sm px-4 py-10 sm:py-14">
      <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 sm:p-7">
        <h1 className="text-center text-[22px] font-semibold tracking-[-0.02em] text-[var(--ink)]">
          {mode === 'login' ? 'Sign in' : 'Create account'}
        </h1>

        <form onSubmit={handleSubmit} className="mt-6 space-y-3.5">
          {mode === 'signup' && (
            <>
              <div>
                <label htmlFor="auth-name" className="text-xs font-medium text-[var(--ink-subtle)]">
                  Full name
                </label>
                <input
                  id="auth-name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your name"
                  className="mt-1 h-10 w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg)] px-3 text-sm text-[var(--ink)]"
                />
              </div>

              <div>
                <label htmlFor="auth-role" className="text-xs font-medium text-[var(--ink-subtle)]">
                  Account type
                </label>
                <select
                  id="auth-role"
                  value={role}
                  onChange={(e) => setRole(e.target.value as UserRole)}
                  className="mt-1 h-10 w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg)] px-3 text-sm text-[var(--ink)]"
                >
                  <option value="both">Buyer &amp; Seller</option>
                  <option value="buyer">Buyer</option>
                  <option value="seller">Seller</option>
                </select>
              </div>
            </>
          )}

          <div>
            <label htmlFor="auth-email" className="text-xs font-medium text-[var(--ink-subtle)]">
              Email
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
              <label htmlFor="auth-phone" className="text-xs font-medium text-[var(--ink-subtle)]">
                Mobile (optional, kept masked)
              </label>
              <input
                id="auth-phone"
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="10-digit mobile"
                className="tabular mt-1 h-10 w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg)] px-3 text-sm text-[var(--ink)]"
              />
            </div>
          )}

          <div>
            <label htmlFor="auth-password" className="text-xs font-medium text-[var(--ink-subtle)]">
              Password
            </label>
            <div className="relative mt-1">
              <input
                id="auth-password"
                type={showPass ? 'text' : 'password'}
                autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={mode === 'signup' ? '8+ characters' : 'Password'}
                className="h-10 w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg)] px-3 pr-10 text-sm text-[var(--ink)]"
              />
              <button
                type="button"
                onClick={() => setShowPass((v) => !v)}
                aria-label={showPass ? 'Hide password' : 'Show password'}
                className="absolute top-1/2 right-2 -translate-y-1/2 cursor-pointer p-1.5 text-[var(--ink-subtle)] hover:text-[var(--ink)]"
              >
                {showPass ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
            {mode === 'signup' && password.length > 0 && (
              <p className="mt-1 text-[11px] text-[var(--ink-subtle)]">
                Strength:{' '}
                <strong
                  className={
                    strength.label === 'Strong'
                      ? 'text-[var(--ink-positive)]'
                      : strength.label === 'Fair' || strength.label === 'Medium' || strength.label === 'Good'
                        ? 'text-[var(--warn-ink)]'
                        : 'text-[var(--danger-ink)]'
                  }
                >
                  {strength.label}
                </strong>{' '}
                — {strength.hint}
              </p>
            )}
          </div>

          {mode === 'signup' && (
            <label className="flex cursor-pointer items-start gap-2 pt-0.5 text-[12px] text-[var(--ink-muted)]">
              <input
                id="auth-terms"
                type="checkbox"
                checked={acceptedTerms}
                onChange={(e) => setAcceptedTerms(e.target.checked)}
                className="mt-0.5 h-4 w-4 accent-[var(--primary)]"
              />
              <span>I accept the neutral listing terms (stored locally in this browser).</span>
            </label>
          )}

          {error && (
            <p className="rounded-xl bg-[var(--danger-bg)] px-3 py-2 text-xs font-medium text-[var(--danger-ink)]">
              {error}
            </p>
          )}

          {loginLockoutSec > 0 && (
            <p className="rounded-xl bg-[var(--warn-bg)] px-3 py-2 text-xs font-medium text-[var(--warn-ink)]">
              Try again in {loginLockoutSec}s.
            </p>
          )}

          <button
            id="auth-submit-btn"
            type="submit"
            disabled={submitting || loginLockoutSec > 0}
            className="h-10 w-full cursor-pointer rounded-full bg-[var(--primary)] text-sm font-medium text-[var(--primary-ink)] transition-colors hover:bg-[var(--primary-hover)] disabled:opacity-50"
          >
            {mode === 'login' ? 'Sign in' : 'Create account'}
          </button>
        </form>

        <p className="mt-5 text-center text-xs text-[var(--ink-subtle)]">
          {mode === 'login' ? 'New here? ' : 'Already have an account? '}
          <button
            id={mode === 'login' ? 'auth-tab-signup' : 'auth-tab-login'}
            type="button"
            onClick={() => {
              setMode(mode === 'login' ? 'signup' : 'login');
              setError('');
            }}
            className="cursor-pointer font-semibold text-[var(--primary)] hover:underline"
          >
            {mode === 'login' ? 'Create account' : 'Sign in'}
          </button>
        </p>

        <div className="mt-5 border-t border-[var(--border)] pt-4 text-center text-xs text-[var(--ink-subtle)]">
          <span>Demo: </span>
          <button
            id="demo-buyer-btn"
            type="button"
            onClick={() => {
              loginDemoBuyer();
              navigate('buyer');
            }}
            className="cursor-pointer font-medium text-[var(--ink)] hover:text-[var(--primary)] hover:underline"
          >
            Buyer
          </button>
          <span className="mx-2">·</span>
          <button
            id="demo-seller-btn"
            type="button"
            onClick={() => {
              loginDemoSeller();
              navigate('seller');
            }}
            className="cursor-pointer font-medium text-[var(--ink)] hover:text-[var(--primary)] hover:underline"
          >
            Seller
          </button>
        </div>
      </div>

      <p className="mt-4 text-center text-[11px] leading-relaxed text-[var(--ink-subtle)]">
        Static build: accounts are hashed (SHA-256) and stored locally in this browser.
      </p>
    </main>
  );
};
