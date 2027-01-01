import React from 'react';
import { ShieldAlert } from 'lucide-react';
import { useOpenZamin } from '../context/OpenZaminContext';
import { Logo } from './Logo';

export const Footer: React.FC = () => {
  const { navigate } = useOpenZamin();

  return (
    <footer className="mt-16 border-t border-[var(--border)] bg-[var(--surface)] pb-20 md:pb-0">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-8 md:flex-row md:items-start md:justify-between">
          <div className="max-w-md">
            <Logo />
            <p className="mt-3 text-[13px] leading-relaxed text-[var(--ink-muted)]">
              A free, neutral listing board built exclusively for buying and selling plots and open land
              across India. No brokers calling you after downloads, no forced upgrades, no escrow or
              token handling.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-8 text-[13px] sm:grid-cols-3">
            <div>
              <h3 className="font-bold text-[var(--ink)]">Marketplace</h3>
              <ul className="mt-2.5 space-y-2 text-[var(--ink-muted)]">
                <li>
                  <button type="button" onClick={() => navigate('home')} className="cursor-pointer hover:text-[var(--primary)]">
                    Browse Plots
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => navigate('post')} className="cursor-pointer hover:text-[var(--primary)]">
                    Post a Plot Free
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => navigate('activity')} className="cursor-pointer hover:text-[var(--primary)]">
                    Saved &amp; My Activity
                  </button>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="font-bold text-[var(--ink)]">Safety &amp; Legal</h3>
              <ul className="mt-2.5 space-y-2 text-[var(--ink-muted)]">
                <li>
                  <button type="button" onClick={() => navigate('legal')} className="cursor-pointer hover:text-[var(--primary)]">
                    Intermediary Disclaimer
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => navigate('legal')} className="cursor-pointer hover:text-[var(--primary)]">
                    Pre-Token Buyer Checklist
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => navigate('legal')} className="cursor-pointer hover:text-[var(--primary)]">
                    Grievance Officer
                  </button>
                </li>
              </ul>
            </div>

            <div className="col-span-2 sm:col-span-1">
              <h3 className="font-bold text-[var(--ink)]">Storage Note</h3>
              <p className="mt-2.5 leading-relaxed text-[var(--ink-subtle)]">
                Hosted statically on GitHub Pages. Sample listings are illustrative; new posts, inquiries,
                and reports are saved locally in your browser.
              </p>
            </div>
          </div>
        </div>

        <div className="mt-8 flex items-start gap-2.5 rounded-xl bg-[var(--surface-alt)] px-4 py-3 text-[12px] leading-relaxed text-[var(--ink-muted)]">
          <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent-earth)]" />
          <p>
            <strong className="font-semibold text-[var(--ink)]">Neutral Intermediary Notice:</strong>{' '}
            OpenZamin acts only as a passive online listing interface under the principles of Section 79
            of India’s Information Technology Act, 2000. We do not own, broker, inspect, or legally verify
            any plot, title deed, or seller identity. Every transaction and dispute is strictly between
            buyer and seller. Always inspect original deeds and Encumbrance Certificates with an
            independent advocate before paying any token money.
          </p>
        </div>

        <div className="mt-6 flex flex-col items-start justify-between gap-2 border-t border-[var(--border)] pt-5 text-xs text-[var(--ink-subtle)] sm:flex-row sm:items-center">
          <span>© {new Date().getFullYear()} OpenZamin · Open-source static marketplace</span>
          <span>Zero brokerage · Zero phone-number resale · Pan-India units</span>
        </div>
      </div>
    </footer>
  );
};
