import React from 'react';
import { useOpenZamin } from '../context/OpenZaminContext';
import { Logo } from './Logo';

export const Footer: React.FC = () => {
  const { navigate } = useOpenZamin();

  return (
    <footer className="border-t border-[var(--border)] bg-[var(--band)]">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-[1.4fr_repeat(3,1fr)]">
          <div className="max-w-sm">
            <Logo size="sm" />
            <p className="mt-3 text-[12.5px] leading-relaxed text-[var(--ink-subtle)]">
              A calm, direct marketplace exclusively for plots and open land across India. Zero
              brokerage, zero forced upgrades, and masked phone requests.
            </p>
          </div>

          <div className="text-[12.5px]">
            <h3 className="font-semibold text-[var(--ink)]">Explore</h3>
            <ul className="mt-3 space-y-2.5 text-[var(--ink-subtle)]">
              <li>
                <button type="button" onClick={() => navigate('home')} className="cursor-pointer hover:text-[var(--ink)]">
                  All Plots
                </button>
              </li>
              <li>
                <button type="button" onClick={() => navigate('post')} className="cursor-pointer hover:text-[var(--ink)]">
                  Post a Plot Free
                </button>
              </li>
              <li>
                <button type="button" onClick={() => navigate('tools')} className="cursor-pointer hover:text-[var(--ink)]">
                  Converters &amp; Portals
                </button>
              </li>
            </ul>
          </div>

          <div className="text-[12.5px]">
            <h3 className="font-semibold text-[var(--ink)]">Account</h3>
            <ul className="mt-3 space-y-2.5 text-[var(--ink-subtle)]">
              <li>
                <button type="button" onClick={() => navigate('buyer')} className="cursor-pointer hover:text-[var(--ink)]">
                  Saved Plots &amp; Alerts
                </button>
              </li>
              <li>
                <button type="button" onClick={() => navigate('seller')} className="cursor-pointer hover:text-[var(--ink)]">
                  My Listings &amp; Enquiries
                </button>
              </li>
              <li>
                <button type="button" onClick={() => navigate('buyer-login')} className="cursor-pointer hover:text-[var(--ink)]">
                  Buyer Login
                </button>
              </li>
              <li>
                <button type="button" onClick={() => navigate('seller-login')} className="cursor-pointer hover:text-[var(--ink)]">
                  Seller Login
                </button>
              </li>
            </ul>
          </div>

          <div className="text-[12.5px]">
            <h3 className="font-semibold text-[var(--ink)]">Trust &amp; Legal</h3>
            <ul className="mt-3 space-y-2.5 text-[var(--ink-subtle)]">
              <li>
                <button type="button" onClick={() => navigate('legal')} className="cursor-pointer hover:text-[var(--ink)]">
                  Intermediary Terms
                </button>
              </li>
              <li>
                <button type="button" onClick={() => navigate('legal')} className="cursor-pointer hover:text-[var(--ink)]">
                  Security &amp; Storage Limits
                </button>
              </li>
              <li>
                <button type="button" onClick={() => navigate('legal')} className="cursor-pointer hover:text-[var(--ink)]">
                  Grievance Officer
                </button>
              </li>
            </ul>
          </div>
        </div>

        <p className="mt-10 border-t border-[var(--border)] pt-6 text-[11.5px] leading-relaxed text-[var(--ink-subtle)]">
          OpenZamin acts solely as a passive listing interface under the principles of Section 79 of
          India’s IT Act, 2000. We do not own, broker, inspect, or legally verify any plot or title
          deed. All document fields are self-declared by sellers. Static GitHub Pages edition stores
          accounts, new listings, and enquiries locally in your browser.
        </p>

        <div className="mt-4 flex flex-col items-start justify-between gap-1 text-[11.5px] text-[var(--ink-subtle)] sm:flex-row sm:items-center">
          <span>© {new Date().getFullYear()} OpenZamin · Plots &amp; Land across India</span>
          <span>Zero brokerage · Direct owner contact</span>
        </div>
      </div>
    </footer>
  );
};
