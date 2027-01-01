import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Flag,
  IndianRupee,
  Lock,
  Phone,
  Scale,
  ShieldAlert,
  Trash2,
  X,
} from 'lucide-react';
import { useOpenZamin } from '../context/OpenZaminContext';
import type { ReportReason } from '../types';
import {
  containsPublicPhoneNumber,
  estimateStampDuty,
  formatArea,
  formatInrCompact,
  formatRate,
  getFreshness,
} from '../utils/land';
import { containsPublicEmail, maskPhoneNumber } from '../utils/security';

const REPORT_REASONS: ReportReason[] = [
  'Fake / bait listing',
  'Duplicate posting',
  'Already sold',
  'Broker pretending to be owner',
  'Misleading price or location',
  'Advance fee / scam request',
];

function useEscapeClose(active: boolean, onClose: () => void) {
  useEffect(() => {
    if (!active) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [active, onClose]);
}

export const ContactModal: React.FC = () => {
  const { contactPlotId, closeContact, listings, sendInquiry, currentUser, navigate } = useOpenZamin();
  const plot = listings.find((p) => p.id === contactPlotId) ?? null;

  const [buyerName, setBuyerName] = useState('');
  const [buyerEmail, setBuyerEmail] = useState('');
  const [buyerPhone, setBuyerPhone] = useState('');
  const [buyerCity, setBuyerCity] = useState('');
  const [offerAmount, setOfferAmount] = useState('');
  const [requestedNumber, setRequestedNumber] = useState(true);
  const [preferredSlot, setPreferredSlot] = useState('Weekend AM (9–12)');
  const [contactMethod, setContactMethod] = useState<'In-app slot' | 'Email relay' | 'Callback window'>('Callback window');
  const [message, setMessage] = useState('');
  const [accepted, setAccepted] = useState(false);
  const [error, setError] = useState('');
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);

  useEscapeClose(Boolean(plot), closeContact);

  const activeContactId = plot?.id ?? null;
  useEffect(() => {
    if (activeContactId) {
      setError('');
      setSubmittedRef(null);
      setAccepted(false);
      setBuyerName(currentUser?.name ?? '');
      setBuyerEmail(currentUser?.email ?? '');
      setBuyerCity(currentUser?.city ?? '');
      setBuyerPhone('');
      setOfferAmount('');
      setRequestedNumber(true);
      setMessage('Interested in inspecting the site and reviewing document copies in person.');
    }
  }, [activeContactId, currentUser]);

  if (!plot) return null;

  const numericOffer = Number(offerAmount);
  const validOffer = Number.isFinite(numericOffer) && numericOffer > 0 ? Math.round(numericOffer) : undefined;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!buyerName.trim()) {
      setError('Please enter your name or initials.');
      return;
    }
    if (containsPublicPhoneNumber(message) || containsPublicEmail(message)) {
      setError('For anti-spam privacy, remove phone numbers or emails from the message text. Use the private fields above instead.');
      return;
    }
    if (!accepted) {
      setError('Please acknowledge that OpenZamin is a neutral listing board only.');
      return;
    }
    const res = sendInquiry({
      plotId: plot.id,
      plotTitle: plot.title,
      city: plot.city,
      buyerId: currentUser?.id,
      buyerName: buyerName.trim(),
      buyerEmail: buyerEmail.trim() || undefined,
      buyerPhoneMasked: buyerPhone.trim()
        ? maskPhoneNumber(buyerPhone)
        : currentUser?.phoneMasked || 'Phone hidden',
      buyerCity: buyerCity.trim() || undefined,
      offerAmountInr: validOffer,
      requestedNumber,
      preferredSlot,
      contactMethod,
      message: message.trim(),
      acceptedTerms: true,
    });
    if (!res.ok) {
      setError(res.error);
      return;
    }
    setSubmittedRef(res.entry.id);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-3 backdrop-blur-xs sm:p-4"
      onClick={closeContact}
      role="dialog"
      aria-modal="true"
      aria-labelledby="contact-modal-title"
    >
      <div
        className="animate-modal-rise max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-2xl sm:p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 id="contact-modal-title" className="text-lg font-bold text-[var(--ink)]">
              Request contact / make an offer
            </h2>
            <p className="mt-0.5 text-xs text-[var(--ink-muted)]">
              {plot.city}, {plot.state} · Ask: <strong className="tabular text-[var(--ink)]">{formatInrCompact(plot.priceInr)}</strong> · {plot.sellerName} ({plot.sellerRole})
            </p>
          </div>
          <button
            type="button"
            onClick={closeContact}
            aria-label="Close modal"
            className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-[var(--ink-subtle)] hover:bg-[var(--surface-alt)] hover:text-[var(--ink)]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-3.5 flex items-start gap-2.5 rounded-xl bg-[var(--warn-bg)] px-3.5 py-2.5 text-[11.5px] leading-relaxed text-[var(--warn-ink)]">
          <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" />
          <p>
            <strong>Before paying any token fee:</strong> Never transfer money online before seeing
            original deeds, EC, and land records with an independent advocate.
          </p>
        </div>

        {submittedRef ? (
          <div className="mt-5 rounded-xl bg-[var(--primary-soft)] p-5 text-center">
            <CheckCircle2 className="mx-auto h-9 w-9 text-[var(--primary)]" />
            <h3 className="mt-2.5 text-base font-bold text-[var(--ink)]">
              Request sent to seller ({submittedRef})
            </h3>
            <p className="mt-1.5 text-[12.5px] leading-relaxed text-[var(--ink-muted)]">
              Your interest{validOffer ? ` (${formatInrCompact(validOffer)} offer)` : ''}
              {requestedNumber ? ' and number request' : ''} now appears in the{' '}
              <strong>Seller Hub</strong> right under this plot, and in your{' '}
              <strong>Buyer Hub → Sent Requests</strong>.
            </p>
            <div className="mt-4 flex flex-wrap justify-center gap-2">
              <button
                type="button"
                onClick={() => {
                  closeContact();
                  navigate('seller');
                }}
                className="cursor-pointer rounded-full border border-[var(--primary)] px-4 py-2 text-xs font-bold text-[var(--primary)]"
              >
                View in Seller Hub
              </button>
              <button
                type="button"
                onClick={closeContact}
                className="cursor-pointer rounded-full bg-[var(--primary)] px-5 py-2 text-xs font-semibold text-[var(--primary-ink)]"
              >
                Done
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-4 space-y-3">
            <div className="flex items-center gap-2 rounded-xl bg-[var(--primary-soft)] px-3.5 py-2 text-[11.5px] font-medium text-[var(--primary)]">
              <Lock className="h-3.5 w-3.5 shrink-0" />
              <span>Single-listing privacy lock — only this seller sees your details &amp; offer.</span>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label htmlFor="inq-name" className="text-xs font-semibold text-[var(--ink)]">Your name *</label>
                <input
                  id="inq-name"
                  type="text"
                  value={buyerName}
                  onChange={(e) => setBuyerName(e.target.value)}
                  placeholder="e.g. Rohan Verma"
                  className="mt-1 h-10 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 text-sm text-[var(--ink)]"
                />
              </div>
              <div>
                <label htmlFor="inq-city" className="text-xs font-semibold text-[var(--ink)]">Your city</label>
                <input
                  id="inq-city"
                  type="text"
                  value={buyerCity}
                  onChange={(e) => setBuyerCity(e.target.value)}
                  placeholder="e.g. Bengaluru"
                  className="mt-1 h-10 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 text-sm text-[var(--ink)]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label htmlFor="inq-email" className="text-xs font-semibold text-[var(--ink)]">Email (private to seller)</label>
                <input
                  id="inq-email"
                  type="email"
                  value={buyerEmail}
                  onChange={(e) => setBuyerEmail(e.target.value)}
                  placeholder="you@example.in"
                  className="mt-1 h-10 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 text-sm text-[var(--ink)]"
                />
              </div>
              <div>
                <label htmlFor="inq-phone" className="text-xs font-semibold text-[var(--ink)]">Mobile (stored masked)</label>
                <input
                  id="inq-phone"
                  type="tel"
                  value={buyerPhone}
                  onChange={(e) => setBuyerPhone(e.target.value)}
                  placeholder={currentUser?.phoneMasked ? `Saved: ${currentUser.phoneMasked}` : '10-digit optional'}
                  className="tabular mt-1 h-10 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 text-sm text-[var(--ink)]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-[1.2fr_1fr]">
              <div>
                <label htmlFor="inq-offer" className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--ink)]">
                  <IndianRupee className="h-3 w-3 text-[var(--primary)]" /> Your Offer Amount (₹, optional)
                </label>
                <input
                  id="inq-offer"
                  type="number"
                  min={10000}
                  value={offerAmount}
                  onChange={(e) => setOfferAmount(e.target.value)}
                  placeholder={`Ask: ${plot.priceInr}`}
                  className="tabular mt-1 h-10 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 text-sm text-[var(--ink)]"
                />
                {validOffer && (
                  <p className="mt-1 text-[11px] font-semibold text-[var(--primary)]">
                    {formatInrCompact(validOffer)} (
                    {validOffer >= plot.priceInr ? '+' : ''}
                    {Math.round(((validOffer - plot.priceInr) / plot.priceInr) * 100)}% vs asking)
                  </p>
                )}
              </div>
              <div className="flex items-end pb-1">
                <label className="flex w-full cursor-pointer items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface-alt)]/70 px-3 py-2.5 text-xs font-semibold text-[var(--ink)]">
                  <input
                    id="inq-req-number"
                    type="checkbox"
                    checked={requestedNumber}
                    onChange={(e) => setRequestedNumber(e.target.checked)}
                    className="h-4 w-4 accent-[var(--primary)]"
                  />
                  <Phone className="h-3.5 w-3.5 text-[var(--primary)]" />
                  <span>Request seller’s number</span>
                </label>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label htmlFor="inq-method" className="text-xs font-semibold text-[var(--ink)]">Contact mode</label>
                <select
                  id="inq-method"
                  value={contactMethod}
                  onChange={(e) => setContactMethod(e.target.value as typeof contactMethod)}
                  className="mt-1 h-10 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 pr-7 text-sm text-[var(--ink)]"
                >
                  <option>Callback window</option>
                  <option>In-app slot</option>
                  <option>Email relay</option>
                </select>
              </div>
              <div>
                <label htmlFor="inq-slot" className="text-xs font-semibold text-[var(--ink)]">Preferred visit window</label>
                <select
                  id="inq-slot"
                  value={preferredSlot}
                  onChange={(e) => setPreferredSlot(e.target.value)}
                  className="mt-1 h-10 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 pr-7 text-sm text-[var(--ink)]"
                >
                  <option>Weekend AM (9–12)</option>
                  <option>Weekend PM (2–5)</option>
                  <option>Weekday Eve (5–7)</option>
                  <option>Video tour first</option>
                </select>
              </div>
            </div>

            <div>
              <label htmlFor="inq-message" className="text-xs font-semibold text-[var(--ink)]">
                Message (no phone/email in text)
              </label>
              <textarea
                id="inq-message"
                rows={2}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                className="mt-1 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3 text-sm text-[var(--ink)]"
              />
            </div>

            <label className="flex cursor-pointer items-start gap-2.5 text-[11.5px] leading-relaxed text-[var(--ink-muted)]">
              <input
                id="inq-accept"
                type="checkbox"
                checked={accepted}
                onChange={(e) => setAccepted(e.target.checked)}
                className="mt-0.5 h-4 w-4 accent-[var(--primary)]"
              />
              <span>
                I understand OpenZamin is only a neutral listing board, does not verify plot titles or
                hold payments, and any deal is strictly between me and the seller.
              </span>
            </label>

            {error && (
              <p className="rounded-lg bg-[var(--danger-bg)] px-3 py-2 text-xs font-semibold text-[var(--danger-ink)]">
                {error}
              </p>
            )}

            <div className="flex items-center justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={closeContact}
                className="cursor-pointer rounded-full border border-[var(--border)] px-4 py-2 text-xs font-semibold text-[var(--ink-muted)] hover:bg-[var(--surface-alt)]"
              >
                Cancel
              </button>
              <button
                id="inq-submit-btn"
                type="submit"
                className="cursor-pointer rounded-full bg-[var(--primary)] px-5 py-2 text-xs font-bold text-[var(--primary-ink)] hover:bg-[var(--primary-hover)]"
              >
                Send request
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};

export const ReportModal: React.FC = () => {
  const { reportPlotId, closeReport, listings, submitReport } = useOpenZamin();
  const plot = listings.find((p) => p.id === reportPlotId) ?? null;

  const [reason, setReason] = useState<ReportReason>('Fake / bait listing');
  const [note, setNote] = useState('');
  const [doneRef, setDoneRef] = useState<string | null>(null);
  const [error, setError] = useState('');

  useEscapeClose(Boolean(plot), closeReport);

  const activeReportId = plot?.id ?? null;
  useEffect(() => {
    if (activeReportId) {
      setDoneRef(null);
      setNote('');
      setError('');
      setReason('Fake / bait listing');
    }
  }, [activeReportId]);

  if (!plot) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const res = submitReport(plot.id, reason, note);
    if (!res.ok) {
      setError(res.error);
      return;
    }
    setDoneRef(res.entry.id);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs"
      onClick={closeReport}
      role="dialog"
      aria-modal="true"
      aria-labelledby="report-modal-title"
    >
      <div
        className="animate-modal-rise w-full max-w-md rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-2xl sm:p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2">
            <Flag className="h-4.5 w-4.5 text-[var(--danger-ink)]" />
            <h2 id="report-modal-title" className="text-lg font-bold text-[var(--ink)]">
              Report this listing
            </h2>
          </div>
          <button
            type="button"
            onClick={closeReport}
            aria-label="Close modal"
            className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-[var(--ink-subtle)] hover:bg-[var(--surface-alt)]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <p className="mt-1 truncate text-xs text-[var(--ink-muted)]">{plot.title}</p>

        {doneRef ? (
          <div className="mt-4 rounded-xl bg-[var(--surface-alt)] p-4 text-center">
            <AlertTriangle className="mx-auto h-7 w-7 text-[var(--accent-earth)]" />
            <p className="mt-2 text-sm font-bold text-[var(--ink)]">
              Report logged ({doneRef})
            </p>
            <p className="mt-1 text-xs text-[var(--ink-muted)]">
              Listings auto-hide after 3 community flags. View status in Buyer Hub → Account &amp; Backup.
            </p>
            <button
              type="button"
              onClick={closeReport}
              className="mt-4 cursor-pointer rounded-full bg-[var(--primary)] px-5 py-2 text-xs font-semibold text-[var(--primary-ink)]"
            >
              Close
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-4 space-y-3">
            <div>
              <label htmlFor="report-reason" className="text-xs font-semibold text-[var(--ink)]">
                What’s the issue?
              </label>
              <select
                id="report-reason"
                value={reason}
                onChange={(e) => setReason(e.target.value as ReportReason)}
                className="mt-1 h-10 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 text-sm text-[var(--ink)]"
              >
                {REPORT_REASONS.map((r) => (
                  <option key={r} value={r}>
                    {r}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="report-note" className="text-xs font-semibold text-[var(--ink)]">
                Details (optional)
              </label>
              <textarea
                id="report-note"
                rows={3}
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Share what looked inaccurate, e.g. wrong survey no. or asking advance fee..."
                className="mt-1 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3 text-sm text-[var(--ink)] placeholder:text-[var(--ink-subtle)]"
              />
            </div>
            {error && (
              <p className="rounded-lg bg-[var(--danger-bg)] px-3 py-2 text-xs font-semibold text-[var(--danger-ink)]">
                {error}
              </p>
            )}
            <p className="text-[11px] text-[var(--ink-subtle)]">
              Current community flags on this plot: {plot.reportCount}/3 (auto-hides at 3).
            </p>
            <div className="flex justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={closeReport}
                className="cursor-pointer rounded-full border border-[var(--border)] px-4 py-2 text-xs font-semibold text-[var(--ink-muted)]"
              >
                Cancel
              </button>
              <button
                id="report-submit-btn"
                type="submit"
                className="cursor-pointer rounded-full bg-[var(--danger-ink)] px-5 py-2 text-xs font-semibold text-white hover:opacity-90"
              >
                Submit report
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};

export const CompareModal: React.FC = () => {
  const { compareOpen, setCompareOpen, compareIds, listings, toggleCompare, clearCompare, displayUnit, navigate } =
    useOpenZamin();

  useEscapeClose(compareOpen, () => setCompareOpen(false));

  if (!compareOpen) return null;

  const selected = compareIds
    .map((id) => listings.find((p) => p.id === id))
    .filter((p): p is NonNullable<typeof p> => Boolean(p));

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-3 backdrop-blur-xs sm:p-4"
      onClick={() => setCompareOpen(false)}
      role="dialog"
      aria-modal="true"
      aria-labelledby="compare-modal-title"
    >
      <div
        className="animate-modal-rise max-h-[90vh] w-full max-w-4xl overflow-auto rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-2xl sm:p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Scale className="h-5 w-5 text-[var(--primary)]" />
            <h2 id="compare-modal-title" className="text-lg font-bold text-[var(--ink)]">
              Side-by-side plot comparison
            </h2>
          </div>
          <div className="flex items-center gap-2">
            {selected.length > 0 && (
              <button
                type="button"
                onClick={clearCompare}
                className="cursor-pointer rounded-full border border-[var(--border)] px-3 py-1.5 text-xs font-semibold text-[var(--ink-muted)] hover:bg-[var(--surface-alt)]"
              >
                Clear all
              </button>
            )}
            <button
              type="button"
              onClick={() => setCompareOpen(false)}
              aria-label="Close comparison"
              className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-[var(--ink-subtle)] hover:bg-[var(--surface-alt)]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {selected.length === 0 ? (
          <p className="py-12 text-center text-sm text-[var(--ink-muted)]">
            Add up to 3 plots using the “Compare” button on any card.
          </p>
        ) : (
          <div className="mt-5 overflow-x-auto">
            <table className="w-full min-w-[600px] border-collapse text-left text-[13px]">
              <thead>
                <tr className="border-b border-[var(--border)]">
                  <th className="w-40 pb-3 pr-3 text-xs font-semibold uppercase tracking-wide text-[var(--ink-subtle)]">
                    Spec
                  </th>
                  {selected.map((p) => (
                    <th key={p.id} className="px-3 pb-3 align-top">
                      <div className="relative">
                        <img
                          src={p.images[0]}
                          alt={p.title}
                          className="h-24 w-full rounded-xl object-cover"
                        />
                        <button
                          type="button"
                          onClick={() => toggleCompare(p.id)}
                          aria-label={`Remove ${p.title}`}
                          className="absolute top-1.5 right-1.5 inline-flex h-6 w-6 cursor-pointer items-center justify-center rounded-full bg-black/70 text-white"
                        >
                          <Trash2 className="h-3 w-3" />
                        </button>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setCompareOpen(false);
                          navigate('plot', p.id);
                        }}
                        className="mt-2 line-clamp-2 cursor-pointer text-left text-[13px] font-bold text-[var(--ink)] hover:text-[var(--primary)]"
                      >
                        {p.title}
                      </button>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border)]">
                {[
                  { label: 'Location', render: (p: typeof selected[0]) => `${p.city}, ${p.state}` },
                  { label: 'Asking Price', render: (p: typeof selected[0]) => <span className="tabular font-bold">{formatInrCompact(p.priceInr)}</span> },
                  { label: 'Rate', render: (p: typeof selected[0]) => <span className="tabular font-semibold text-[var(--primary)]">{formatRate(p.priceInr, p.areaSqFt, displayUnit)}</span> },
                  { label: 'Area', render: (p: typeof selected[0]) => <span className="tabular">{formatArea(p.areaSqFt, displayUnit)}</span> },
                  { label: 'Dimensions', render: (p: typeof selected[0]) => <span className="tabular">{p.dimensions}</span> },
                  { label: 'Road & Facing', render: (p: typeof selected[0]) => `${p.roadWidthFt} ft · ${p.facing}${p.cornerPlot ? ' · Corner' : ''}` },
                  { label: 'Seller Role', render: (p: typeof selected[0]) => p.sellerRole },
                  { label: 'Boundary Wall', render: (p: typeof selected[0]) => (p.boundaryWall ? 'Yes' : 'No') },
                  { label: 'Land Records (self-declared)', render: (p: typeof selected[0]) => `Deed: ${p.docs.titleDeedAvailable} · EC: ${p.docs.encumbranceCert} · Conv: ${p.docs.landUseConverted}` },
                  { label: 'Est. Total w/ Duty', render: (p: typeof selected[0]) => <span className="tabular font-semibold">{formatInrCompact(estimateStampDuty(p.state, p.priceInr).totalEstimatedInr)}</span> },
                  { label: 'Freshness', render: (p: typeof selected[0]) => getFreshness(p.lastConfirmedAt).label },
                ].map((row) => (
                  <tr key={row.label}>
                    <td className="py-2.5 pr-3 text-xs font-semibold text-[var(--ink-subtle)]">{row.label}</td>
                    {selected.map((p) => (
                      <td key={p.id} className="px-3 py-2.5 text-[var(--ink)]">
                        {row.render(p)}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="mt-4 text-[11px] text-[var(--ink-subtle)]">
              All document statuses and prices are self-declared by sellers. Stamp duty estimates are indicative only.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};
