import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  Check,
  Clock,
  Compass,
  Droplets,
  ExternalLink,
  Eye,
  Fence,
  Flag,
  Heart,
  Landmark,
  Lock,
  MapPin,
  Printer,
  Route,
  Scale,
  Share2,
  ShieldAlert,
  UserCheck,
  Users,
  Zap,
} from 'lucide-react';
import { STATE_MAP } from '../data/india';
import { useOpenZamin } from '../context/OpenZaminContext';
import { PlotCard } from '../components/PlotCard';
import {
  ALL_UNITS,
  UNIT_SHORT,
  estimateStampDuty,
  evaluatePriceOutlier,
  formatArea,
  formatInrCompact,
  formatRate,
  getFreshness,
} from '../utils/land';
import { sanitizeExternalUrl } from '../utils/security';

export const PlotDetailPage: React.FC = () => {
  const {
    activePlotId,
    listings,
    inquiries,
    navigate,
    displayUnit,
    setDisplayUnit,
    savedIds,
    compareIds,
    toggleSave,
    toggleCompare,
    incrementView,
    openContact,
    openReport,
    showToast,
  } = useOpenZamin();

  const plot = listings.find((p) => p.id === activePlotId) ?? null;
  const [activeImgIdx, setActiveImgIdx] = useState(0);
  const [mainImgError, setMainImgError] = useState(false);

  useEffect(() => {
    setActiveImgIdx(0);
    setMainImgError(false);
    if (activePlotId) {
      incrementView(activePlotId);
    }
  }, [activePlotId, incrementView]);

  const similarPlots = useMemo(() => {
    if (!plot) return [];
    return listings
      .filter(
        (p) =>
          p.id !== plot.id &&
          p.status === 'Active' &&
          (p.city === plot.city || p.state === plot.state || p.category === plot.category),
      )
      .slice(0, 3);
  }, [listings, plot]);

  if (!plot) {
    return (
      <main className="mx-auto max-w-3xl px-4 py-20 text-center">
        <h1 className="text-2xl font-bold text-[var(--ink)]">Plot listing not found</h1>
        <p className="mt-2 text-sm text-[var(--ink-muted)]">
          This listing may have been removed or the link may be outdated.
        </p>
        <button
          type="button"
          onClick={() => navigate('plots')}
          className="mt-5 cursor-pointer rounded-full bg-[var(--primary)] px-5 py-2.5 text-sm font-semibold text-[var(--primary-ink)]"
        >
          Back to all plots
        </button>
      </main>
    );
  }

  const saved = savedIds.includes(plot.id);
  const compared = compareIds.includes(plot.id);
  const stateInfo = STATE_MAP[plot.state];
  const freshness = getFreshness(plot.lastConfirmedAt);
  const outlier = evaluatePriceOutlier(plot, listings);
  const duty = estimateStampDuty(plot.state, plot.priceInr);
  const googleMapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    `${plot.locality}, ${plot.city}, ${plot.state} ${plot.pincode}`,
  )}`;
  const officialPortalUrl = stateInfo ? sanitizeExternalUrl(stateInfo.portalUrl) : null;
  const plotInterestCount = inquiries.filter((i) => i.plotId === plot.id).length;

  const handleShare = async () => {
    const shareUrl = `${window.location.origin}${window.location.pathname}#/plot/${encodeURIComponent(plot.id)}`;
    try {
      await navigator.clipboard.writeText(shareUrl);
      showToast('Listing link copied', 'success');
    } catch {
      showToast('Copy link from your browser address bar', 'info');
    }
  };

  const docTone = (val: string) =>
    val === 'Yes'
      ? 'bg-[var(--primary-soft)] text-[var(--primary)]'
      : val === 'In Process' || val === 'Not Sure'
        ? 'bg-[var(--warn-bg)] text-[var(--warn-ink)]'
        : 'bg-[var(--surface-alt)] text-[var(--ink-muted)]';

  return (
    <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
      {/* Top breadcrumb & actions */}
      <div className="no-print flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => navigate('plots')}
          className="inline-flex cursor-pointer items-center gap-1.5 text-sm font-semibold text-[var(--ink-muted)] hover:text-[var(--ink)]"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>All plots</span>
        </button>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--surface)] px-3 text-xs font-semibold text-[var(--ink)] hover:bg-[var(--surface-alt)]"
            title="Print or save PDF spec sheet"
          >
            <Printer className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Print Sheet</span>
          </button>
          <button
            type="button"
            onClick={handleShare}
            className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--surface)] px-3 text-xs font-semibold text-[var(--ink)] hover:bg-[var(--surface-alt)]"
          >
            <Share2 className="h-3.5 w-3.5" />
            <span>Share</span>
          </button>
          <button
            type="button"
            onClick={() => toggleCompare(plot.id)}
            className={`inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full border px-3 text-xs font-semibold ${
              compared
                ? 'border-[var(--primary)] bg-[var(--primary-soft)] text-[var(--primary)]'
                : 'border-[var(--border)] bg-[var(--surface)] text-[var(--ink)] hover:bg-[var(--surface-alt)]'
            }`}
          >
            <Scale className="h-3.5 w-3.5" />
            <span>{compared ? 'In compare' : 'Compare'}</span>
          </button>
          <button
            type="button"
            onClick={() => toggleSave(plot.id)}
            className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--surface)] px-3 text-xs font-semibold text-[var(--ink)] hover:bg-[var(--surface-alt)]"
          >
            <Heart className={`h-3.5 w-3.5 ${saved ? 'fill-rose-600 text-rose-600' : ''}`} />
            <span>{saved ? 'Saved' : 'Save'}</span>
          </button>
        </div>
      </div>

      {/* Main grid */}
      <div className="mt-5 grid grid-cols-1 gap-7 lg:grid-cols-[1.45fr_1fr]">
        {/* Left column */}
        <div className="space-y-6">
          {/* Gallery */}
          <div className="overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)]">
            <div className="relative aspect-[16/10] w-full overflow-hidden bg-[var(--surface-alt)]">
              {mainImgError ? (
                <div className="flex h-full w-full flex-col items-center justify-center gap-2 text-[var(--ink-subtle)]">
                  <MapPin className="h-8 w-8 text-[var(--primary)] opacity-70" />
                  <span className="text-sm font-medium">{plot.city}, {plot.state}</span>
                </div>
              ) : (
                <img
                  src={plot.images[activeImgIdx] ?? plot.images[0]}
                  alt={plot.title}
                  onError={() => setMainImgError(true)}
                  className="h-full w-full object-cover"
                />
              )}
              <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
                <span className="rounded-full bg-white/94 px-3 py-1 text-xs font-semibold text-neutral-900 shadow-sm">
                  {plot.category}
                </span>
                <span className="rounded-full bg-[#14532d]/92 px-3 py-1 text-xs font-semibold text-white shadow-sm">
                  {plot.sellerRole}
                </span>
                {plot.status !== 'Active' && (
                  <span className="rounded-full bg-neutral-900 px-3 py-1 text-xs font-semibold text-white">
                    {plot.status}
                  </span>
                )}
              </div>
            </div>
            {plot.images.length > 1 && (
              <div className="no-print flex gap-2 border-t border-[var(--border)] p-3">
                {plot.images.map((img, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => {
                      setActiveImgIdx(i);
                      setMainImgError(false);
                    }}
                    className={`h-14 w-20 cursor-pointer overflow-hidden rounded-lg border-2 bg-[var(--surface-alt)] transition-all ${
                      activeImgIdx === i ? 'border-[var(--primary)]' : 'border-transparent opacity-70 hover:opacity-100'
                    }`}
                  >
                    <img
                      src={img}
                      alt={`View ${i + 1}`}
                      onError={(e) => {
                        e.currentTarget.style.display = 'none';
                      }}
                      className="h-full w-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Title & Location */}
          <div>
            <h1 className="text-2xl font-extrabold leading-tight tracking-tight text-[var(--ink)] sm:text-[28px]">
              {plot.title}
            </h1>
            <p className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-[var(--ink-muted)]">
              <span className="inline-flex items-center gap-1">
                <MapPin className="h-4 w-4 text-[var(--primary)]" />
                {plot.locality}, {plot.city}, {plot.state} — {plot.pincode}
              </span>
              <span className="text-[var(--ink-subtle)]">·</span>
              <span className="tabular font-medium text-[var(--ink)]">Ref: {plot.surveyPlotNo}</span>
            </p>
          </div>

          {/* Alert banners (outlier / stale / hidden) */}
          {outlier && outlier.flag !== 'none' && (
            <div className="flex items-start gap-3 rounded-2xl border border-amber-300/60 bg-[var(--warn-bg)] p-4 text-[13px] leading-relaxed text-[var(--warn-ink)]">
              <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0" />
              <div>
                <p className="font-bold">
                  Price Alert: {outlier.flag === 'low' ? 'Unusually low' : 'Above typical range'} vs local median
                </p>
                <p className="mt-0.5">{outlier.message}</p>
              </div>
            </div>
          )}

          {freshness.isStale && (
            <div className="flex items-start gap-3 rounded-2xl border border-[var(--border-strong)] bg-[var(--surface-alt)] p-4 text-[13px] text-[var(--ink-muted)]">
              <Clock className="mt-0.5 h-5 w-5 shrink-0 text-[var(--warn-ink)]" />
              <p>
                <strong className="text-[var(--ink)]">Unconfirmed listing ({freshness.days} days old):</strong>{' '}
                Seller hasn’t refreshed availability in over 30 days. Confirm it is still unsold before visiting.
              </p>
            </div>
          )}

          {/* Plot specifications grid */}
          <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-base font-bold text-[var(--ink)]">Plot Specifications</h2>
              <div className="no-scrollbar flex items-center gap-1 overflow-x-auto">
                {ALL_UNITS.map((u) => (
                  <button
                    key={u}
                    type="button"
                    onClick={() => setDisplayUnit(u)}
                    className={`cursor-pointer rounded-full px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                      displayUnit === u
                        ? 'bg-[var(--primary)] text-[var(--primary-ink)]'
                        : 'bg-[var(--surface-alt)] text-[var(--ink-muted)] hover:text-[var(--ink)]'
                    }`}
                  >
                    {UNIT_SHORT[u]}
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
              {[
                { label: 'Total Area', val: formatArea(plot.areaSqFt, displayUnit), sub: `${plot.areaSqFt.toLocaleString('en-IN')} sq.ft` },
                { label: 'Dimensions', val: plot.dimensions, sub: plot.cornerPlot ? 'Corner plot' : 'Standard plot' },
                { label: 'Approach Road', val: `${plot.roadWidthFt} ft wide`, sub: `${plot.openSides}-side open` },
                { label: 'Facing', val: plot.facing, sub: plot.gatedLayout ? 'Gated layout' : 'Individual parcel' },
                { label: 'Boundary', val: plot.boundaryWall ? 'Walled / Fenced' : 'Open markers', sub: plot.boundaryWall ? 'Demarcated' : 'Inspect survey pegs' },
                { label: 'Utilities', val: plot.waterAvailable && plot.electricityAvailable ? 'Water + Power' : plot.electricityAvailable ? 'Power nearby' : 'Verify on site', sub: 'Self-declared' },
              ].map((spec) => (
                <div key={spec.label} className="rounded-xl bg-[var(--surface-alt)]/75 p-3">
                  <p className="text-[11px] font-semibold uppercase tracking-wide text-[var(--ink-subtle)]">
                    {spec.label}
                  </p>
                  <p className="tabular mt-1 text-[14px] font-bold text-[var(--ink)]">{spec.val}</p>
                  <p className="text-[11px] text-[var(--ink-muted)]">{spec.sub}</p>
                </div>
              ))}
            </div>

            <p className="mt-4 text-[14px] leading-relaxed text-[var(--ink-muted)]">{plot.description}</p>

            <div className="mt-4 flex flex-wrap gap-2">
              {plot.highlights.map((h) => (
                <span
                  key={h}
                  className="inline-flex items-center gap-1 rounded-full bg-[var(--surface-alt)] px-3 py-1 text-xs font-medium text-[var(--ink)]"
                >
                  <Check className="h-3 w-3 text-[var(--primary)]" />
                  {h}
                </span>
              ))}
              {plot.boundaryWall && (
                <span className="inline-flex items-center gap-1 rounded-full bg-[var(--surface-alt)] px-3 py-1 text-xs font-medium text-[var(--ink)]">
                  <Fence className="h-3 w-3 text-[var(--primary)]" />
                  Boundary wall
                </span>
              )}
              {plot.waterAvailable && (
                <span className="inline-flex items-center gap-1 rounded-full bg-[var(--surface-alt)] px-3 py-1 text-xs font-medium text-[var(--ink)]">
                  <Droplets className="h-3 w-3 text-[var(--primary)]" />
                  Water access
                </span>
              )}
              {plot.electricityAvailable && (
                <span className="inline-flex items-center gap-1 rounded-full bg-[var(--surface-alt)] px-3 py-1 text-xs font-medium text-[var(--ink)]">
                  <Zap className="h-3 w-3 text-[var(--primary)]" />
                  Power line
                </span>
              )}
              <span className="inline-flex items-center gap-1 rounded-full bg-[var(--surface-alt)] px-3 py-1 text-xs font-medium text-[var(--ink)]">
                <Route className="h-3 w-3 text-[var(--primary)]" />
                {plot.roadWidthFt} ft road
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-[var(--surface-alt)] px-3 py-1 text-xs font-medium text-[var(--ink)]">
                <Compass className="h-3 w-3 text-[var(--primary)]" />
                {plot.facing} facing
              </span>
            </div>
          </section>

          {/* Self-declared land records (legally safe framing!) */}
          <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <h2 className="text-base font-bold text-[var(--ink)]">
                  Seller’s Self-Declared Land Records
                </h2>
                <p className="mt-0.5 text-xs text-[var(--ink-muted)]">
                  <strong>Not verified by OpenZamin.</strong> Cross-check originals on{' '}
                  {stateInfo?.officialPortalHint ?? 'your state land-records portal'} with an independent lawyer.
                </p>
              </div>
              <span className="rounded-full bg-[var(--accent-earth-soft)] px-2.5 py-1 text-[11px] font-semibold text-[var(--accent-earth)]">
                Self-declared only
              </span>
            </div>

            <div className="mt-4 divide-y divide-[var(--border)]">
              {[
                { label: 'Title / Mother Deed copies claimed ready', val: plot.docs.titleDeedAvailable },
                { label: 'Encumbrance Certificate (EC) status', val: plot.docs.encumbranceCert },
                { label: 'Non-Agricultural (NA) / Land Conversion', val: plot.docs.landUseConverted },
                {
                  label: stateInfo?.landRecordLabel ?? 'State Land Record (Khata / 7-12 / Patta)',
                  val: plot.docs.localRecordStatus,
                },
              ].map((doc) => (
                <div key={doc.label} className="flex items-center justify-between gap-3 py-2.5 text-[13px]">
                  <span className="text-[var(--ink)]">{doc.label}</span>
                  <span className={`shrink-0 rounded-full px-2.5 py-0.5 text-[11.5px] font-semibold ${docTone(doc.val)}`}>
                    {doc.val}
                  </span>
                </div>
              ))}
              <div className="flex items-center justify-between gap-3 py-2.5 text-[13px]">
                <span className="text-[var(--ink)]">Declared Layout / Zoning</span>
                <span className="text-right text-xs font-semibold text-[var(--ink-muted)]">
                  {plot.docs.layoutApproval}
                </span>
              </div>
            </div>
            {officialPortalUrl && stateInfo && (
              <a
                href={officialPortalUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="no-print mt-4 inline-flex items-center gap-1.5 rounded-full bg-[var(--primary-soft)] px-3.5 py-2 text-xs font-bold text-[var(--primary)] hover:opacity-90"
              >
                <Landmark className="h-3.5 w-3.5" />
                <span>Verify on {stateInfo.portalName}</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            )}
          </section>

          {/* Price vs Median visual bar */}
          {outlier && (
            <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5">
              <h2 className="text-base font-bold text-[var(--ink)]">Local Rate Check</h2>
              <p className="mt-1 text-xs text-[var(--ink-muted)]">
                Compares this plot’s asking rate against {outlier.peerCount} comparable listings ({outlier.benchmarkLabel}).
              </p>
              <div className="mt-4 grid grid-cols-2 gap-3">
                <div className="rounded-xl bg-[var(--surface-alt)] p-3">
                  <p className="text-[11px] font-semibold uppercase text-[var(--ink-subtle)]">This Plot</p>
                  <p className="tabular mt-0.5 text-lg font-extrabold text-[var(--ink)]">
                    ₹{Math.round(outlier.plotRateSqFt).toLocaleString('en-IN')}/sq.ft
                  </p>
                </div>
                <div className="rounded-xl bg-[var(--surface-alt)] p-3">
                  <p className="text-[11px] font-semibold uppercase text-[var(--ink-subtle)]">Local Median</p>
                  <p className="tabular mt-0.5 text-lg font-extrabold text-[var(--ink)]">
                    ₹{Math.round(outlier.medianRateSqFt).toLocaleString('en-IN')}/sq.ft
                  </p>
                </div>
              </div>
              <div className="mt-3 h-2.5 w-full overflow-hidden rounded-full bg-[var(--surface-alt)]">
                <div
                  className={`h-full rounded-full transition-all ${
                    outlier.flag === 'low'
                      ? 'bg-amber-500'
                      : outlier.flag === 'high'
                        ? 'bg-[var(--accent-earth)]'
                        : 'bg-[var(--primary)]'
                  }`}
                  style={{
                    width: `${Math.min(100, Math.max(12, Math.round((outlier.plotRateSqFt / (outlier.medianRateSqFt * 1.6)) * 100)))}%`,
                  }}
                />
              </div>
              <p className="mt-2 text-xs font-medium text-[var(--ink-muted)]">
                {outlier.deltaPct === 0
                  ? 'Right at the local median.'
                  : `${Math.abs(outlier.deltaPct)}% ${outlier.deltaPct < 0 ? 'below' : 'above'} ${outlier.benchmarkLabel}.`}
              </p>
            </section>
          )}
        </div>

        {/* Right Sticky Action Column */}
        <aside className="space-y-4 lg:sticky lg:top-20 lg:self-start">
          {/* Price & Direct Contact Card */}
          <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-sm">
            <div className="flex items-baseline justify-between gap-2">
              <div>
                <p className="tabular text-3xl font-extrabold tracking-tight text-[var(--ink)]">
                  {formatInrCompact(plot.priceInr)}
                </p>
                <p className="tabular mt-0.5 text-sm font-semibold text-[var(--primary)]">
                  {formatRate(plot.priceInr, plot.areaSqFt, displayUnit)} · {formatArea(plot.areaSqFt, displayUnit)}
                </p>
              </div>
              {plot.negotiable && (
                <span className="rounded-full bg-[var(--surface-alt)] px-2.5 py-1 text-[11px] font-semibold text-[var(--ink-muted)]">
                  Negotiable
                </span>
              )}
            </div>

            <div className="mt-4 flex items-center gap-3 rounded-xl bg-[var(--surface-alt)] p-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[var(--primary-soft)] text-[var(--primary)]">
                <UserCheck className="h-5 w-5" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-bold text-[var(--ink)]">{plot.sellerName}</p>
                <p className="text-xs text-[var(--ink-muted)]">
                  {plot.sellerRole} · {freshness.label}
                </p>
              </div>
            </div>

            <div className="mt-3 grid grid-cols-3 gap-2 rounded-xl bg-[var(--surface-alt)]/70 p-2 text-center text-[11px]">
              <div className="inline-flex items-center justify-center gap-1 font-semibold text-[var(--ink-muted)]">
                <Eye className="h-3.5 w-3.5 text-[var(--primary)]" />
                <span className="tabular">{plot.viewsCount}</span> views
              </div>
              <div className="inline-flex items-center justify-center gap-1 font-semibold text-[var(--ink-muted)]">
                <Heart className="h-3.5 w-3.5 text-[var(--primary)]" />
                <span className="tabular">{plot.savesCount}</span> saves
              </div>
              <div className="inline-flex items-center justify-center gap-1 font-semibold text-[var(--ink-muted)]">
                <Users className="h-3.5 w-3.5 text-[var(--primary)]" />
                <span className="tabular">{plotInterestCount}</span> req.
              </div>
            </div>

            <button
              id="detail-contact-btn"
              type="button"
              disabled={plot.status !== 'Active' || plot.inquiriesPaused}
              onClick={() => openContact(plot.id)}
              className="mt-4 inline-flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[var(--primary)] text-sm font-semibold text-[var(--primary-ink)] transition-colors hover:bg-[var(--primary-hover)] disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Lock className="h-4 w-4" />
              <span>
                {plot.status === 'Sold'
                  ? 'Marked as Sold'
                  : plot.inquiriesPaused
                    ? 'Inquiries paused by seller'
                    : 'Request Direct Contact'}
              </span>
            </button>

            <a
              href={googleMapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-2.5 inline-flex h-10 w-full items-center justify-center gap-1.5 rounded-full border border-[var(--border)] text-xs font-semibold text-[var(--ink)] transition-colors hover:bg-[var(--surface-alt)]"
            >
              <MapPin className="h-3.5 w-3.5 text-[var(--primary)]" />
              <span>Open approx. area on Google Maps</span>
              <ExternalLink className="h-3 w-3 text-[var(--ink-subtle)]" />
            </a>

            <div className="mt-4 flex items-center justify-between border-t border-[var(--border)] pt-3 text-xs text-[var(--ink-subtle)]">
              <span>Flags: {plot.reportCount}/3</span>
              <button
                id="detail-report-btn"
                type="button"
                onClick={() => openReport(plot.id)}
                className="inline-flex cursor-pointer items-center gap-1 font-semibold text-[var(--danger-ink)] hover:underline"
              >
                <Flag className="h-3.5 w-3.5" />
                <span>Report listing</span>
              </button>
            </div>
          </div>

          {/* Indicative Stamp Duty Card */}
          <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5">
            <h2 className="text-sm font-bold text-[var(--ink)]">
              Indicative All-In Cost ({plot.state})
            </h2>
            <div className="mt-3 space-y-2 text-[13px]">
              <div className="flex justify-between text-[var(--ink-muted)]">
                <span>Asking price</span>
                <span className="tabular font-semibold text-[var(--ink)]">{formatInrCompact(plot.priceInr)}</span>
              </div>
              <div className="flex justify-between text-[var(--ink-muted)]">
                <span>Est. Stamp Duty (~{duty.stampDutyPct}%)</span>
                <span className="tabular">{formatInrCompact(duty.stampDutyInr)}</span>
              </div>
              <div className="flex justify-between text-[var(--ink-muted)]">
                <span>Est. Registration (~{duty.registrationPct}%)</span>
                <span className="tabular">{formatInrCompact(duty.registrationInr)}</span>
              </div>
              <div className="flex justify-between border-t border-[var(--border)] pt-2 font-bold text-[var(--ink)]">
                <span>Rough total</span>
                <span className="tabular">{formatInrCompact(duty.totalEstimatedInr)}</span>
              </div>
            </div>
            <p className="mt-2.5 text-[11px] leading-relaxed text-[var(--ink-subtle)]">
              Indicative estimate only. Actual duty varies by gender concession, circle/guidance rate,
              and local cess. Verify on {stateInfo?.officialPortalHint ?? 'state portal'}.
            </p>
          </div>

          {/* Pre-Token Safety Card */}
          <div className="rounded-2xl bg-[var(--warn-bg)] p-4 text-[12px] leading-relaxed text-[var(--warn-ink)]">
            <div className="flex items-start gap-2">
              <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" />
              <div>
                <p className="font-bold">Buyer Safety Reminder</p>
                <ul className="mt-1.5 list-disc space-y-1 pl-4">
                  <li>Never pay visit fees or token money before seeing original deeds.</li>
                  <li>Match survey number, boundaries &amp; owner ID at the Sub-Registrar Office.</li>
                  <li>Engage your own independent lawyer — not one suggested by the seller.</li>
                </ul>
              </div>
            </div>
          </div>
        </aside>
      </div>

      {/* Similar plots */}
      {similarPlots.length > 0 && (
        <section className="mt-14 border-t border-[var(--border)] pt-8">
          <h2 className="text-lg font-extrabold text-[var(--ink)]">Similar plots to compare</h2>
          <div className="mt-4 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {similarPlots.map((p) => (
              <PlotCard key={p.id} plot={p} allPlots={listings} />
            ))}
          </div>
        </section>
      )}
    </main>
  );
};
