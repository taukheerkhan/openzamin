import React, { useMemo, useState } from 'react';
import {
  Ban,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Download,
  Edit3,
  Lock,
  MapPin,
  MoreHorizontal,
  PauseCircle,
  Phone,
  PlayCircle,
  Plus,
  RefreshCw,
  Trash2,
  X,
} from 'lucide-react';
import { DEMO_SELLER_ID } from '../data/seedPlots';
import { useOpenZamin } from '../context/OpenZaminContext';
import type { FacingDirection, Inquiry, InquirySellerStatus, PlotListing } from '../types';
import { formatArea, formatInrCompact, formatRate, getFreshness } from '../utils/land';
import { downloadCsv } from '../utils/security';

const STATUS_META: Record<InquirySellerStatus, { label: string; bg: string; text: string }> = {
  Pending: { label: 'New', bg: 'bg-amber-500/12', text: 'text-[var(--warn-ink)]' },
  Approved: { label: 'Approved', bg: 'bg-blue-500/12', text: 'text-[var(--info-ink)]' },
  'Number Shared': { label: 'Number shared', bg: 'bg-[var(--primary-soft)]', text: 'text-[var(--primary)]' },
  Contacted: { label: 'Contacted', bg: 'bg-[var(--primary-soft)]', text: 'text-[var(--primary)]' },
  Declined: { label: 'Declined', bg: 'bg-rose-500/12', text: 'text-[var(--danger-ink)]' },
};

type LeadFilter = 'all' | 'pending' | 'number';

const EditListingModal: React.FC<{
  plot: PlotListing;
  onClose: () => void;
  onSave: (
    patch: Partial<
      Pick<PlotListing, 'title' | 'priceInr' | 'negotiable' | 'dimensions' | 'roadWidthFt' | 'facing' | 'description'>
    >,
  ) => void;
}> = ({ plot, onClose, onSave }) => {
  const [title, setTitle] = useState(plot.title);
  const [priceInr, setPriceInr] = useState(String(plot.priceInr));
  const [negotiable, setNegotiable] = useState(plot.negotiable);
  const [dimensions, setDimensions] = useState(plot.dimensions);
  const [roadWidthFt, setRoadWidthFt] = useState(String(plot.roadWidthFt));
  const [facing, setFacing] = useState<FacingDirection>(plot.facing);
  const [description, setDescription] = useState(plot.description);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const numericPrice = Math.max(10000, Number(priceInr) || plot.priceInr);
    onSave({
      title,
      priceInr: numericPrice,
      negotiable,
      dimensions,
      roadWidthFt: Math.max(8, Number(roadWidthFt) || plot.roadWidthFt),
      facing,
      description,
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="edit-listing-title"
    >
      <div
        className="animate-modal-rise max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-3">
          <h2 id="edit-listing-title" className="text-lg font-semibold text-[var(--ink)]">
            Edit listing
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close edit modal"
            className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-[var(--ink-subtle)] hover:bg-[var(--surface-alt)]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSave} className="mt-5 space-y-4">
          <div>
            <label htmlFor="edit-title" className="text-xs font-medium text-[var(--ink-subtle)]">Headline</label>
            <input
              id="edit-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="mt-1 h-10 w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg)] px-3 text-sm text-[var(--ink)]"
            />
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor="edit-price" className="text-xs font-medium text-[var(--ink-subtle)]">Asking Price (₹)</label>
              <input
                id="edit-price"
                type="number"
                value={priceInr}
                onChange={(e) => setPriceInr(e.target.value)}
                className="tabular mt-1 h-10 w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg)] px-3 text-sm text-[var(--ink)]"
              />
            </div>
            <div>
              <label htmlFor="edit-dims" className="text-xs font-medium text-[var(--ink-subtle)]">Dimensions</label>
              <input
                id="edit-dims"
                type="text"
                value={dimensions}
                onChange={(e) => setDimensions(e.target.value)}
                className="mt-1 h-10 w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg)] px-3 text-sm text-[var(--ink)]"
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="edit-road" className="text-xs font-medium text-[var(--ink-subtle)]">Road Width (ft)</label>
              <input
                id="edit-road"
                type="number"
                value={roadWidthFt}
                onChange={(e) => setRoadWidthFt(e.target.value)}
                className="tabular mt-1 h-10 w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg)] px-3 text-sm text-[var(--ink)]"
              />
            </div>
            <div>
              <label htmlFor="edit-facing" className="text-xs font-medium text-[var(--ink-subtle)]">Facing</label>
              <select
                id="edit-facing"
                value={facing}
                onChange={(e) => setFacing(e.target.value as FacingDirection)}
                className="mt-1 h-10 w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg)] px-3 text-sm text-[var(--ink)]"
              >
                {['East', 'North', 'North-East', 'West', 'South', 'North-West', 'South-East', 'South-West'].map((d) => (
                  <option key={d} value={d}>{d}</option>
                ))}
              </select>
            </div>
          </div>
          <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-[var(--ink)]">
            <input
              type="checkbox"
              checked={negotiable}
              onChange={(e) => setNegotiable(e.target.checked)}
              className="h-4 w-4 accent-[var(--primary)]"
            />
            <span>Price negotiable</span>
          </label>
          <div>
            <label htmlFor="edit-desc" className="text-xs font-medium text-[var(--ink-subtle)]">Description</label>
            <textarea
              id="edit-desc"
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="mt-1 w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg)] p-3 text-sm text-[var(--ink)]"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="h-9 cursor-pointer rounded-full border border-[var(--border-strong)] px-4 text-xs font-medium text-[var(--ink-muted)]"
            >
              Cancel
            </button>
            <button
              id="edit-save-btn"
              type="submit"
              className="h-9 cursor-pointer rounded-full bg-[var(--primary)] px-5 text-xs font-semibold text-[var(--primary-ink)]"
            >
              Save changes
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export const SellerDashboardPage: React.FC = () => {
  const {
    listings,
    inquiries,
    blockedBuyers,
    currentUser,
    displayUnit,
    navigate,
    updateListing,
    refreshListingFreshness,
    togglePauseInquiries,
    toggleSoldStatus,
    deleteListing,
    respondToInquiry,
    blockBuyer,
    unblockBuyer,
    restoreHiddenListing,
    showToast,
  } = useOpenZamin();

  const [editingPlot, setEditingPlot] = useState<PlotListing | null>(null);
  const [showBlocked, setShowBlocked] = useState(false);
  // Start collapsed so listing cards are super clean and scannable
  const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>({});
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const [revealedContactIds, setRevealedContactIds] = useState<Record<string, boolean>>({});
  const [filterByPlot, setFilterByPlot] = useState<Record<string, LeadFilter>>({});
  const [thumbErrors, setThumbErrors] = useState<Record<string, boolean>>({});

  const activeOwnerId = currentUser?.id ?? DEMO_SELLER_ID;

  const sellerPlots = useMemo(() => {
    if (!currentUser) return [];
    return listings.filter(
      (p) =>
        p.ownerId === activeOwnerId ||
        p.isUserCreated ||
        (currentUser.role !== 'buyer' && p.ownerId === DEMO_SELLER_ID),
    );
  }, [listings, activeOwnerId, currentUser]);

  const inquiriesByPlot = useMemo(() => {
    const map: Record<string, Inquiry[]> = {};
    for (const plot of sellerPlots) {
      map[plot.id] = inquiries.filter((inq) => {
        if (inq.plotId !== plot.id) return false;
        const key = (inq.buyerEmail || inq.buyerName).toLowerCase();
        return !blockedBuyers.includes(key);
      });
    }
    return map;
  }, [sellerPlots, inquiries, blockedBuyers]);

  const allSellerInquiries = useMemo(
    () => sellerPlots.flatMap((p) => inquiriesByPlot[p.id] ?? []),
    [sellerPlots, inquiriesByPlot],
  );

  const metrics = useMemo(() => {
    const activeCount = sellerPlots.filter((p) => p.status === 'Active').length;
    const interestedCount = allSellerInquiries.length;
    const numberReqCount = allSellerInquiries.filter((i) => i.requestedNumber).length;
    return { activeCount, interestedCount, numberReqCount };
  }, [sellerPlots, allSellerInquiries]);

  const hiddenPlots = useMemo(
    () => (currentUser ? listings.filter((p) => p.status === 'Hidden') : []),
    [listings, currentUser],
  );

  // Strict login gate — listings are NEVER shown before login
  if (!currentUser) {
    return (
      <main className="mx-auto flex min-h-[60vh] max-w-md flex-col items-center justify-center px-4 py-16 text-center">
        <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[var(--primary-soft)] text-[var(--primary)]">
          <Lock className="h-6 w-6" />
        </span>
        <h1 className="mt-5 font-display text-2xl font-bold tracking-tight text-[var(--ink)]">
          Sign in to view your listings
        </h1>
        <p className="mt-2 text-[14.5px] leading-relaxed text-[var(--ink-subtle)]">
          Post plots free, review buyer offers, and control who can request your phone number.
        </p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => navigate('login')}
            className="h-10 cursor-pointer rounded-full bg-[var(--primary)] px-6 text-[13.5px] font-semibold text-[var(--primary-ink)] hover:bg-[var(--primary-hover)]"
          >
            Login
          </button>
          <button
            type="button"
            onClick={() => navigate('plots')}
            className="h-10 cursor-pointer rounded-full border border-[var(--border-strong)] bg-[var(--surface)] px-5 text-[13.5px] font-medium text-[var(--ink)] hover:bg-[var(--surface-alt)]"
          >
            Explore plots
          </button>
        </div>
      </main>
    );
  }

  const handleExportCsv = () => {
    const headers = [
      'Ref ID',
      'Plot Title',
      'Asking Price (INR)',
      'Buyer Name',
      'Buyer City',
      'Buyer Email',
      'Buyer Phone (Masked)',
      'Offer Amount (INR)',
      'Number Requested',
      'Visit Window',
      'Status',
      'Message',
      'Created At',
    ];
    const rows = allSellerInquiries.map((inq) => {
      const p = sellerPlots.find((x) => x.id === inq.plotId);
      return [
        inq.id,
        inq.plotTitle,
        p?.priceInr ?? '',
        inq.buyerName,
        inq.buyerCity ?? '',
        inq.buyerEmail ?? '',
        inq.buyerPhoneMasked ?? '',
        inq.offerAmountInr ?? '',
        inq.requestedNumber ? 'Yes' : 'No',
        inq.preferredSlot,
        inq.sellerStatus,
        inq.message,
        inq.createdAt,
      ];
    });
    downloadCsv('openzamin-seller-enquiries.csv', headers, rows);
    showToast('Enquiries exported to CSV', 'success');
  };

  const toggleExpand = (plotId: string) =>
    setExpandedIds((prev) => ({ ...prev, [plotId]: !prev[plotId] }));

  return (
    <main className="w-full pb-12">
      {/* Calm spacious top band */}
      <section className="w-full border-b border-[var(--border)] bg-[var(--band)] py-8 sm:py-10">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <h1 className="font-display text-[28px] font-bold tracking-[-0.025em] text-[var(--ink)] sm:text-[34px]">
                My Listings
              </h1>
              <p className="mt-1 text-[14px] text-[var(--ink-subtle)]">
                Tap any listing below to read its buyer enquiries.
              </p>
            </div>

            <button
              type="button"
              onClick={() => navigate('post')}
              className="inline-flex h-10 shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-full bg-[var(--primary)] px-5 text-[13px] font-semibold text-[var(--primary-ink)] transition-colors hover:bg-[var(--primary-hover)]"
            >
              <Plus className="h-4 w-4" />
              <span>Post Plot</span>
            </button>
          </div>

          {/* 3 clean, breathable summary figures */}
          <div className="mt-7 grid grid-cols-3 gap-4 border-t border-[var(--border)] pt-6">
            <div>
              <p className="text-[12px] font-medium text-[var(--ink-subtle)]">Active</p>
              <p className="tabular mt-0.5 text-[28px] font-bold tracking-tight text-[var(--ink)]">
                {metrics.activeCount}
              </p>
            </div>
            <div>
              <p className="text-[12px] font-medium text-[var(--ink-subtle)]">Enquiries</p>
              <p className="tabular mt-0.5 text-[28px] font-bold tracking-tight text-[var(--ink)]">
                {metrics.interestedCount}
              </p>
            </div>
            <div>
              <p className="text-[12px] font-medium text-[var(--ink-subtle)]">Phone requests</p>
              <p className="tabular mt-0.5 text-[28px] font-bold tracking-tight text-[var(--primary)]">
                {metrics.numberReqCount}
              </p>
            </div>
          </div>

          {/* Quiet utility links */}
          <div className="mt-5 flex flex-wrap items-center gap-4 text-[12.5px] font-medium text-[var(--ink-subtle)]">
            <button
              type="button"
              onClick={handleExportCsv}
              disabled={allSellerInquiries.length === 0}
              className="inline-flex cursor-pointer items-center gap-1.5 hover:text-[var(--ink)] disabled:opacity-40"
            >
              <Download className="h-3.5 w-3.5" />
              <span>Export CSV</span>
            </button>
            <button
              type="button"
              onClick={() => setShowBlocked((v) => !v)}
              className="inline-flex cursor-pointer items-center gap-1.5 hover:text-[var(--ink)]"
            >
              <Ban className="h-3.5 w-3.5" />
              <span>Blocked ({blockedBuyers.length})</span>
            </button>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-4xl px-4 py-7 sm:px-6 sm:py-9 lg:px-8">
        {/* Blocked buyers drawer */}
        {showBlocked && (
          <section className="mb-6 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold text-[var(--ink)]">Blocked buyers</h2>
              <button
                type="button"
                onClick={() => setShowBlocked(false)}
                className="cursor-pointer text-xs text-[var(--ink-subtle)] hover:text-[var(--ink)]"
              >
                Close
              </button>
            </div>
            {blockedBuyers.length === 0 ? (
              <p className="mt-2 text-[13px] text-[var(--ink-subtle)]">
                No blocked buyers yet. Use “Block” on any spam enquiry to hide it.
              </p>
            ) : (
              <div className="mt-3 flex flex-wrap gap-2">
                {blockedBuyers.map((key) => (
                  <span
                    key={key}
                    className="inline-flex items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--band)] px-3 py-1 text-xs text-[var(--ink)]"
                  >
                    <span>{key}</span>
                    <button
                      type="button"
                      onClick={() => unblockBuyer(key)}
                      className="cursor-pointer font-semibold text-[var(--primary)] hover:underline"
                    >
                      Unblock
                    </button>
                  </span>
                ))}
              </div>
            )}
          </section>
        )}

        {/* Hidden by reports */}
        {hiddenPlots.length > 0 && (
          <section className="mb-6 rounded-2xl border border-[var(--danger-ink)]/25 bg-[var(--danger-bg)] p-4">
            <h2 className="text-sm font-semibold text-[var(--danger-ink)]">
              Auto-hidden listings ({hiddenPlots.length})
            </h2>
            <div className="mt-2 space-y-2">
              {hiddenPlots.map((p) => (
                <div key={p.id} className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="font-medium text-[var(--ink)]">{p.title}</span>
                  <button
                    type="button"
                    onClick={() => restoreHiddenListing(p.id)}
                    className="cursor-pointer rounded-full bg-[var(--ink)] px-3 py-1 text-[11px] font-medium text-[var(--bg)]"
                  >
                    Restore
                  </button>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Clean, airy listing cards */}
        <div className="space-y-5">
          {sellerPlots.length === 0 ? (
            <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] px-6 py-16 text-center">
              <p className="text-lg font-semibold text-[var(--ink)]">No listings yet</p>
              <p className="mt-1.5 text-[14px] text-[var(--ink-subtle)]">
                Post your first plot free to receive buyer offers and visits.
              </p>
              <button
                type="button"
                onClick={() => navigate('post')}
                className="mt-6 h-10 cursor-pointer rounded-full bg-[var(--primary)] px-6 text-[13px] font-semibold text-[var(--primary-ink)]"
              >
                Post a Plot Free
              </button>
            </div>
          ) : (
            sellerPlots.map((plot) => {
              const allLeads = inquiriesByPlot[plot.id] ?? [];
              const activeFilter: LeadFilter = filterByPlot[plot.id] ?? 'all';
              const leads = allLeads.filter((l) => {
                if (activeFilter === 'pending') return l.sellerStatus === 'Pending';
                if (activeFilter === 'number') return l.requestedNumber;
                return true;
              });
              const numReqCount = allLeads.filter((l) => l.requestedNumber).length;
              const pendingCount = allLeads.filter((l) => l.sellerStatus === 'Pending').length;
              const freshness = getFreshness(plot.lastConfirmedAt);
              const isOpen = !!expandedIds[plot.id];
              const menuOpen = openMenuId === plot.id;

              return (
                <article
                  key={plot.id}
                  className="overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)] transition-shadow hover:shadow-[0_6px_24px_-16px_rgba(26,25,23,0.16)]"
                >
                  {/* Clean summary row */}
                  <div className="p-5 sm:p-6">
                    <div className="flex gap-4 sm:gap-5">
                      <button
                        type="button"
                        onClick={() => navigate('plot', plot.id)}
                        className="h-20 w-24 shrink-0 cursor-pointer overflow-hidden rounded-xl bg-[var(--surface-alt)] sm:h-24 sm:w-32"
                      >
                        {thumbErrors[plot.id] ? (
                          <div className="flex h-full w-full items-center justify-center text-[var(--primary)]">
                            <MapPin className="h-5 w-5" />
                          </div>
                        ) : (
                          <img
                            src={plot.images[0]}
                            alt={plot.title}
                            onError={() => setThumbErrors((prev) => ({ ...prev, [plot.id]: true }))}
                            className="h-full w-full object-cover"
                          />
                        )}
                      </button>

                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span
                            className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                              plot.status === 'Sold'
                                ? 'bg-[var(--surface-alt)] text-[var(--ink-muted)]'
                                : plot.inquiriesPaused
                                  ? 'bg-amber-500/12 text-[var(--warn-ink)]'
                                  : 'bg-[var(--primary-soft)] text-[var(--primary)]'
                            }`}
                          >
                            {plot.status === 'Sold'
                              ? 'Sold'
                              : plot.inquiriesPaused
                                ? 'Paused'
                                : 'Active'}
                          </span>
                          <span className="text-[12px] text-[var(--ink-subtle)]">{freshness.label}</span>
                        </div>

                        <button
                          type="button"
                          onClick={() => navigate('plot', plot.id)}
                          className="mt-1.5 line-clamp-2 cursor-pointer text-left text-[16px] font-semibold leading-snug text-[var(--ink)] hover:text-[var(--primary)] sm:text-[17px]"
                        >
                          {plot.title}
                        </button>

                        <p className="mt-1 truncate text-[13.5px] text-[var(--ink-subtle)]">
                          {plot.locality}, {plot.city}
                        </p>

                        <div className="mt-2 flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5">
                          <span className="tabular text-[19px] font-bold text-[var(--ink)]">
                            {formatInrCompact(plot.priceInr)}
                          </span>
                          <span className="tabular text-[13px] text-[var(--ink-subtle)]">
                            {formatArea(plot.areaSqFt, displayUnit)} · {formatRate(plot.priceInr, plot.areaSqFt, displayUnit)}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Simple, uncluttered card footer */}
                    <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border)] pt-4">
                      <button
                        type="button"
                        onClick={() => toggleExpand(plot.id)}
                        className={`inline-flex h-9 cursor-pointer items-center gap-2 rounded-full px-4 text-[13px] font-semibold transition-colors ${
                          isOpen
                            ? 'bg-[var(--ink)] text-[var(--bg)]'
                            : 'bg-[var(--primary-soft)] text-[var(--primary)] hover:bg-[var(--primary)] hover:text-[var(--primary-ink)]'
                        }`}
                      >
                        <span>
                          {isOpen ? 'Hide' : 'View'} enquiries ({allLeads.length})
                        </span>
                        {!isOpen && numReqCount > 0 && (
                          <span className="rounded-full bg-[var(--surface)]/85 px-1.5 py-0.5 text-[11px] font-semibold text-[var(--primary)]">
                            {numReqCount} phone
                          </span>
                        )}
                        {isOpen ? (
                          <ChevronUp className="h-4 w-4" />
                        ) : (
                          <ChevronDown className="h-4 w-4" />
                        )}
                      </button>

                      <div className="relative flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => setEditingPlot(plot)}
                          className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full px-3 text-[12.5px] font-medium text-[var(--ink-muted)] hover:bg-[var(--surface-alt)] hover:text-[var(--ink)]"
                        >
                          <Edit3 className="h-3.5 w-3.5" />
                          <span>Edit</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => toggleSoldStatus(plot.id)}
                          className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full px-3 text-[12.5px] font-medium text-[var(--ink-muted)] hover:bg-[var(--surface-alt)] hover:text-[var(--ink)]"
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          <span>{plot.status === 'Sold' ? 'Re-open' : 'Sold'}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setOpenMenuId(menuOpen ? null : plot.id)}
                          aria-label="More listing actions"
                          className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full text-[var(--ink-subtle)] hover:bg-[var(--surface-alt)] hover:text-[var(--ink)]"
                        >
                          <MoreHorizontal className="h-4 w-4" />
                        </button>

                        {menuOpen && (
                          <div className="absolute right-0 bottom-11 z-20 w-44 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-1.5 shadow-lg">
                            <button
                              type="button"
                              onClick={() => {
                                refreshListingFreshness(plot.id);
                                setOpenMenuId(null);
                              }}
                              className="flex w-full cursor-pointer items-center gap-2 rounded-lg px-3 py-2 text-left text-[12.5px] font-medium text-[var(--ink)] hover:bg-[var(--surface-alt)]"
                            >
                              <RefreshCw className="h-3.5 w-3.5 text-[var(--ink-subtle)]" />
                              <span>Confirm fresh</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                togglePauseInquiries(plot.id);
                                setOpenMenuId(null);
                              }}
                              className="flex w-full cursor-pointer items-center gap-2 rounded-lg px-3 py-2 text-left text-[12.5px] font-medium text-[var(--ink)] hover:bg-[var(--surface-alt)]"
                            >
                              {plot.inquiriesPaused ? (
                                <PlayCircle className="h-3.5 w-3.5 text-[var(--ink-subtle)]" />
                              ) : (
                                <PauseCircle className="h-3.5 w-3.5 text-[var(--ink-subtle)]" />
                              )}
                              <span>{plot.inquiriesPaused ? 'Resume enquiries' : 'Pause enquiries'}</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                deleteListing(plot.id);
                                setOpenMenuId(null);
                              }}
                              className="flex w-full cursor-pointer items-center gap-2 rounded-lg px-3 py-2 text-left text-[12.5px] font-medium text-[var(--danger-ink)] hover:bg-[var(--danger-bg)]"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                              <span>Delete listing</span>
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* EXPANDED ENQUIRY LIST — separate calm cards, effortless to read */}
                  {isOpen && (
                    <div className="border-t border-[var(--border)] bg-[var(--band)] p-4 sm:p-6">
                      {allLeads.length > 0 && (
                        <div className="mb-4 flex flex-wrap items-center gap-2">
                          {[
                            { id: 'all' as const, label: `All (${allLeads.length})` },
                            { id: 'pending' as const, label: `New (${pendingCount})` },
                            { id: 'number' as const, label: `Phone req. (${numReqCount})` },
                          ].map((f) => (
                            <button
                              key={f.id}
                              type="button"
                              onClick={() => setFilterByPlot((prev) => ({ ...prev, [plot.id]: f.id }))}
                              className={`h-8 cursor-pointer rounded-full px-3.5 text-[12.5px] font-medium transition-colors ${
                                activeFilter === f.id
                                  ? 'bg-[var(--ink)] text-[var(--bg)]'
                                  : 'border border-[var(--border)] bg-[var(--surface)] text-[var(--ink-muted)] hover:text-[var(--ink)]'
                              }`}
                            >
                              {f.label}
                            </button>
                          ))}
                        </div>
                      )}

                      {leads.length === 0 ? (
                        <div className="rounded-xl bg-[var(--surface)] px-5 py-10 text-center text-[14px] text-[var(--ink-subtle)]">
                          {allLeads.length === 0
                            ? 'No enquiries received for this plot yet.'
                            : 'No enquiries match this filter.'}
                        </div>
                      ) : (
                        <div className="space-y-3.5">
                          {leads.map((lead) => {
                            const status = STATUS_META[lead.sellerStatus];
                            const diff = lead.offerAmountInr ? lead.offerAmountInr - plot.priceInr : null;
                            const buyerKey = (lead.buyerEmail || lead.buyerName).toLowerCase();
                            const showContact = !!revealedContactIds[lead.id];

                            return (
                              <div
                                key={lead.id}
                                className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-6"
                              >
                                {/* Row 1: Buyer name + Offer amount */}
                                <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-start">
                                  <div>
                                    <div className="flex flex-wrap items-center gap-2">
                                      <h3 className="text-[16.5px] font-bold text-[var(--ink)]">
                                        {lead.buyerName}
                                      </h3>
                                      <span
                                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${status.bg} ${status.text}`}
                                      >
                                        {status.label}
                                      </span>
                                    </div>
                                    <p className="mt-0.5 text-[13px] text-[var(--ink-subtle)]">
                                      {lead.buyerCity || 'India'} ·{' '}
                                      {new Date(lead.createdAt).toLocaleDateString('en-IN', {
                                        day: 'numeric',
                                        month: 'short',
                                      })}
                                    </p>
                                  </div>

                                  {lead.offerAmountInr ? (
                                    <div className="sm:text-right">
                                      <p className="tabular text-[20px] font-bold text-[var(--ink)]">
                                        {formatInrCompact(lead.offerAmountInr)}
                                      </p>
                                      <p className="text-[12px] font-medium text-[var(--ink-subtle)]">
                                        {diff === 0
                                          ? 'At ask price'
                                          : diff !== null && diff > 0
                                            ? `+${formatInrCompact(diff)} above ask`
                                            : `−${formatInrCompact(Math.abs(diff ?? 0))} below ask`}
                                      </p>
                                    </div>
                                  ) : (
                                    <span className="text-[13px] text-[var(--ink-subtle)]">
                                      General enquiry
                                    </span>
                                  )}
                                </div>

                                {/* Row 2: Calm key facts */}
                                <div className="mt-3 flex flex-wrap items-center gap-2 text-[12.5px]">
                                  {lead.requestedNumber && (
                                    <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--primary-soft)] px-3 py-1 font-semibold text-[var(--primary)]">
                                      <Phone className="h-3.5 w-3.5" />
                                      <span>Requested your number</span>
                                    </span>
                                  )}
                                  <span className="rounded-full bg-[var(--band)] px-3 py-1 text-[var(--ink-muted)]">
                                    Visit: {lead.preferredSlot}
                                  </span>
                                </div>

                                {/* Row 3: Comfortable message */}
                                <p className="mt-3.5 text-[14.5px] leading-[1.6] text-[var(--ink)]">
                                  {lead.message}
                                </p>

                                {/* Optional contact reveal keeps default view clean */}
                                {showContact && (lead.buyerEmail || lead.buyerPhoneMasked) && (
                                  <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-1 rounded-xl bg-[var(--band)] px-3.5 py-2.5 text-[13px] text-[var(--ink-muted)]">
                                    {lead.buyerEmail && <span>{lead.buyerEmail}</span>}
                                    {lead.buyerPhoneMasked && (
                                      <span className="tabular font-medium text-[var(--ink)]">
                                        {lead.buyerPhoneMasked}
                                      </span>
                                    )}
                                  </div>
                                )}

                                {/* Row 4: Clean actions */}
                                <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border)] pt-4">
                                  <div className="flex flex-wrap items-center gap-2">
                                    {lead.requestedNumber && lead.sellerStatus !== 'Number Shared' ? (
                                      <button
                                        type="button"
                                        onClick={() => respondToInquiry(lead.id, 'Number Shared')}
                                        className="h-9 cursor-pointer rounded-full bg-[var(--primary)] px-4 text-[13px] font-semibold text-[var(--primary-ink)] hover:bg-[var(--primary-hover)]"
                                      >
                                        Share number
                                      </button>
                                    ) : lead.sellerStatus === 'Pending' ? (
                                      <button
                                        type="button"
                                        onClick={() => respondToInquiry(lead.id, 'Approved')}
                                        className="h-9 cursor-pointer rounded-full bg-[var(--ink)] px-4 text-[13px] font-semibold text-[var(--bg)] hover:opacity-85"
                                      >
                                        Approve
                                      </button>
                                    ) : null}

                                    {lead.sellerStatus !== 'Declined' && (
                                      <button
                                        type="button"
                                        onClick={() => respondToInquiry(lead.id, 'Declined')}
                                        className="h-9 cursor-pointer rounded-full border border-[var(--border-strong)] bg-[var(--surface)] px-4 text-[13px] font-medium text-[var(--ink)] hover:bg-[var(--surface-alt)]"
                                      >
                                        Decline
                                      </button>
                                    )}
                                  </div>

                                  <div className="flex items-center gap-4 text-[12.5px] font-medium text-[var(--ink-subtle)]">
                                    {(lead.buyerEmail || lead.buyerPhoneMasked) && (
                                      <button
                                        type="button"
                                        onClick={() =>
                                          setRevealedContactIds((prev) => ({
                                            ...prev,
                                            [lead.id]: !prev[lead.id],
                                          }))
                                        }
                                        className="cursor-pointer hover:text-[var(--ink)]"
                                      >
                                        {showContact ? 'Hide contact' : 'Contact'}
                                      </button>
                                    )}
                                    {lead.sellerStatus !== 'Contacted' && (
                                      <button
                                        type="button"
                                        onClick={() => respondToInquiry(lead.id, 'Contacted')}
                                        className="cursor-pointer hover:text-[var(--ink)]"
                                      >
                                        Mark contacted
                                      </button>
                                    )}
                                    <button
                                      type="button"
                                      onClick={() => blockBuyer(buyerKey)}
                                      className="cursor-pointer hover:text-[var(--danger-ink)]"
                                    >
                                      Block
                                    </button>
                                  </div>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  )}
                </article>
              );
            })
          )}
        </div>
      </div>

      {editingPlot && (
        <EditListingModal
          plot={editingPlot}
          onClose={() => setEditingPlot(null)}
          onSave={(patch) => updateListing(editingPlot.id, patch)}
        />
      )}
    </main>
  );
};
