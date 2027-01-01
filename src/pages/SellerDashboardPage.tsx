import React, { useMemo, useState } from 'react';
import {
  Ban,
  Building2,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Download,
  Edit3,
  Eye,
  Heart,
  IndianRupee,
  Lock,
  MapPin,
  MessageSquare,
  PauseCircle,
  PhoneCall,
  PlayCircle,
  Plus,
  RefreshCw,
  ShieldAlert,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import { DEMO_SELLER_ID } from '../data/seedPlots';
import { useOpenZamin } from '../context/OpenZaminContext';
import type { FacingDirection, Inquiry, InquirySellerStatus, PlotListing } from '../types';
import { formatArea, formatInrCompact, formatRate, getFreshness } from '../utils/land';
import { downloadCsv } from '../utils/security';

const STATUS_STYLES: Record<InquirySellerStatus, string> = {
  Pending: 'bg-[var(--warn-bg)] text-[var(--warn-ink)]',
  Approved: 'bg-[var(--info-bg)] text-[var(--info-ink)]',
  'Number Shared': 'bg-[var(--primary-soft)] text-[var(--primary)]',
  Contacted: 'bg-[var(--primary-soft)] text-[var(--primary)]',
  Declined: 'bg-[var(--danger-bg)] text-[var(--danger-ink)]',
};

const EditListingModal: React.FC<{
  plot: PlotListing;
  onClose: () => void;
  onSave: (patch: Partial<Pick<PlotListing, 'title' | 'priceInr' | 'negotiable' | 'dimensions' | 'roadWidthFt' | 'facing' | 'description'>>) => void;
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
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="edit-listing-title"
    >
      <div
        className="animate-modal-rise max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-2xl sm:p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-3">
          <h2 id="edit-listing-title" className="text-lg font-bold text-[var(--ink)]">
            Edit Listing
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

        <form onSubmit={handleSave} className="mt-4 space-y-3.5">
          <div>
            <label htmlFor="edit-title" className="text-xs font-semibold text-[var(--ink)]">Headline</label>
            <input
              id="edit-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="mt-1 h-10 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 text-sm text-[var(--ink)]"
            />
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor="edit-price" className="text-xs font-semibold text-[var(--ink)]">Asking Price (₹)</label>
              <input
                id="edit-price"
                type="number"
                value={priceInr}
                onChange={(e) => setPriceInr(e.target.value)}
                className="tabular mt-1 h-10 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 text-sm text-[var(--ink)]"
              />
            </div>
            <div>
              <label htmlFor="edit-dims" className="text-xs font-semibold text-[var(--ink)]">Dimensions</label>
              <input
                id="edit-dims"
                type="text"
                value={dimensions}
                onChange={(e) => setDimensions(e.target.value)}
                className="mt-1 h-10 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 text-sm text-[var(--ink)]"
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="edit-road" className="text-xs font-semibold text-[var(--ink)]">Road Width (ft)</label>
              <input
                id="edit-road"
                type="number"
                value={roadWidthFt}
                onChange={(e) => setRoadWidthFt(e.target.value)}
                className="tabular mt-1 h-10 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 text-sm text-[var(--ink)]"
              />
            </div>
            <div>
              <label htmlFor="edit-facing" className="text-xs font-semibold text-[var(--ink)]">Facing</label>
              <select
                id="edit-facing"
                value={facing}
                onChange={(e) => setFacing(e.target.value as FacingDirection)}
                className="mt-1 h-10 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 text-sm text-[var(--ink)]"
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
            <label htmlFor="edit-desc" className="text-xs font-semibold text-[var(--ink)]">Description</label>
            <textarea
              id="edit-desc"
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="mt-1 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3 text-sm text-[var(--ink)]"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="h-9 cursor-pointer rounded-full border border-[var(--border)] px-4 text-xs font-semibold text-[var(--ink-muted)]"
            >
              Cancel
            </button>
            <button
              id="edit-save-btn"
              type="submit"
              className="h-9 cursor-pointer rounded-full bg-[var(--primary)] px-5 text-xs font-bold text-[var(--primary-ink)]"
            >
              Save Changes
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
  const [thumbErrors, setThumbErrors] = useState<Record<string, boolean>>({});

  // Show user's owned listings + user-created listings. If anonymous or buyer, show Demo Seller preview clearly labeled.
  const activeOwnerId = currentUser?.role === 'seller' || currentUser?.role === 'both'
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
    const totalSaves = sellerPlots.reduce((sum, p) => sum + (p.savesCount || 0), 0);
    const interestedCount = allSellerInquiries.length;
    const pendingCount = allSellerInquiries.filter((i) => i.sellerStatus === 'Pending').length;
    const numberReqCount = allSellerInquiries.filter((i) => i.requestedNumber).length;
    const highestOffer = allSellerInquiries.reduce(
      (max, i) => (i.offerAmountInr && i.offerAmountInr > max ? i.offerAmountInr : max),
      0,
    );
    return { activeCount, totalViews, totalSaves, interestedCount, pendingCount, numberReqCount, highestOffer };
  }, [sellerPlots, allSellerInquiries]);

  const hiddenPlots = useMemo(() => listings.filter((p) => p.status === 'Hidden'), [listings]);

  const handleExportCsv = () => {
    const headers = [
      'Ref ID',
      'Plot ID',
      'Plot Title',
      'Asking Price (INR)',
      'Buyer Name',
      'Buyer City',
      'Buyer Email',
      'Buyer Phone (Masked)',
      'Offer Amount (INR)',
      'Number Requested',
      'Contact Mode',
      'Visit Slot',
      'Status',
      'Message',
      'Created At',
    ];
    const rows = allSellerInquiries.map((inq) => {
      const p = sellerPlots.find((x) => x.id === inq.plotId);
      return [
        inq.id,
        inq.plotId,
        inq.plotTitle,
        p?.priceInr ?? '',
        inq.buyerName,
        inq.buyerCity ?? '',
        inq.buyerEmail ?? '',
        inq.buyerPhoneMasked ?? '',
        inq.offerAmountInr ?? '',
        inq.requestedNumber ? 'Yes' : 'No',
        inq.contactMethod,
        inq.preferredSlot,
        inq.sellerStatus,
        inq.message,
        inq.createdAt,
      ];
    });
    downloadCsv('openzamin-seller-leads.csv', headers, rows);
    showToast('Formula-safe CSV exported', 'success');
  };

  const toggleCollapse = (plotId: string) =>
    setCollapsedIds((prev) => ({ ...prev, [plotId]: !prev[plotId] }));

  return (
    <main className="mx-auto max-w-7xl px-4 py-7 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--primary-soft)] px-2.5 py-0.5 text-[11px] font-bold text-[var(--primary)]">
            <Building2 className="h-3.5 w-3.5" /> Seller Hub
          </span>
          <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-[var(--ink)] sm:text-3xl">
            Listings, Buyer Interest &amp; Offers
          </h1>
          <p className="mt-1 text-sm text-[var(--ink-muted)]">
            See every interested buyer, offer amount, and phone-number request right below each of your plot posts.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleExportCsv}
            disabled={allSellerInquiries.length === 0}
            className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-full border border-[var(--border-strong)] bg-[var(--surface)] px-4 text-xs font-semibold text-[var(--ink)] hover:bg-[var(--surface-alt)] disabled:opacity-50"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Export Leads CSV</span>
          </button>
          <button
            type="button"
            onClick={() => setShowBlocked((v) => !v)}
            className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--surface)] px-3.5 text-xs font-semibold text-[var(--ink-muted)] hover:text-[var(--ink)]"
          >
            <Ban className="h-3.5 w-3.5" />
            <span>Blocked ({blockedBuyers.length})</span>
          </button>
          <button
            type="button"
            onClick={() => navigate('post')}
            className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-full bg-[var(--primary)] px-4 text-xs font-bold text-[var(--primary-ink)] shadow-sm hover:bg-[var(--primary-hover)]"
          >
            <Plus className="h-4 w-4" />
            <span>Post New Plot</span>
          </button>
        </div>
      </div>

      {/* Honest Demo Notice Banner */}
      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-300/60 bg-[var(--warn-bg)] px-4 py-3 text-xs leading-relaxed text-[var(--warn-ink)]">
        <div className="flex items-start gap-2">
          <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" />
          <p>
            <strong>Demo Seller Notice:</strong> Sample inquiries and offers below are illustrative demo
            records stored locally in your browser. Real buyer requests submitted via “Request Direct
            Contact” appear instantly under that listing.
          </p>
        </div>
        {isPreviewMode && (
          <button
            type="button"
            onClick={loginDemoSeller}
            className="inline-flex h-8 shrink-0 cursor-pointer items-center gap-1 rounded-full bg-[var(--ink)] px-3.5 text-[11px] font-bold text-[var(--bg)]"
          >
            <Lock className="h-3 w-3" />
            <span>Sign in as Demo Seller</span>
          </button>
        )}
      </div>

      {/* KPI Row: 2x2 mobile / 4-col tablet+PC */}
      <section className="mt-6 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        {[
          {
            label: 'Active Listings',
            value: metrics.activeCount,
            sub: `${sellerPlots.length} total posts`,
            icon: Building2,
          },
          {
            label: 'Total Views / Saves',
            value: metrics.totalViews.toLocaleString('en-IN'),
            sub: `${metrics.totalSaves} buyer saves`,
            icon: Eye,
          },
          {
            label: 'Interested Buyers',
            value: metrics.interestedCount,
            sub: `${metrics.pendingCount} pending reply`,
            icon: Users,
          },
          {
            label: 'Number Requests',
            value: metrics.numberReqCount,
            sub: metrics.highestOffer > 0 ? `Top offer ${formatInrCompact(metrics.highestOffer)}` : 'No offers yet',
            icon: PhoneCall,
          },
        ].map((kpi) => {
          const Icon = kpi.icon;
          return (
            <div key={kpi.label} className="kpi-gradient rounded-2xl border border-[var(--border)] p-4 sm:p-5">
              <div className="flex items-center justify-between gap-2">
                <p className="text-[11px] font-bold uppercase tracking-wide text-[var(--ink-subtle)]">
                  {kpi.label}
                </p>
                <Icon className="h-4 w-4 text-[var(--primary)]" />
              </div>
              <p className="tabular mt-2 text-2xl font-extrabold text-[var(--ink)] sm:text-[28px]">
                {kpi.value}
              </p>
              <p className="mt-0.5 text-xs text-[var(--ink-muted)]">{kpi.sub}</p>
            </div>
          );
        })}
      </section>

      {/* Blocked buyers drawer */}
      {showBlocked && (
        <section className="soft-card mt-4 rounded-2xl p-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-[var(--ink)]">Blocked Buyers</h2>
            <button type="button" onClick={() => setShowBlocked(false)} className="cursor-pointer text-xs font-semibold text-[var(--ink-subtle)]">Close</button>
          </div>
          {blockedBuyers.length === 0 ? (
            <p className="mt-2 text-xs text-[var(--ink-muted)]">No blocked buyers yet. Use “Block” on any spam inquiry below.</p>
          ) : (
            <div className="mt-2.5 flex flex-wrap gap-2">
              {blockedBuyers.map((key) => (
                <span key={key} className="inline-flex items-center gap-2 rounded-full bg-[var(--surface-alt)] px-3 py-1 text-xs font-medium text-[var(--ink)]">
                  <span>{key}</span>
                  <button
                    type="button"
                    onClick={() => unblockBuyer(key)}
                    className="cursor-pointer font-bold text-[var(--primary)] hover:underline"
                  >
                    Unblock
                  </button>
                </span>
              ))}
            </div>
          )}
        </section>
      )}

      {/* Hidden by community reports */}
      {hiddenPlots.length > 0 && (
        <section className="mt-5 rounded-2xl border border-[var(--danger-ink)]/30 bg-[var(--danger-bg)]/45 p-4">
          <h2 className="text-sm font-bold text-[var(--danger-ink)]">
            Auto-hidden listings ({hiddenPlots.length}) — reached 3 community flags
          </h2>
          <div className="mt-2 space-y-2">
            {hiddenPlots.map((p) => (
              <div key={p.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-[var(--surface)] px-3.5 py-2 text-xs">
                <span className="font-semibold text-[var(--ink)]">{p.title}</span>
                <button
                  type="button"
                  onClick={() => restoreHiddenListing(p.id)}
                  className="cursor-pointer rounded-full bg-[var(--primary)] px-3 py-1 text-[11px] font-bold text-[var(--primary-ink)]"
                >
                  Restore (demo)
                </button>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Seller Listings — each with INTERESTED BUYERS LIST BELOW */}
      <section className="mt-7 space-y-6">
        {sellerPlots.length === 0 ? (
          <div className="soft-card rounded-3xl p-12 text-center">
            <p className="text-base font-bold text-[var(--ink)]">No seller listings yet</p>
            <p className="mt-1 text-sm text-[var(--ink-muted)]">Publish your first plot free to receive buyer interest, offers, and number requests.</p>
            <button
              type="button"
              onClick={() => navigate('post')}
              className="mt-4 cursor-pointer rounded-full bg-[var(--primary)] px-5 py-2.5 text-xs font-bold text-[var(--primary-ink)]"
            >
              Post a Plot Free
            </button>
          </div>
        ) : (
          sellerPlots.map((plot) => {
            const leads = inquiriesByPlot[plot.id] ?? [];
            const numReqCount = leads.filter((l) => l.requestedNumber).length;
            const topOffer = leads.reduce(
              (max, l) => (l.offerAmountInr && l.offerAmountInr > max ? l.offerAmountInr : max),
              0,
            );
            const freshness = getFreshness(plot.lastConfirmedAt);
            const isExpanded = !collapsedIds[plot.id];

            return (
              <article key={plot.id} className="soft-card overflow-hidden rounded-3xl">
                {/* Listing Top Summary Row */}
                <div className="flex flex-col gap-4 p-4 sm:p-5 lg:flex-row lg:items-center lg:justify-between">
                  <div className="flex min-w-0 gap-3.5">
                    <button
                      type="button"
                      onClick={() => navigate('plot', plot.id)}
                      className="h-20 w-24 shrink-0 cursor-pointer overflow-hidden rounded-xl bg-[var(--surface-alt)] sm:h-24 sm:w-32"
                    >
                      {thumbErrors[plot.id] ? (
                        <div className="flex h-full w-full items-center justify-center text-[var(--primary)]">
                          <MapPin className="h-6 w-6" />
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
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span
                          className={`rounded-full px-2 py-0.5 text-[10.5px] font-bold ${
                            plot.status === 'Active'
                              ? 'bg-[var(--primary-soft)] text-[var(--primary)]'
                              : 'bg-neutral-900 text-white'
                          }`}
                        >
                          {plot.status}
                        </span>
                        {plot.inquiriesPaused && (
                          <span className="rounded-full bg-[var(--warn-bg)] px-2 py-0.5 text-[10.5px] font-bold text-[var(--warn-ink)]">
                            Requests paused
                          </span>
                        )}
                        <span className="text-[11px] text-[var(--ink-subtle)]">{freshness.label}</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => navigate('plot', plot.id)}
                        className="mt-1 line-clamp-1 cursor-pointer text-left text-[15px] font-extrabold text-[var(--ink)] hover:text-[var(--primary)] sm:text-base"
                      >
                        {plot.title}
                      </button>
                      <p className="mt-0.5 truncate text-xs text-[var(--ink-muted)]">
                        {plot.locality}, {plot.city} · {plot.surveyPlotNo}
                      </p>
                      <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs">
                        <span className="tabular font-extrabold text-[var(--ink)]">{formatInrCompact(plot.priceInr)}</span>
                        <span className="tabular font-semibold text-[var(--primary)]">{formatRate(plot.priceInr, plot.areaSqFt, displayUnit)}</span>
                        <span className="tabular text-[var(--ink-muted)]">{formatArea(plot.areaSqFt, displayUnit)}</span>
                      </div>
                    </div>
                  </div>

                  {/* Mini metrics & Actions */}
                  <div className="flex flex-col gap-3 lg:items-end">
                    <div className="grid grid-cols-4 gap-2 text-center sm:flex sm:gap-3">
                      {[
                        { icon: Eye, val: plot.viewsCount, lbl: 'Views' },
                        { icon: Heart, val: plot.savesCount, lbl: 'Saves' },
                        { icon: Users, val: leads.length, lbl: 'Interested' },
                        { icon: PhoneCall, val: numReqCount, lbl: 'No. Req' },
                      ].map((m) => {
                        const Icon = m.icon;
                        return (
                          <div key={m.lbl} className="rounded-xl bg-[var(--surface-alt)] px-2.5 py-1.5 sm:min-w-[68px]">
                            <div className="inline-flex items-center justify-center gap-1 text-xs font-extrabold text-[var(--ink)]">
                              <Icon className="h-3 w-3 text-[var(--primary)]" />
                              <span className="tabular">{m.val}</span>
                            </div>
                            <p className="text-[10px] font-medium text-[var(--ink-subtle)]">{m.lbl}</p>
                          </div>
                        );
                      })}
                    </div>

                    <div className="flex flex-wrap gap-1.5">
                      <button
                        type="button"
                        onClick={() => setEditingPlot(plot)}
                        className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-full border border-[var(--border-strong)] bg-[var(--surface)] px-3 text-[11.5px] font-semibold text-[var(--ink)] hover:bg-[var(--surface-alt)]"
                      >
                        <Edit3 className="h-3 w-3" /> Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => refreshListingFreshness(plot.id)}
                        className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-full border border-[var(--border)] px-3 text-[11.5px] font-semibold text-[var(--ink)] hover:bg-[var(--surface-alt)]"
                      >
                        <RefreshCw className="h-3 w-3" /> Available
                      </button>
                      <button
                        type="button"
                        onClick={() => togglePauseInquiries(plot.id)}
                        className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-full border border-[var(--border)] px-3 text-[11.5px] font-semibold text-[var(--ink)] hover:bg-[var(--surface-alt)]"
                      >
                        {plot.inquiriesPaused ? <PlayCircle className="h-3 w-3" /> : <PauseCircle className="h-3 w-3" />}
                        {plot.inquiriesPaused ? 'Resume' : 'Pause'}
                      </button>
                      <button
                        type="button"
                        onClick={() => toggleSoldStatus(plot.id)}
                        className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-full border border-[var(--border)] px-3 text-[11.5px] font-semibold text-[var(--ink)] hover:bg-[var(--surface-alt)]"
                      >
                        <CheckCircle2 className="h-3 w-3" />
                        {plot.status === 'Sold' ? 'Re-open' : 'Mark Sold'}
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteListing(plot.id)}
                        aria-label={`Delete ${plot.title}`}
                        className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-[var(--border)] text-[var(--danger-ink)] hover:bg-[var(--danger-bg)]"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                </div>

                {/* BELOW THIS POST: Interested Buyers, Offers & Number Requests List */}
                <div className="border-t border-[var(--border)] bg-[var(--surface-alt)]/55">
                  <button
                    type="button"
                    onClick={() => toggleCollapse(plot.id)}
                    className="flex w-full cursor-pointer items-center justify-between gap-2 px-4 py-3 text-left sm:px-5"
                  >
                    <div className="flex flex-wrap items-center gap-2 text-xs font-bold text-[var(--ink)]">
                      <MessageSquare className="h-4 w-4 text-[var(--primary)]" />
                      <span>
                        Interested Buyers &amp; Offers ({leads.length})
                      </span>
                      <span className="rounded-full bg-[var(--surface)] px-2 py-0.5 text-[11px] font-semibold text-[var(--ink-muted)]">
                        {numReqCount} number {numReqCount === 1 ? 'request' : 'requests'}
                      </span>
                      {topOffer > 0 && (
                        <span className="inline-flex items-center gap-0.5 rounded-full bg-[var(--primary-soft)] px-2 py-0.5 text-[11px] font-bold text-[var(--primary)]">
                          <IndianRupee className="h-3 w-3" />
                          Top offer {formatInrCompact(topOffer)}
                        </span>
                      )}
                    </div>
                    {isExpanded ? (
                      <ChevronUp className="h-4 w-4 text-[var(--ink-subtle)]" />
                    ) : (
                      <ChevronDown className="h-4 w-4 text-[var(--ink-subtle)]" />
                    )}
                  </button>

                  {isExpanded && (
                    <div className="px-4 pb-4 sm:px-5 sm:pb-5">
                      {leads.length === 0 ? (
                        <div className="rounded-2xl border border-dashed border-[var(--border-strong)] bg-[var(--surface)] px-4 py-6 text-center text-xs text-[var(--ink-muted)]">
                          No buyer requests yet for this plot. Keep availability refreshed for better buyer confidence.
                        </div>
                      ) : (
                        <>
                          {/* Mobile Card List (< lg) */}
                          <div className="space-y-3 lg:hidden">
                            {leads.map((lead) => {
                              const diffPct = lead.offerAmountInr
                                ? Math.round(((lead.offerAmountInr - plot.priceInr) / plot.priceInr) * 100)
                                : null;
                              const buyerKey = (lead.buyerEmail || lead.buyerName).toLowerCase();
                              return (
                                <div key={lead.id} className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-3.5">
                                  <div className="flex flex-wrap items-start justify-between gap-2">
                                    <div>
                                      <p className="text-sm font-bold text-[var(--ink)]">{lead.buyerName}</p>
                                      <p className="text-[11px] text-[var(--ink-muted)]">
                                        {lead.buyerCity || 'India'} · {lead.buyerPhoneMasked || 'Hidden'} · {lead.buyerEmail || 'Relay only'}
                                      </p>
                                    </div>
                                    <span className={`rounded-full px-2 py-0.5 text-[10.5px] font-bold ${STATUS_STYLES[lead.sellerStatus]}`}>
                                      {lead.sellerStatus}
                                    </span>
                                  </div>

                                  <div className="mt-2.5 flex flex-wrap gap-1.5 text-[11px]">
                                    <span className="rounded-lg bg-[var(--surface-alt)] px-2 py-1 font-bold text-[var(--ink)]">
                                      Offer:{' '}
                                      <span className="tabular text-[var(--primary)]">
                                        {lead.offerAmountInr ? formatInrCompact(lead.offerAmountInr) : 'Not quoted'}
                                      </span>
                                      {diffPct !== null && (
                                        <span className="ml-1 font-medium text-[var(--ink-subtle)]">
                                          ({diffPct >= 0 ? `+${diffPct}` : diffPct}%)
                                        </span>
                                      )}
                                    </span>
                                    <span
                                      className={`rounded-lg px-2 py-1 font-bold ${
                                        lead.requestedNumber
                                          ? 'bg-[var(--primary-soft)] text-[var(--primary)]'
                                          : 'bg-[var(--surface-alt)] text-[var(--ink-subtle)]'
                                      }`}
                                    >
                                      Number Req: {lead.requestedNumber ? 'Yes' : 'No'}
                                    </span>
                                    <span className="rounded-lg bg-[var(--surface-alt)] px-2 py-1 text-[var(--ink-muted)]">
                                      {lead.preferredSlot}
                                    </span>
                                  </div>

                                  <p className="mt-2 text-xs leading-relaxed text-[var(--ink-muted)]">{lead.message}</p>

                                  <div className="mt-3 flex flex-wrap gap-1.5">
                                    {lead.requestedNumber && (
                                      <button
                                        type="button"
                                        onClick={() => respondToInquiry(lead.id, 'Number Shared')}
                                        className="h-8 cursor-pointer rounded-full bg-[var(--primary)] px-3 text-[11px] font-bold text-[var(--primary-ink)]"
                                      >
                                        Share Masked No.
                                      </button>
                                    )}
                                    <button
                                      type="button"
                                      onClick={() => respondToInquiry(lead.id, 'Approved')}
                                      className="h-8 cursor-pointer rounded-full border border-[var(--border-strong)] px-3 text-[11px] font-semibold text-[var(--ink)]"
                                    >
                                      Approve
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => respondToInquiry(lead.id, 'Contacted')}
                                      className="h-8 cursor-pointer rounded-full border border-[var(--border)] px-3 text-[11px] font-semibold text-[var(--ink)]"
                                    >
                                      Contacted
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => respondToInquiry(lead.id, 'Declined')}
                                      className="h-8 cursor-pointer rounded-full border border-[var(--border)] px-3 text-[11px] font-semibold text-[var(--danger-ink)]"
                                    >
                                      Decline
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => blockBuyer(buyerKey)}
                                      className="h-8 cursor-pointer rounded-full px-2.5 text-[11px] font-semibold text-[var(--ink-subtle)] hover:bg-[var(--danger-bg)] hover:text-[var(--danger-ink)]"
                                    >
                                      Block
                                    </button>
                                  </div>
                                </div>
                              );
                            })}
                          </div>

                          {/* Tablet/PC Crisp Data Table (lg+) */}
                          <div className="hidden overflow-x-auto rounded-2xl border border-[var(--border)] bg-[var(--surface)] lg:block">
                            <table className="w-full min-w-[820px] border-collapse text-left text-xs">
                              <thead>
                                <tr className="border-b border-[var(--border)] bg-[var(--surface-alt)]/70 text-[10.5px] font-bold uppercase tracking-wider text-[var(--ink-subtle)]">
                                  <th className="px-3.5 py-2.5">Buyer Details</th>
                                  <th className="px-3.5 py-2.5">Offer Amount</th>
                                  <th className="px-3.5 py-2.5">Number Req.</th>
                                  <th className="px-3.5 py-2.5">Slot &amp; Message</th>
                                  <th className="px-3.5 py-2.5">Status</th>
                                  <th className="px-3.5 py-2.5 text-right">Actions</th>
                                </tr>
                              </thead>
                              <tbody className="divide-y divide-[var(--border)]">
                                {leads.map((lead) => {
                                  const diffPct = lead.offerAmountInr
                                    ? Math.round(((lead.offerAmountInr - plot.priceInr) / plot.priceInr) * 100)
                                    : null;
                                  const buyerKey = (lead.buyerEmail || lead.buyerName).toLowerCase();
                                  return (
                                    <tr key={lead.id} className="align-top transition-colors hover:bg-[var(--surface-alt)]/35">
                                      <td className="px-3.5 py-3">
                                        <p className="font-bold text-[var(--ink)]">{lead.buyerName}</p>
                                        <p className="text-[11px] text-[var(--ink-muted)]">{lead.buyerCity || 'India'} · {lead.contactMethod}</p>
                                        <p className="text-[11px] text-[var(--ink-subtle)]">{lead.buyerEmail || 'Relay only'}</p>
                                        <p className="tabular text-[11px] text-[var(--ink-subtle)]">{lead.buyerPhoneMasked || 'Phone hidden'}</p>
                                      </td>
                                      <td className="px-3.5 py-3">
                                        {lead.offerAmountInr ? (
                                          <>
                                            <p className="tabular font-extrabold text-[var(--ink)]">
                                              {formatInrCompact(lead.offerAmountInr)}
                                            </p>
                                            <p className={`text-[11px] font-semibold ${diffPct !== null && diffPct < -10 ? 'text-[var(--warn-ink)]' : 'text-[var(--primary)]'}`}>
                                              {diffPct !== null ? `${diffPct >= 0 ? `+${diffPct}` : diffPct}% vs ask` : ''}
                                            </p>
                                          </>
                                        ) : (
                                          <span className="text-[var(--ink-subtle)]">Not quoted</span>
                                        )}
                                      </td>
                                      <td className="px-3.5 py-3">
                                        <span
                                          className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                                            lead.requestedNumber
                                              ? 'bg-[var(--primary-soft)] text-[var(--primary)]'
                                              : 'bg-[var(--surface-alt)] text-[var(--ink-subtle)]'
                                          }`}
                                        >
                                          {lead.requestedNumber ? 'Yes' : 'No'}
                                        </span>
                                      </td>
                                      <td className="max-w-[260px] px-3.5 py-3">
                                        <p className="font-semibold text-[var(--ink)]">{lead.preferredSlot}</p>
                                        <p className="mt-0.5 line-clamp-2 text-[11.5px] text-[var(--ink-muted)]">{lead.message}</p>
                                        <p className="mt-1 text-[10.5px] text-[var(--ink-subtle)]">
                                          {lead.id} · {new Date(lead.createdAt).toLocaleDateString('en-IN')}
                                        </p>
                                      </td>
                                      <td className="px-3.5 py-3">
                                        <span className={`inline-block rounded-full px-2.5 py-0.5 text-[11px] font-bold ${STATUS_STYLES[lead.sellerStatus]}`}>
                                          {lead.sellerStatus}
                                        </span>
                                      </td>
                                      <td className="px-3.5 py-3 text-right">
                                        <div className="flex flex-wrap justify-end gap-1">
                                          {lead.requestedNumber && (
                                            <button
                                              type="button"
                                              onClick={() => respondToInquiry(lead.id, 'Number Shared')}
                                              className="cursor-pointer rounded-full bg-[var(--primary)] px-2.5 py-1 text-[11px] font-bold text-[var(--primary-ink)] hover:bg-[var(--primary-hover)]"
                                            >
                                              Share No.
                                            </button>
                                          )}
                                          <button
                                            type="button"
                                            onClick={() => respondToInquiry(lead.id, 'Approved')}
                                            className="cursor-pointer rounded-full border border-[var(--border-strong)] px-2.5 py-1 text-[11px] font-semibold text-[var(--ink)] hover:bg-[var(--surface-alt)]"
                                          >
                                            Approve
                                          </button>
                                          <button
                                            type="button"
                                            onClick={() => respondToInquiry(lead.id, 'Contacted')}
                                            className="cursor-pointer rounded-full border border-[var(--border)] px-2.5 py-1 text-[11px] font-semibold text-[var(--ink)] hover:bg-[var(--surface-alt)]"
                                          >
                                            Contacted
                                          </button>
                                          <button
                                            type="button"
                                            onClick={() => respondToInquiry(lead.id, 'Declined')}
                                            className="cursor-pointer rounded-full border border-[var(--border)] px-2.5 py-1 text-[11px] font-semibold text-[var(--danger-ink)] hover:bg-[var(--danger-bg)]"
                                          >
                                            Decline
                                          </button>
                                          <button
                                            type="button"
                                            onClick={() => blockBuyer(buyerKey)}
                                            title="Block spam buyer"
                                            className="cursor-pointer rounded-full px-2 py-1 text-[11px] font-semibold text-[var(--ink-subtle)] hover:bg-[var(--danger-bg)] hover:text-[var(--danger-ink)]"
                                          >
                                            Block
                                          </button>
                                        </div>
                                      </td>
                                    </tr>
                                  );
                                })}
                              </tbody>
                            </table>
                          </div>
                        </>
                      )}
                    </div>
                  )}
                </div>
              </article>
            );
          })
        )}
      </section>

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
