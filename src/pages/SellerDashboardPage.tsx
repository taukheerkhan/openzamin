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

const STATUS_META: Record<InquirySellerStatus, { label: string; dot: string; text: string }> = {
  Pending: { label: 'New', dot: 'bg-amber-500', text: 'text-[var(--warn-ink)]' },
  Approved: { label: 'Approved', dot: 'bg-blue-500', text: 'text-[var(--info-ink)]' },
  'Number Shared': { label: 'Number shared', dot: 'bg-emerald-600', text: 'text-[var(--primary)]' },
  Contacted: { label: 'Contacted', dot: 'bg-emerald-600', text: 'text-[var(--primary)]' },
  Declined: { label: 'Declined', dot: 'bg-rose-500', text: 'text-[var(--danger-ink)]' },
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
              className="h-4 w-4 accent-[var(--ink)]"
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
              className="h-9 cursor-pointer rounded-full bg-[var(--ink)] px-5 text-xs font-medium text-[var(--bg)]"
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
    loginDemoSeller,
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
  const [collapsedIds, setCollapsedIds] = useState<Record<string, boolean>>({});
  const [filterByPlot, setFilterByPlot] = useState<Record<string, LeadFilter>>({});
  const [thumbErrors, setThumbErrors] = useState<Record<string, boolean>>({});

  const activeOwnerId =
    currentUser?.role === 'seller' || currentUser?.role === 'both'
      ? currentUser.id
      : DEMO_SELLER_ID;

  const isPreviewMode = !currentUser || currentUser.role === 'buyer';

  const sellerPlots = useMemo(() => {
    return listings.filter(
      (p) => p.ownerId === activeOwnerId || p.isUserCreated || (isPreviewMode && p.ownerId === DEMO_SELLER_ID),
    );
  }, [listings, activeOwnerId, isPreviewMode]);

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
    const totalViews = sellerPlots.reduce((sum, p) => sum + (p.viewsCount || 0), 0);
    const interestedCount = allSellerInquiries.length;
    const pendingCount = allSellerInquiries.filter((i) => i.sellerStatus === 'Pending').length;
    const numberReqCount = allSellerInquiries.filter((i) => i.requestedNumber).length;
    const highestOffer = allSellerInquiries.reduce(
      (max, i) => (i.offerAmountInr && i.offerAmountInr > max ? i.offerAmountInr : max),
      0,
    );
    return { activeCount, totalViews, interestedCount, pendingCount, numberReqCount, highestOffer };
  }, [sellerPlots, allSellerInquiries]);

  const hiddenPlots = useMemo(() => listings.filter((p) => p.status === 'Hidden'), [listings]);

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

  const toggleCollapse = (plotId: string) =>
    setCollapsedIds((prev) => ({ ...prev, [plotId]: !prev[plotId] }));

  return (
    <main className="w-full">
      {/* Top seamless band */}
      <section className="w-full border-b border-[var(--border)] bg-[var(--band)] py-8 sm:py-10">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <h1 className="font-display text-[28px] font-semibold tracking-[-0.025em] text-[var(--ink)] sm:text-[36px]">
                My Listings
              </h1>
              <p className="mt-1 text-[14.5px] text-[var(--ink-subtle)]">
                Review enquiries, offers, and phone-number requests directly below each post.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleExportCsv}
                disabled={allSellerInquiries.length === 0}
                className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full border border-[var(--border-strong)] bg-[var(--surface)] px-3.5 text-xs font-medium text-[var(--ink)] hover:bg-[var(--surface-alt)] disabled:opacity-45"
              >
                <Download className="h-3.5 w-3.5" />
                <span>Export CSV</span>
              </button>
              <button
                type="button"
                onClick={() => setShowBlocked((v) => !v)}
                className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--surface)] px-3.5 text-xs font-medium text-[var(--ink-muted)] hover:text-[var(--ink)]"
              >
                <Ban className="h-3.5 w-3.5" />
                <span>Blocked ({blockedBuyers.length})</span>
              </button>
              <button
                type="button"
                onClick={() => navigate('post')}
                className="inline-flex h-9 cursor-pointer items-center gap-1 rounded-full bg-[var(--ink)] px-4 text-xs font-medium text-[var(--bg)] hover:opacity-85"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Post Plot</span>
              </button>
            </div>
          </div>

          {/* Open hairline summary numbers */}
          <div className="mt-7 grid grid-cols-2 gap-y-5 border-t border-[var(--border)] pt-6 sm:grid-cols-4 sm:divide-x sm:divide-[var(--border)]">
            {[
              { label: 'Active posts', value: metrics.activeCount, sub: `${sellerPlots.length} total` },
              { label: 'Views', value: metrics.totalViews.toLocaleString('en-IN'), sub: 'Across your plots' },
              { label: 'Enquiries', value: metrics.interestedCount, sub: `${metrics.pendingCount} awaiting reply` },
              {
                label: 'Number requests',
                value: metrics.numberReqCount,
                sub: metrics.highestOffer > 0 ? `Top offer ${formatInrCompact(metrics.highestOffer)}` : 'No offers yet',
              },
            ].map((item, idx) => (
              <div key={item.label} className={idx > 0 ? 'sm:pl-6' : ''}>
                <p className="text-[12px] text-[var(--ink-subtle)]">{item.label}</p>
                <p className="tabular mt-0.5 text-[28px] font-semibold tracking-tight text-[var(--ink)]">
                  {item.value}
                </p>
                <p className="text-[11.5px] text-[var(--ink-subtle)]">{item.sub}</p>
              </div>
            ))}
          </div>

          {/* Quiet honest demo banner */}
          <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border)] pt-4 text-[12px] text-[var(--ink-muted)]">
            <p>
              Sample enquiries shown below are demo entries stored in your browser. New buyer
              requests you send appear instantly under the matching post.
            </p>
            {isPreviewMode && (
              <button
                type="button"
                onClick={loginDemoSeller}
                className="inline-flex shrink-0 cursor-pointer items-center gap-1 font-medium text-[var(--primary)] hover:underline"
              >
                <Lock className="h-3.5 w-3.5" />
                <span>Sign in as Demo Seller</span>
              </button>
            )}
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
        {/* Blocked buyers drawer */}
        {showBlocked && (
          <section className="mb-6 rounded-2xl border border-[var(--border)] bg-[var(--band)] p-4">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold text-[var(--ink)]">Blocked buyers</h2>
              <button type="button" onClick={() => setShowBlocked(false)} className="cursor-pointer text-xs text-[var(--ink-subtle)] hover:text-[var(--ink)]">
                Close
              </button>
            </div>
            {blockedBuyers.length === 0 ? (
              <p className="mt-2 text-xs text-[var(--ink-subtle)]">No blocked buyers. Use “Block” on any spam enquiry to hide it.</p>
            ) : (
              <div className="mt-3 flex flex-wrap gap-2">
                {blockedBuyers.map((key) => (
                  <span key={key} className="inline-flex items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--surface)] px-3 py-1 text-xs text-[var(--ink)]">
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

        {/* Seller posts — each with ultra-readable enquiry list below */}
        <div className="space-y-8">
          {sellerPlots.length === 0 ? (
            <div className="rounded-2xl bg-[var(--band)] p-14 text-center">
              <p className="text-base font-semibold text-[var(--ink)]">No listings yet</p>
              <p className="mt-1 text-sm text-[var(--ink-subtle)]">Post your first plot free to receive buyer enquiries.</p>
              <button
                type="button"
                onClick={() => navigate('post')}
                className="mt-5 cursor-pointer rounded-full bg-[var(--ink)] px-5 py-2.5 text-xs font-medium text-[var(--bg)]"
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
              const isOpen = !collapsedIds[plot.id];

              return (
                <article key={plot.id} className="overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)]">
                  {/* Listing header */}
                  <div className="flex flex-col gap-4 p-5 sm:flex-row sm:items-start sm:justify-between sm:p-6">
                    <div className="flex min-w-0 gap-4">
                      <button
                        type="button"
                        onClick={() => navigate('plot', plot.id)}
                        className="h-20 w-24 shrink-0 cursor-pointer overflow-hidden rounded-xl bg-[var(--surface-alt)] sm:h-22 sm:w-28"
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

                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2 text-[11.5px] text-[var(--ink-subtle)]">
                          <span className={`font-semibold ${plot.status === 'Active' ? 'text-[var(--primary)]' : 'text-[var(--ink)]'}`}>
                            {plot.status}
                          </span>
                          {plot.inquiriesPaused && (
                            <span className="text-[var(--warn-ink)] font-medium">· Enquiries paused</span>
                          )}
                          <span>· {freshness.label}</span>
                        </div>
                        <button
                          type="button"
                          onClick={() => navigate('plot', plot.id)}
                          className="mt-0.5 line-clamp-2 cursor-pointer text-left text-[17px] font-semibold leading-snug text-[var(--ink)] hover:underline"
                        >
                          {plot.title}
                        </button>
                        <p className="mt-0.5 text-[13px] text-[var(--ink-subtle)]">
                          {plot.locality}, {plot.city} · {plot.surveyPlotNo}
                        </p>
                        <p className="tabular mt-1.5 text-[14px] font-semibold text-[var(--ink)]">
                          {formatInrCompact(plot.priceInr)}
                          <span className="ml-2 text-[12.5px] font-normal text-[var(--ink-subtle)]">
                            {formatRate(plot.priceInr, plot.areaSqFt, displayUnit)} · {formatArea(plot.areaSqFt, displayUnit)}
                          </span>
                        </p>
                      </div>
                    </div>

                    {/* Clean quiet post actions */}
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-2 text-[12px] font-medium text-[var(--ink-muted)] sm:shrink-0 sm:justify-end">
                      <button
                        type="button"
                        onClick={() => setEditingPlot(plot)}
                        className="inline-flex cursor-pointer items-center gap-1 hover:text-[var(--ink)]"
                      >
                        <Edit3 className="h-3.5 w-3.5" /> Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => refreshListingFreshness(plot.id)}
                        className="inline-flex cursor-pointer items-center gap-1 hover:text-[var(--ink)]"
                      >
                        <RefreshCw className="h-3.5 w-3.5" /> Refresh
                      </button>
                      <button
                        type="button"
                        onClick={() => togglePauseInquiries(plot.id)}
                        className="inline-flex cursor-pointer items-center gap-1 hover:text-[var(--ink)]"
                      >
                        {plot.inquiriesPaused ? <PlayCircle className="h-3.5 w-3.5" /> : <PauseCircle className="h-3.5 w-3.5" />}
                        {plot.inquiriesPaused ? 'Resume' : 'Pause'}
                      </button>
                      <button
                        type="button"
                        onClick={() => toggleSoldStatus(plot.id)}
                        className="inline-flex cursor-pointer items-center gap-1 hover:text-[var(--ink)]"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        {plot.status === 'Sold' ? 'Re-open' : 'Sold'}
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteListing(plot.id)}
                        aria-label={`Delete ${plot.title}`}
                        className="inline-flex cursor-pointer items-center text-[var(--danger-ink)] hover:opacity-75"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* READABLE ENQUIRY LIST BELOW THIS POST */}
                  <div className="border-t border-[var(--border)] bg-[var(--band)]/65">
                    <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5 sm:px-6">
                      <button
                        type="button"
                        onClick={() => toggleCollapse(plot.id)}
                        className="inline-flex cursor-pointer items-center gap-2 text-[14px] font-semibold text-[var(--ink)]"
                      >
                        <span>Enquiries ({allLeads.length})</span>
                        {isOpen ? (
                          <ChevronUp className="h-4 w-4 text-[var(--ink-subtle)]" />
                        ) : (
                          <ChevronDown className="h-4 w-4 text-[var(--ink-subtle)]" />
                        )}
                      </button>

                      {isOpen && allLeads.length > 0 && (
                        <div className="flex items-center gap-4 text-[12.5px]">
                          {[
                            { id: 'all' as const, label: `All (${allLeads.length})` },
                            { id: 'pending' as const, label: `New (${pendingCount})` },
                            { id: 'number' as const, label: `Phone req. (${numReqCount})` },
                          ].map((f) => (
                            <button
                              key={f.id}
                              type="button"
                              onClick={() => setFilterByPlot((prev) => ({ ...prev, [plot.id]: f.id }))}
                              className={`cursor-pointer pb-0.5 transition-colors ${
                                activeFilter === f.id
                                  ? 'border-b-[1.5px] border-[var(--ink)] font-semibold text-[var(--ink)]'
                                  : 'text-[var(--ink-subtle)] hover:text-[var(--ink)]'
                              }`}
                            >
                              {f.label}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>

                    {isOpen && (
                      <div className="border-t border-[var(--border)] bg-[var(--surface)]">
                        {leads.length === 0 ? (
                          <p className="px-6 py-8 text-center text-[13.5px] text-[var(--ink-subtle)]">
                            {allLeads.length === 0
                              ? 'No enquiries received for this plot yet.'
                              : 'No enquiries match this filter.'}
                          </p>
                        ) : (
                          <ul className="divide-y divide-[var(--border)]">
                            {leads.map((lead) => {
                              const status = STATUS_META[lead.sellerStatus];
                              const diff = lead.offerAmountInr ? lead.offerAmountInr - plot.priceInr : null;
                              const buyerKey = (lead.buyerEmail || lead.buyerName).toLowerCase();

                              return (
                                <li key={lead.id} className="px-5 py-5 sm:px-6">
                                  {/* Line 1: Buyer Name + Status on left, Offer Amount clearly on right */}
                                  <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-baseline">
                                    <div>
                                      <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
                                        <span className="text-[16px] font-semibold text-[var(--ink)]">
                                          {lead.buyerName}
                                        </span>
                                        <span className="text-[13px] text-[var(--ink-subtle)]">
                                          {lead.buyerCity || 'India'}
                                        </span>
                                        <span className={`inline-flex items-center gap-1.5 text-[12.5px] font-medium ${status.text}`}>
                                          <span className={`h-1.5 w-1.5 rounded-full ${status.dot}`} />
                                          {status.label}
                                        </span>
                                      </div>
                                    </div>

                                    <div className="sm:text-right">
                                      {lead.offerAmountInr ? (
                                        <p className="tabular text-[18px] font-semibold text-[var(--ink)]">
                                          {formatInrCompact(lead.offerAmountInr)}
                                          <span className="ml-1.5 text-[12px] font-normal text-[var(--ink-subtle)]">
                                            {diff === 0
                                              ? 'at asking price'
                                              : diff !== null && diff > 0
                                                ? `${formatInrCompact(diff)} above ask`
                                                : `${formatInrCompact(Math.abs(diff ?? 0))} below ask`}
                                          </span>
                                        </p>
                                      ) : (
                                        <p className="text-[13px] text-[var(--ink-subtle)]">No offer amount</p>
                                      )}
                                    </div>
                                  </div>

                                  {/* Line 2: Plain-English contact & request details */}
                                  <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[13px] text-[var(--ink-muted)]">
                                    {lead.requestedNumber && (
                                      <span className="inline-flex items-center gap-1 font-medium text-[var(--primary)]">
                                        <Phone className="h-3.5 w-3.5" />
                                        Requested your phone number
                                      </span>
                                    )}
                                    <span>Visit: {lead.preferredSlot}</span>
                                    {lead.buyerEmail && <span>{lead.buyerEmail}</span>}
                                    {lead.buyerPhoneMasked && (
                                      <span className="tabular">{lead.buyerPhoneMasked}</span>
                                    )}
                                    <span className="text-[var(--ink-subtle)]">
                                      {new Date(lead.createdAt).toLocaleDateString('en-IN', {
                                        day: 'numeric',
                                        month: 'short',
                                      })}
                                    </span>
                                  </div>

                                  {/* Line 3: Full readable buyer message */}
                                  <p className="mt-3 max-w-3xl text-[14px] leading-relaxed text-[var(--ink)]">
                                    {lead.message}
                                  </p>

                                  {lead.sellerNote && (
                                    <p className="mt-2 text-[12.5px] text-[var(--ink-subtle)]">
                                      Note: {lead.sellerNote}
                                    </p>
                                  )}

                                  {/* Line 4: Clean, uncluttered action row */}
                                  <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                                    <div className="flex flex-wrap items-center gap-2">
                                      {lead.requestedNumber && lead.sellerStatus !== 'Number Shared' ? (
                                        <button
                                          type="button"
                                          onClick={() => respondToInquiry(lead.id, 'Number Shared')}
                                          className="h-9 cursor-pointer rounded-full bg-[var(--primary)] px-4 text-[12.5px] font-medium text-[var(--primary-ink)] transition-colors hover:bg-[var(--primary-hover)]"
                                        >
                                          Share number
                                        </button>
                                      ) : lead.sellerStatus === 'Pending' ? (
                                        <button
                                          type="button"
                                          onClick={() => respondToInquiry(lead.id, 'Approved')}
                                          className="h-9 cursor-pointer rounded-full bg-[var(--ink)] px-4 text-[12.5px] font-medium text-[var(--bg)] hover:opacity-85"
                                        >
                                          Approve
                                        </button>
                                      ) : null}

                                      {lead.sellerStatus !== 'Declined' && (
                                        <button
                                          type="button"
                                          onClick={() => respondToInquiry(lead.id, 'Declined')}
                                          className="h-9 cursor-pointer rounded-full border border-[var(--border-strong)] bg-[var(--surface)] px-4 text-[12.5px] font-medium text-[var(--ink)] hover:bg-[var(--surface-alt)]"
                                        >
                                          Decline
                                        </button>
                                      )}
                                    </div>

                                    <div className="flex items-center gap-4 text-[12.5px] font-medium text-[var(--ink-subtle)]">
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
                                </li>
                              );
                            })}
                          </ul>
                        )}
                      </div>
                    )}
                  </div>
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
