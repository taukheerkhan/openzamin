import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  Check,
  Compass,
  Droplets,
  ExternalLink,
  Fence,
  Flag,
  Heart,
  Lock,
  MapPin,
  Printer,
  Route,
  Share2,
  Shield,
  ShieldAlert,
  UserCheck,
  Zap,
} from 'lucide-react';
import { STATE_MAP } from '../data/india';
import { useOpenZamin } from '../context/OpenZaminContext';
import { PlotCard } from '../components/PlotCard';
import { ALL_UNITS, UNIT_SHORT, formatArea, formatInrCompact, formatRate } from '../utils/land';

export const PlotDetailPage: React.FC = () => {
  const {
    activePlotId,
    listings,
    navigate,
    displayUnit,
    setDisplayUnit,
    savedIds,
    toggleSave,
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
          Back to Explore
        </button>
      </main>
    );
  }

  const saved = savedIds.includes(plot.id);
  const stateInfo = STATE_MAP[plot.state];
  const googleMapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    `${plot.locality}, ${plot.city}, ${plot.state} ${plot.pincode}`,
  )}`;

  const handleShare = async () => {
    const shareUrl = `${window.location.origin}${window.location.pathname}#/plot/${encodeURIComponent(plot.id)}`;
    const summary = `${plot.title} — ${formatInrCompact(plot.priceInr)} (${formatArea(plot.areaSqFt, displayUnit)}, ${plot.roadWidthFt} ft road, ${plot.facing}) in ${plot.locality}, ${plot.city}, ${plot.state}.\n${shareUrl}`;
    try {
      await navigator.clipboard.writeText(summary);
      showToast('Plot summary & link copied', 'success');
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
    <main className="mx-auto max-w-6xl px-4 py-6 pb-12 sm:px-6 lg:px-8">
      {/* Top breadcrumb & quick actions */}
      <div className="no-print flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => navigate('plots')}
          className="inline-flex cursor-pointer items-center gap-1.5 text-sm font-semibold text-[var(--ink-muted)] hover:text-[var(--ink)]"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Explore</span>
        </button>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--surface)] px-3 text-xs font-semibold text-[var(--ink)] hover:bg-[var(--surface-alt)]"
            title="Print or save PDF spec sheet"
          >
            <Printer className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Print</span>
          </button>
          <button
            type="button"
            onClick={handleShare}
            className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--surface)] px-3 text-xs font-semibold text-[var(--ink)] hover:bg-[var(--surface-alt)]"
          >
            <Share2 className="h-3.5 w-3.5" />
            <span>Share</span>
          </button>
          <button
            type="button"
            onClick={() => toggleSave(plot.id)}
            className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--surface)] px-3 text-xs font-semibold text-[var(--ink)] hover:bg-[var(--surface-alt)]"
          >
            <Heart className={`h-3.5 w-3.5 ${saved ? 'fill-[var(--ink)] text-[var(--ink)]' : ''}`} />
            <span>{saved ? 'Saved' : 'Save'}</span>
          </button>
        </div>
      </div>

      {/* 1. FIRST: Photo + Price Details & Direct Contact immediately at top */}
      <section className="mt-5 grid grid-cols-1 gap-6 lg:grid-cols-[1.25fr_1fr] lg:items-start">
        {/* Photo Gallery */}
        <div className="overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)]">
          <div className="relative aspect-[16/10] w-full overflow-hidden bg-[var(--surface-alt)]">
            {mainImgError ? (
              <div className="flex h-full w-full flex-col items-center justify-center gap-2 text-[var(--ink-subtle)]">
                <MapPin className="h-8 w-8 text-[var(--primary)] opacity-75" />
                <span className="text-sm font-medium">
                  {plot.city}, {plot.state}
                </span>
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
              <span className="rounded-full bg-white px-3 py-1 text-xs font-semibold text-[#111111] shadow-xs">
                {plot.category}
              </span>
              <span className="rounded-full bg-[#111111] px-3 py-1 text-xs font-semibold text-white shadow-xs">
                {plot.sellerRole}
              </span>
              {plot.status !== 'Active' && (
                <span className="rounded-full bg-[#1a1917] px-3 py-1 text-xs font-semibold text-white">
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

        {/* Price Details + Direct Contact FIRST */}
        <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-6">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1 rounded-full bg-[var(--accent-earth-soft)] px-2.5 py-1 text-[11.5px] font-semibold text-[var(--accent-earth)]">
              <Shield className="h-3.5 w-3.5" />
              <span>{plot.docs.layoutApproval}</span>
            </span>
          </div>

          <h1 className="mt-3 font-display text-[22px] font-bold leading-snug tracking-tight text-[var(--ink)] sm:text-[24px]">
            {plot.title}
          </h1>
          <p className="mt-1.5 flex items-center gap-1.5 text-[13.5px] text-[var(--ink-subtle)]">
            <MapPin className="h-4 w-4 shrink-0 text-[var(--primary)]" />
            <span>
              {plot.locality}, {plot.city}, {plot.state} — {plot.pincode}
            </span>
          </p>

          {/* Price Details Block */}
          <div className="mt-5 rounded-xl bg-[var(--band)] p-4">
            <div className="flex items-baseline justify-between gap-2">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wide text-[var(--ink-subtle)]">
                  Asking Price
                </p>
                <p className="tabular mt-0.5 text-[30px] font-extrabold leading-tight tracking-tight text-[var(--ink)]">
                  {formatInrCompact(plot.priceInr)}
                </p>
              </div>
              {plot.negotiable && (
                <span className="rounded-full border border-[var(--border-strong)] bg-[var(--surface)] px-2.5 py-1 text-[11.5px] font-semibold text-[var(--ink-muted)]">
                  Negotiable
                </span>
              )}
            </div>

            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border)] pt-3">
              <span className="tabular text-[13.5px] font-semibold text-[var(--primary)]">
                {formatRate(plot.priceInr, plot.areaSqFt, displayUnit)}
              </span>
              <span className="tabular text-[13px] font-medium text-[var(--ink-muted)]">
                {formatArea(plot.areaSqFt, displayUnit)}
              </span>
            </div>
          </div>

          {/* Direct Contact Block */}
          <div className="mt-4 flex items-center gap-3 rounded-xl border border-[var(--border)] p-3.5">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[var(--primary-soft)] text-[var(--primary)]">
              <UserCheck className="h-5 w-5" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-[14px] font-bold text-[var(--ink)]">{plot.sellerName}</p>
              <p className="text-[12px] text-[var(--ink-subtle)]">{plot.sellerRole}</p>
            </div>
          </div>

          <button
            id="detail-contact-btn"
            type="button"
            disabled={plot.status !== 'Active' || plot.inquiriesPaused}
            onClick={() => openContact(plot.id)}
            className="mt-4 inline-flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[var(--primary)] text-[14px] font-semibold text-[var(--primary-ink)] transition-colors hover:bg-[var(--primary-hover)] disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Lock className="h-4 w-4" />
            <span>
              {plot.status === 'Sold'
                ? 'Marked as Sold'
                : plot.inquiriesPaused
                  ? 'Inquiries paused by seller'
                  : 'Contact Owner'}
            </span>
          </button>

          <a
            href={googleMapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-2.5 inline-flex h-10 w-full items-center justify-center gap-1.5 rounded-full border border-[var(--border-strong)] text-xs font-semibold text-[var(--ink)] transition-colors hover:bg-[var(--surface-alt)]"
          >
            <MapPin className="h-3.5 w-3.5 text-[var(--primary)]" />
            <span>Open approx. area on Google Maps</span>
            <ExternalLink className="h-3 w-3 text-[var(--ink-subtle)]" />
          </a>

          <div className="mt-4 flex items-center justify-between border-t border-[var(--border)] pt-3 text-xs text-[var(--ink-subtle)]">
            <span className="tabular">Ref: {plot.surveyPlotNo}</span>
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
      </section>

      {/* 2. ESSENTIAL PLOT DETAILS */}
      <section className="mt-7 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-[18px] font-bold text-[var(--ink)]">Essential Details</h2>
          <div className="no-scrollbar flex items-center gap-1 overflow-x-auto">
            {ALL_UNITS.map((u) => (
              <button
                key={u}
                type="button"
                onClick={() => setDisplayUnit(u)}
                className={`cursor-pointer rounded-full px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                  displayUnit === u
                    ? 'bg-[var(--ink)] text-[var(--bg)]'
                    : 'bg-[var(--surface-alt)] text-[var(--ink-muted)] hover:text-[var(--ink)]'
                }`}
              >
                {UNIT_SHORT[u]}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {[
            { label: 'Plot Area', val: formatArea(plot.areaSqFt, displayUnit), sub: `${plot.areaSqFt.toLocaleString('en-IN')} sq.ft` },
            { label: 'Dimensions', val: plot.dimensions, sub: plot.cornerPlot ? 'Corner plot' : 'Standard plot' },
            { label: 'Road Width', val: `${plot.roadWidthFt} ft wide`, sub: `${plot.openSides}-side open` },
            { label: 'Facing', val: plot.facing, sub: plot.gatedLayout ? 'Gated layout' : 'Individual parcel' },
            { label: 'Boundary', val: plot.boundaryWall ? 'Walled / Fenced' : 'Open markers', sub: plot.boundaryWall ? 'Demarcated' : 'Check survey pegs' },
            {
              label: 'Utilities',
              val: plot.waterAvailable && plot.electricityAvailable ? 'Water + Power' : plot.electricityAvailable ? 'Power nearby' : 'Verify on site',
              sub: 'Self-declared',
            },
            { label: 'Authority / Zoning', val: plot.docs.layoutApproval, sub: 'Self-declared' },
            { label: 'Survey / Plot No.', val: plot.surveyPlotNo, sub: plot.city },
          ].map((spec) => (
            <div key={spec.label} className="rounded-xl bg-[var(--band)] p-3.5">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-[var(--ink-subtle)]">
                {spec.label}
              </p>
              <p className="tabular mt-1 text-[14px] font-bold text-[var(--ink)]">{spec.val}</p>
              <p className="mt-0.5 text-[11px] text-[var(--ink-muted)]">{spec.sub}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 3. REMAINING DETAILS IN ORDER */}
      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* About this plot */}
        <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-6">
          <h2 className="text-[18px] font-bold text-[var(--ink)]">About this Plot</h2>
          <p className="mt-3 text-[14.5px] leading-[1.65] text-[var(--ink-muted)]">
            {plot.description}
          </p>
          <div className="mt-5 flex flex-wrap gap-2">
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

        {/* Self-declared land records */}
        <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-6">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <h2 className="text-[18px] font-bold text-[var(--ink)]">
                Self-Declared Land Records
              </h2>
              <p className="mt-0.5 text-xs text-[var(--ink-subtle)]">
                Not verified by OpenZamin — verify original deeds with your own lawyer.
              </p>
            </div>
            <span className="rounded-full bg-[var(--accent-earth-soft)] px-2.5 py-1 text-[11px] font-semibold text-[var(--accent-earth)]">
              Self-declared
            </span>
          </div>

          <div className="mt-4 divide-y divide-[var(--border)]">
            {[
              { label: 'Title / Mother Deed copies', val: plot.docs.titleDeedAvailable },
              { label: 'Encumbrance Certificate (EC)', val: plot.docs.encumbranceCert },
              { label: 'NA / Land Conversion', val: plot.docs.landUseConverted },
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
              <span className="text-[var(--ink)]">Authority / Zoning</span>
              <span className="text-right text-xs font-semibold text-[var(--ink-muted)]">
                {plot.docs.layoutApproval}
              </span>
            </div>
            {plot.docs.reraNumber && (
              <div className="flex items-center justify-between gap-3 py-2.5 text-[13px]">
                <span className="text-[var(--ink)]">RERA No. (self-declared)</span>
                <span className="tabular text-right text-xs font-semibold text-[var(--ink-muted)]">
                  {plot.docs.reraNumber}
                </span>
              </div>
            )}
          </div>
        </section>
      </div>

      {/* Buyer Safety Reminder */}
      <div className="mt-6 rounded-2xl bg-[var(--warn-bg)] p-5 text-[12.5px] leading-relaxed text-[var(--warn-ink)]">
        <div className="flex items-start gap-2.5">
          <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" />
          <div>
            <p className="font-bold">Buyer Safety Reminder</p>
            <p className="mt-1">
              Never pay visit fees or token money before seeing original deeds. Match survey number,
              boundaries, and owner ID at the Sub-Registrar Office with your own independent lawyer.
            </p>
          </div>
        </div>
      </div>

      {/* Similar plots */}
      {similarPlots.length > 0 && (
        <section className="mt-12 border-t border-[var(--border)] pt-8">
          <h2 className="text-[18px] font-bold text-[var(--ink)]">Similar plots</h2>
          <div className="mt-4 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {similarPlots.map((p) => (
              <PlotCard key={p.id} plot={p} />
            ))}
          </div>
        </section>
      )}
    </main>
  );
};
