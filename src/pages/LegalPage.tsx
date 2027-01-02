import React, { useState } from 'react';
import {
  CheckCircle2,
  FileWarning,
  Lock,
  Scale,
  ShieldCheck,
} from 'lucide-react';
import { useOpenZamin } from '../context/OpenZaminContext';
import type { GrievanceEntry } from '../types';

export const LegalPage: React.FC = () => {
  const { grievances, submitGrievance } = useOpenZamin();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [plotId, setPlotId] = useState('');
  const [category, setCategory] = useState<GrievanceEntry['category']>('Takedown Request');
  const [details, setDetails] = useState('');
  const [lastRef, setLastRef] = useState<string | null>(null);
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !details.trim()) {
      setError('Please enter your name, email, and grievance details.');
      return;
    }
    setError('');
    const res = submitGrievance({
      name: name.trim(),
      email: email.trim(),
      plotId: plotId.trim() || undefined,
      category,
      details: details.trim(),
    });
    if (!res.ok) {
      setError(res.error);
      return;
    }
    setLastRef(res.entry.id);
    setName('');
    setEmail('');
    setPlotId('');
    setDetails('');
  };

  return (
    <main className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight text-[var(--ink)] sm:text-3xl">
          Safety, Intermediary Terms &amp; Grievance Redressal
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-[var(--ink-muted)]">
          OpenZamin is built to keep property &amp; land discovery open and direct — without brokerage, escrow, or
          platform-level legal endorsement. Every transaction happens strictly between buyer and seller.
        </p>
      </div>

      {/* Notice */}
      <div className="mt-5 flex items-start gap-2.5 rounded-2xl border border-[var(--border-strong)] bg-[var(--warn-bg)] p-4 text-xs leading-relaxed text-[var(--warn-ink)]">
        <FileWarning className="mt-0.5 h-4 w-4 shrink-0" />
        <p>
          <strong>Important notice for site operators:</strong> The policies below are product-level
          risk-reduction templates aligned with India’s IT Act, 2000 §79 and IT (Intermediary Guidelines)
          Rules, 2021. They are <strong>not formal legal advice</strong> — have an Indian advocate
          review and insert your real Resident Grievance Officer name, postal address, and email before
          commercial launch.
        </p>
      </div>

      <div className="mt-6 space-y-5">
        <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-6">
          <div className="flex items-center gap-2">
            <Scale className="h-5 w-5 text-[var(--primary)]" />
            <h2 className="text-base font-bold text-[var(--ink)]">
              1. Passive Intermediary Disclaimer (IT Act §79)
            </h2>
          </div>
          <ul className="mt-3 list-disc space-y-1.5 pl-5 text-[13.5px] leading-relaxed text-[var(--ink-muted)]">
            <li>OpenZamin is solely a neutral listing interface where third-party users post properties and open land.</li>
            <li>We do <strong>not</strong> act as a real-estate agent, broker, promoter, escrow holder, or legal verifier.</li>
            <li>Labels such as “Title deed available”, “EC ready”, or “NA converted” are <strong>100% self-declared by the seller</strong> and are never endorsed or guaranteed by OpenZamin.</li>
            <li>We do not collect token amounts, booking fees, commissions, or visit charges. Any dispute, title defect, double sale, boundary issue, or payment loss is strictly between buyer and seller.</li>
          </ul>
        </section>

        <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-6">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-5 w-5 text-[var(--primary)]" />
            <h2 className="text-base font-bold text-[var(--ink)]">
              2. Mandatory Buyer Pre-Token Checklist (India)
            </h2>
          </div>
          <ol className="mt-3 list-decimal space-y-1.5 pl-5 text-[13.5px] leading-relaxed text-[var(--ink-muted)]">
            <li><strong>Never pay advance / visit fees online</strong> before meeting the owner and inspecting originals.</li>
            <li><strong>Title chain (last 30 years):</strong> Verify unbroken sale deeds back to the original grantee/allottee.</li>
            <li><strong>Encumbrance Certificate (EC):</strong> Pull directly from your state IGRS portal to check loans, mortgages, or double sales.</li>
            <li><strong>Land records &amp; mutation:</strong> Check <em>Bhoomi/e-Khata</em> (KA), <em>7/12 Utara</em> (MH/GJ), <em>Patta/Chitta</em> (TN), <em>Dharani/Bhu Bharati</em> (TS), <em>Khatauni</em> (UP/MP), <em>Jamabandi</em> (RJ/HR), or <em>Porcha</em> (WB).</li>
            <li><strong>Conversion &amp; layout sanction:</strong> Confirm NA / DC conversion order, town-planning sanction, and RERA number where applicable.</li>
            <li><strong>Physical survey &amp; road access:</strong> Measure boundaries on ground and verify legal right-of-way road width.</li>
            <li><strong>Seller identity &amp; legal heirs:</strong> Match Aadhaar/PAN with deed name; if POA is used, verify it is registered and active.</li>
            <li><strong>Independent advocate:</strong> Always hire your own lawyer — never rely solely on a seller-provided opinion.</li>
          </ol>
        </section>

        <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-6">
          <div className="flex items-center gap-2">
            <Lock className="h-5 w-5 text-[var(--primary)]" />
            <h2 className="text-base font-bold text-[var(--ink)]">
              3. Privacy, Security Architecture &amp; Static-Hosting Limits
            </h2>
          </div>
          <ul className="mt-3 list-disc space-y-1.5 pl-5 text-[13.5px] leading-relaxed text-[var(--ink-muted)]">
            <li><strong>What is active in this browser build:</strong> Content Security Policy (CSP), <code className="font-mono text-xs">no-referrer</code> meta policy, Web Crypto salted SHA-256 password hashing, 5-attempt login lockout (30s), masked phone previews, phone/email leak blocking inside public text, MIME + 3 MB image upload checks, formula-safe CSV exports, and action rate limits.</li>
            <li><strong>Honest static-hosting limitation:</strong> Because this site is deployed statically on GitHub Pages, there is no backend database, server-side session token, SMS OTP, or multi-user access control. Data stays in your own browser’s <code className="font-mono text-xs">localStorage</code>. Before real-money public launch, connect an HTTPS API with server auth, database row-level security, KYC/OTP, and legal counsel review.</li>
            <li><strong>Data control (DPDP Act principles):</strong> Export, import, reset, or delete your local account anytime under <strong>Saved → Account &amp; Backup</strong>.</li>
          </ul>
        </section>

        {/* Grievance Officer */}
        <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-6">
          <h2 className="text-base font-bold text-[var(--ink)]">
            4. Grievance Officer &amp; Notice-and-Takedown (IT Rules, 2021)
          </h2>
          <p className="mt-1 text-[13px] text-[var(--ink-muted)]">
            In line with Rule 3(2) of the IT (Intermediary Guidelines) Rules, 2021, grievances are
            designed to be acknowledged within <strong>24 hours</strong> and acted upon within{' '}
            <strong>15 days</strong> (24–72 hours for impersonation/court-ordered takedowns).
          </p>

          <div className="mt-3 rounded-xl bg-[var(--surface-alt)] p-3.5 text-xs text-[var(--ink)]">
            <p><strong>Designated Resident Grievance Officer:</strong> [Insert Officer Name before commercial launch]</p>
            <p className="mt-1"><strong>Email:</strong> grievance@openzamin.example (configure real inbox when deploying custom domain)</p>
            <p className="mt-1"><strong>Response SLA:</strong> 24-hour acknowledgment · 15-day resolution</p>
          </div>

          {lastRef && (
            <div className="mt-4 flex items-center gap-2 rounded-xl bg-[var(--primary-soft)] px-4 py-3 text-xs font-semibold text-[var(--primary)]">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              <span>Grievance logged with reference <strong>{lastRef}</strong> (stored locally in this demo).</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor="grv-name" className="text-xs font-semibold text-[var(--ink)]">
                Your name *
              </label>
              <input
                id="grv-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="mt-1 h-10 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 text-sm text-[var(--ink)]"
              />
            </div>
            <div>
              <label htmlFor="grv-email" className="text-xs font-semibold text-[var(--ink)]">
                Email *
              </label>
              <input
                id="grv-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="mt-1 h-10 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 text-sm text-[var(--ink)]"
              />
            </div>
            <div>
              <label htmlFor="grv-cat" className="text-xs font-semibold text-[var(--ink)]">
                Category
              </label>
              <select
                id="grv-cat"
                value={category}
                onChange={(e) => setCategory(e.target.value as GrievanceEntry['category'])}
                className="mt-1 h-10 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 text-sm text-[var(--ink)]"
              >
                <option>Takedown Request</option>
                <option>Impersonation / Fraud</option>
                <option>Privacy / Data Removal</option>
                <option>General Feedback</option>
              </select>
            </div>
            <div>
              <label htmlFor="grv-plot" className="text-xs font-semibold text-[var(--ink)]">
                Listing ID (optional)
              </label>
              <input
                id="grv-plot"
                type="text"
                value={plotId}
                onChange={(e) => setPlotId(e.target.value)}
                placeholder="e.g. oz-blr-103"
                className="mt-1 h-10 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 text-sm text-[var(--ink)]"
              />
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="grv-details" className="text-xs font-semibold text-[var(--ink)]">
                Details *
              </label>
              <textarea
                id="grv-details"
                rows={3}
                value={details}
                onChange={(e) => setDetails(e.target.value)}
                placeholder="Explain the issue or takedown request..."
                className="mt-1 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3 text-sm text-[var(--ink)]"
              />
            </div>
            {error && (
              <p className="sm:col-span-2 rounded-lg bg-[var(--danger-bg)] px-3 py-2 text-xs font-semibold text-[var(--danger-ink)]">
                {error}
              </p>
            )}
            <div className="sm:col-span-2 flex justify-end">
              <button
                type="submit"
                className="cursor-pointer rounded-full bg-[var(--primary)] px-5 py-2 text-xs font-semibold text-[var(--primary-ink)] hover:bg-[var(--primary-hover)]"
              >
                Log grievance ticket
              </button>
            </div>
          </form>

          {grievances.length > 0 && (
            <div className="mt-5 border-t border-[var(--border)] pt-4">
              <h3 className="text-xs font-bold uppercase tracking-wide text-[var(--ink-subtle)]">
                Your logged tickets ({grievances.length})
              </h3>
              <ul className="mt-2 space-y-2 text-xs">
                {grievances.map((g) => (
                  <li key={g.id} className="flex flex-wrap justify-between gap-2 rounded-lg bg-[var(--surface-alt)] px-3 py-2">
                    <span className="font-semibold text-[var(--ink)]">{g.id} · {g.category}</span>
                    <span className="text-[var(--ink-muted)]">Ack due: {new Date(g.ackDueAt).toLocaleString('en-IN')}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </section>
      </div>
    </main>
  );
};
