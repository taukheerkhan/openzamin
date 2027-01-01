import React, { useMemo, useState } from 'react';
import {
  ArrowLeftRight,
  BarChart3,
  Calculator,
  ExternalLink,
  Landmark,
  ShieldAlert,
} from 'lucide-react';
import { INDIA_STATES } from '../data/india';
import { useOpenZamin } from '../context/OpenZaminContext';
import type { AreaUnit } from '../types';
import {
  ALL_UNITS,
  SQFT_PER_UNIT,
  UNIT_LABELS,
  convertToSqFt,
  estimateStampDuty,
  formatInrCompact,
  median,
  ratePerSqFt,
} from '../utils/land';
import { sanitizeExternalUrl } from '../utils/security';

export const ToolsPage: React.FC = () => {
  const { listings, setFilters, navigate } = useOpenZamin();

  // Unit converter state
  const [unitValue, setUnitValue] = useState('1200');
  const [sourceUnit, setSourceUnit] = useState<AreaUnit>('sqft');

  const sqFtTotal = useMemo(() => {
    const n = Number(unitValue);
    return Number.isFinite(n) && n >= 0 ? convertToSqFt(n, sourceUnit) : 0;
  }, [unitValue, sourceUnit]);

  // Budget, Stamp Duty & Indicative EMI state
  const [calcState, setCalcState] = useState('Karnataka');
  const [calcPrice, setCalcPrice] = useState('5000000');
  const [downPct, setDownPct] = useState(30);
  const [interestPct, setInterestPct] = useState(9.2);
  const [tenureYears, setTenureYears] = useState(15);

  const calc = useMemo(() => {
    const price = Math.max(0, Number(calcPrice) || 0);
    const duty = estimateStampDuty(calcState, price);
    const downPayment = Math.round((price * downPct) / 100);
    const loanPrincipal = Math.max(0, price - downPayment);
    const r = interestPct / 12 / 100;
    const n = tenureYears * 12;
    const emi =
      loanPrincipal <= 0 || n <= 0
        ? 0
        : r === 0
          ? loanPrincipal / n
          : (loanPrincipal * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1);
    const totalPayable = emi * n;
    const totalInterest = Math.max(0, totalPayable - loanPrincipal);
    return { price, duty, downPayment, loanPrincipal, emi: Math.round(emi), totalInterest: Math.round(totalInterest) };
  }, [calcState, calcPrice, downPct, interestPct, tenureYears]);

  // Locality rate snapshot derived strictly from currently listed plots (zero invented rates)
  const localitySnapshot = useMemo(() => {
    const groups: Record<string, { city: string; state: string; rates: number[] }> = {};
    for (const p of listings) {
      if (p.status !== 'Active') continue;
      const key = `${p.city}__${p.state}`;
      if (!groups[key]) groups[key] = { city: p.city, state: p.state, rates: [] };
      groups[key].rates.push(ratePerSqFt(p));
    }
    return Object.values(groups)
      .map((g) => ({
        city: g.city,
        state: g.state,
        count: g.rates.length,
        medianRate: Math.round(median(g.rates) ?? 0),
        minRate: Math.round(Math.min(...g.rates)),
        maxRate: Math.round(Math.max(...g.rates)),
      }))
      .sort((a, b) => b.medianRate - a.medianRate);
  }, [listings]);

  return (
    <main className="mx-auto max-w-7xl px-4 py-7 sm:px-6 lg:px-8">
      <div className="max-w-2xl">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--primary-soft)] px-2.5 py-0.5 text-[11px] font-bold text-[var(--primary)]">
          Buyer &amp; Seller Toolkit
        </span>
        <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-[var(--ink)] sm:text-3xl">
          Plot Tools &amp; Official Land Record Portals
        </h1>
        <p className="mt-1.5 text-sm text-[var(--ink-muted)]">
          Free utilities inspired by what Indian land buyers actually need — without bank tie-ups,
          paid reports, or fake government statistics.
        </p>
      </div>

      {/* Top Row: Converter + Budget/EMI Calculator */}
      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* 1. Pan-India Area Unit Converter */}
        <section className="soft-card rounded-3xl p-5 sm:p-6">
          <div className="flex items-center gap-2">
            <ArrowLeftRight className="h-5 w-5 text-[var(--primary)]" />
            <h2 className="text-lg font-bold text-[var(--ink)]">Pan-India Area Unit Converter</h2>
          </div>
          <p className="mt-1 text-xs text-[var(--ink-muted)]">
            Convert seamlessly between sq.ft, gaj/sq.yd, gunta, cent, standard pucca bigha, and acre.
          </p>

          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-[1.2fr_1fr]">
            <div>
              <label htmlFor="conv-value" className="text-xs font-semibold text-[var(--ink)]">Enter Area</label>
              <input
                id="conv-value"
                type="number"
                min={0}
                step="any"
                value={unitValue}
                onChange={(e) => setUnitValue(e.target.value)}
                className="tabular mt-1 h-11 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 text-base font-bold text-[var(--ink)]"
              />
            </div>
            <div>
              <label htmlFor="conv-unit" className="text-xs font-semibold text-[var(--ink)]">From Unit</label>
              <select
                id="conv-unit"
                value={sourceUnit}
                onChange={(e) => setSourceUnit(e.target.value as AreaUnit)}
                className="mt-1 h-11 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 text-sm font-semibold text-[var(--ink)]"
              >
                {ALL_UNITS.map((u) => (
                  <option key={u} value={u}>{UNIT_LABELS[u]}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-3">
            {ALL_UNITS.map((u) => {
              const converted = sqFtTotal / SQFT_PER_UNIT[u];
              const display =
                converted >= 100
                  ? Math.round(converted).toLocaleString('en-IN')
                  : converted >= 1
                    ? converted.toFixed(2).replace(/\.00$/, '')
                    : converted.toFixed(4).replace(/0+$/, '').replace(/\.$/, '');
              return (
                <button
                  key={u}
                  type="button"
                  onClick={() => {
                    setUnitValue(display.replace(/,/g, ''));
                    setSourceUnit(u);
                  }}
                  className={`cursor-pointer rounded-xl border p-3 text-left transition-colors ${
                    sourceUnit === u
                      ? 'border-[var(--primary)] bg-[var(--primary-soft)]'
                      : 'border-[var(--border)] bg-[var(--surface-alt)]/70 hover:border-[var(--border-strong)]'
                  }`}
                >
                  <p className="text-[11px] font-semibold uppercase text-[var(--ink-subtle)]">{UNIT_LABELS[u]}</p>
                  <p className="tabular mt-0.5 text-base font-extrabold text-[var(--ink)]">{display || '0'}</p>
                </button>
              );
            })}
          </div>
          <p className="mt-3 text-[11px] text-[var(--ink-subtle)]">
            Note: 1 bigha is shown using standard pucca bigha (27,225 sq.ft). Regional bigha varies in UP, RJ, GJ, WB, MP &amp; Bihar — confirm exact area on your local land record.
          </p>
        </section>

        {/* 2. Indicative Stamp Duty & Budget / EMI Calculator */}
        <section className="soft-card rounded-3xl p-5 sm:p-6">
          <div className="flex items-center gap-2">
            <Calculator className="h-5 w-5 text-[var(--primary)]" />
            <h2 className="text-lg font-bold text-[var(--ink)]">All-In Cost &amp; Plot EMI Estimator</h2>
          </div>
          <p className="mt-1 text-xs text-[var(--ink-muted)]">
            Rough budgeting math only — no bank partnerships, loan offers, or financial advice.
          </p>

          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor="calc-state" className="text-xs font-semibold text-[var(--ink)]">State</label>
              <select
                id="calc-state"
                value={calcState}
                onChange={(e) => setCalcState(e.target.value)}
                className="mt-1 h-10 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 text-sm text-[var(--ink)]"
              >
                {INDIA_STATES.map((s) => (
                  <option key={s.code} value={s.name}>{s.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="calc-price" className="text-xs font-semibold text-[var(--ink)]">Plot Price (₹)</label>
              <input
                id="calc-price"
                type="number"
                min={0}
                value={calcPrice}
                onChange={(e) => setCalcPrice(e.target.value)}
                className="tabular mt-1 h-10 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 text-sm font-bold text-[var(--ink)]"
              />
            </div>
          </div>

          <div className="mt-4 space-y-3 text-xs">
            <div>
              <div className="flex justify-between font-semibold text-[var(--ink)]">
                <span>Down Payment</span>
                <span className="tabular">{downPct}% ({formatInrCompact(calc.downPayment)})</span>
              </div>
              <input
                type="range"
                min={10}
                max={90}
                value={downPct}
                onChange={(e) => setDownPct(Number(e.target.value))}
                className="mt-1 w-full accent-[var(--primary)]"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <div className="flex justify-between font-semibold text-[var(--ink)]">
                  <span>Rate (p.a.)</span>
                  <span className="tabular">{interestPct.toFixed(1)}%</span>
                </div>
                <input
                  type="range"
                  min={7}
                  max={14}
                  step={0.1}
                  value={interestPct}
                  onChange={(e) => setInterestPct(Number(e.target.value))}
                  className="mt-1 w-full accent-[var(--primary)]"
                />
              </div>
              <div>
                <div className="flex justify-between font-semibold text-[var(--ink)]">
                  <span>Tenure</span>
                  <span className="tabular">{tenureYears} yrs</span>
                </div>
                <input
                  type="range"
                  min={3}
                  max={20}
                  value={tenureYears}
                  onChange={(e) => setTenureYears(Number(e.target.value))}
                  className="mt-1 w-full accent-[var(--primary)]"
                />
              </div>
            </div>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
            <div className="rounded-xl bg-[var(--surface-alt)] p-3">
              <p className="text-[10.5px] font-semibold uppercase text-[var(--ink-subtle)]">Duty + Reg.</p>
              <p className="tabular mt-0.5 text-sm font-extrabold text-[var(--ink)]">
                {formatInrCompact(calc.duty.stampDutyInr + calc.duty.registrationInr)}
              </p>
              <p className="text-[10px] text-[var(--ink-muted)]">{calc.duty.stampDutyPct}% + {calc.duty.registrationPct}%</p>
            </div>
            <div className="rounded-xl bg-[var(--surface-alt)] p-3">
              <p className="text-[10.5px] font-semibold uppercase text-[var(--ink-subtle)]">All-In Cost</p>
              <p className="tabular mt-0.5 text-sm font-extrabold text-[var(--ink)]">
                {formatInrCompact(calc.duty.totalEstimatedInr)}
              </p>
              <p className="text-[10px] text-[var(--ink-muted)]">Price + govt est.</p>
            </div>
            <div className="rounded-xl bg-[var(--primary-soft)] p-3">
              <p className="text-[10.5px] font-semibold uppercase text-[var(--primary)]">Est. Monthly EMI</p>
              <p className="tabular mt-0.5 text-sm font-extrabold text-[var(--primary)]">
                {formatInrCompact(calc.emi)}/mo
              </p>
              <p className="text-[10px] text-[var(--primary)]/80">On {formatInrCompact(calc.loanPrincipal)}</p>
            </div>
            <div className="rounded-xl bg-[var(--surface-alt)] p-3">
              <p className="text-[10.5px] font-semibold uppercase text-[var(--ink-subtle)]">Est. Interest</p>
              <p className="tabular mt-0.5 text-sm font-extrabold text-[var(--ink)]">
                {formatInrCompact(calc.totalInterest)}
              </p>
              <p className="text-[10px] text-[var(--ink-muted)]">Over {tenureYears} yrs</p>
            </div>
          </div>
          <p className="mt-3 text-[11px] text-[var(--ink-subtle)]">
            Illustrative calculation only. Actual stamp duty depends on Sub-Registrar circle/guidance rate, buyer gender rebate, and local cess. OpenZamin does not endorse any lender.
          </p>
        </section>
      </div>

      {/* 3. Locality Rate Snapshot (derived strictly from currently listed plots) */}
      <section className="soft-card mt-6 rounded-3xl p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <div className="flex items-center gap-2">
              <BarChart3 className="h-5 w-5 text-[var(--primary)]" />
              <h2 className="text-lg font-bold text-[var(--ink)]">Listed Asking-Rate Snapshot (₹/sq.ft)</h2>
            </div>
            <p className="mt-1 text-xs text-[var(--ink-muted)]">
              Derived live from active listings currently on OpenZamin — not official government circle rates.
            </p>
          </div>
        </div>

        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[560px] border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-[var(--border)] text-[10.5px] font-bold uppercase tracking-wider text-[var(--ink-subtle)]">
                <th className="pb-2.5 pr-3">City / State</th>
                <th className="pb-2.5 px-3">Active Listings</th>
                <th className="pb-2.5 px-3">Median Ask / sq.ft</th>
                <th className="pb-2.5 px-3">Range</th>
                <th className="pb-2.5 pl-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border)]">
              {localitySnapshot.map((row) => (
                <tr key={`${row.city}-${row.state}`} className="hover:bg-[var(--surface-alt)]/40">
                  <td className="py-2.5 pr-3 font-bold text-[var(--ink)]">
                    {row.city}, <span className="font-normal text-[var(--ink-muted)]">{row.state}</span>
                  </td>
                  <td className="tabular py-2.5 px-3 text-[var(--ink-muted)]">{row.count}</td>
                  <td className="tabular py-2.5 px-3 font-extrabold text-[var(--primary)]">
                    ₹{row.medianRate.toLocaleString('en-IN')}
                  </td>
                  <td className="tabular py-2.5 px-3 text-[var(--ink-muted)]">
                    ₹{row.minRate.toLocaleString('en-IN')} – ₹{row.maxRate.toLocaleString('en-IN')}
                  </td>
                  <td className="py-2.5 pl-3 text-right">
                    <button
                      type="button"
                      onClick={() => {
                        setFilters((f) => ({ ...f, state: row.state, city: row.city }));
                        navigate('plots');
                      }}
                      className="cursor-pointer font-bold text-[var(--primary)] hover:underline"
                    >
                      View plots →
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* 4. Official State Land-Record Portals Directory */}
      <section className="mt-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="flex items-center gap-2">
              <Landmark className="h-5 w-5 text-[var(--primary)]" />
              <h2 className="text-lg font-bold text-[var(--ink)]">Official State Land-Record Portals (.gov.in / .nic.in)</h2>
            </div>
            <p className="mt-1 text-xs text-[var(--ink-muted)]">
              Always cross-check title, mutation, and Encumbrance records directly on the official state government website.
            </p>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {INDIA_STATES.map((s) => {
            const safeUrl = sanitizeExternalUrl(s.portalUrl);
            return (
              <div key={s.code} className="soft-card flex flex-col justify-between rounded-2xl p-4">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-sm font-bold text-[var(--ink)]">{s.name}</h3>
                    <span className="rounded-full bg-[var(--surface-alt)] px-2 py-0.5 text-[10px] font-bold text-[var(--ink-subtle)]">
                      {s.code} · {s.region}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-[var(--ink-muted)]">{s.landRecordLabel}</p>
                  <p className="mt-1 text-[11px] font-medium text-[var(--ink-subtle)]">
                    Indicative duty: ~{s.stampDutyPct}% + {s.registrationPct}% reg.
                  </p>
                </div>
                {safeUrl && (
                  <a
                    href={safeUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-3 inline-flex items-center gap-1.5 text-xs font-bold text-[var(--primary)] hover:underline"
                  >
                    <span>{s.portalName}</span>
                    <ExternalLink className="h-3.5 w-3.5 shrink-0" />
                  </a>
                )}
              </div>
            );
          })}
        </div>

        <div className="mt-4 flex items-start gap-2 rounded-xl bg-[var(--surface-alt)] px-4 py-3 text-[11.5px] text-[var(--ink-muted)]">
          <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent-earth)]" />
          <p>
            External portal links open official Indian government sites directly. Availability may
            vary by state network maintenance; OpenZamin is not affiliated with any government agency.
          </p>
        </div>
      </section>
    </main>
  );
};
