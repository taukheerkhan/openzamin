import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ExternalLink,
  Flag,
  Heart,
  Lock,
  MapPin,
  Printer,
  Share2,
  ShieldAlert,
  UserCheck,
} from 'lucide-react';
import { STATE_MAP } from '../data/india';
import { useOpenZamin } from '../context/OpenZaminContext';
import { PlotCard } from '../components/PlotCard';
import {
  ALL_UNITS,
  UNIT_SHORT,
  formatArea,
  formatInrCompact,
  formatRate,
  getLandTerms,
} from '../utils/land';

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
      <main className="mx-auto max-w-2xl px-4 py-20 text-center">
        <h1 className="text-2xl font-bold text-[var(--ink)]">Listing not found</h1>
        <p className="mt-2 text-sm text-[var(--ink-subtle)]">
          This listing may have been removed or the link may be outdated.
        </p>
        <button
          type="button"
          onClick={() => navigate('plots')}
          className="mt-5 h-9 cursor-pointer rounded-full bg-[var(--primary)] px-5 text-sm font-semibold text-[var(--primary-ink)]"
        >
          Back to Explore
        </button>
      </main>
    );
  }

  const saved = savedIds.includes(plot.id);
  const stateInfo = STATE_MAP[plot.state];
  const terms = getLandTerms(plot.category);
  const approvalClean = plot.docs.layoutApproval.replace(/\s*\(self-declared\)\s*/gi, '').trim();
  const googleMapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    `${plot.locality}, ${plot.city}, ${plot.state} ${plot.pincode}`,
  )}`;

  const handleShare = async () => {
    const shareUrl = `${window.location.origin}${window.location.pathname}#/plot/${encodeURIComponent(plot.id)}`;
    const summary = `${plot.title} — ${formatInrCompact(plot.priceInr)} (${formatArea(plot.areaSqFt, displayUnit)}, ${plot.roadWidthFt} ft road, ${plot.facing}) in ${plot.locality}, ${plot.city}, ${plot.state}.\n${shareUrl}`;
    try {
      await navigator.clipboard.writeText(summary);
      showToast('Summary & link copied', 'success');
    } catch {
      showToast('Copy link from your browser address bar', 'info');
    }
  };

  const utilitiesText =
    plot.waterAvailable && plot.electricityAvailable
      ? 'Water & electricity'
      : plot.electricityAvailable
        ? 'Electricity nearby'
        : plot.waterAvailable
          ? 'Water access'
          : 'Verify on site';

  const settingText = `${plot.cornerPlot ? terms.settingCorner : terms.settingStandard} · ${plot.openSides}-side open`;

  const essentialRows: Array<{ label: string; value: string; note?: string }> = (() => {
    const areaRow = {
      label: terms.areaLabel,
      value: formatArea(plot.areaSqFt, displayUnit),
      note: displayUnit !== 'sqft' ? `${plot.areaSqFt.toLocaleString('en-IN')} sq.ft` : undefined,
    };

    switch (plot.category) {
      case 'PG':
        return [
          { label: 'Property type', value: terms.label },
          areaRow,
          { label: 'Room / sharing', value: plot.dimensions },
          { label: 'Facing', value: plot.facing },
          { label: 'Utilities', value: utilitiesText },
          { label: 'Building / ref', value: plot.surveyPlotNo },
        ];
      case 'Flat/Apartment':
        return [
          { label: 'Property type', value: terms.label },
          areaRow,
          { label: 'Configuration / floor', value: plot.dimensions },
          { label: 'Facing', value: plot.facing },
          {
            label: 'Unit position',
            value: settingText,
            note: plot.gatedLayout ? 'Gated community' : undefined,
          },
          { label: 'Utilities', value: utilitiesText },
          { label: 'OC / municipal approval', value: approvalClean || 'Self-declared' },
          { label: terms.refLabel, value: plot.surveyPlotNo },
        ];
      case 'Projects':
        return [
          { label: 'Property type', value: terms.label },
          areaRow,
          { label: 'Configurations', value: plot.dimensions },
          { label: 'Road access', value: `${plot.roadWidthFt} ft wide` },
          { label: 'Facing', value: plot.facing },
          { label: 'Project type', value: plot.gatedLayout ? 'Gated township' : terms.settingStandard },
          { label: 'Utilities', value: utilitiesText },
          { label: 'Sanction / authority', value: approvalClean || 'Self-declared' },
          { label: terms.refLabel, value: plot.surveyPlotNo },
        ];
      case 'Layouts':
        return [
          { label: 'Property type', value: terms.label },
          areaRow,
          { label: 'Site dimensions', value: plot.dimensions },
          { label: 'Road access', value: `${plot.roadWidthFt} ft wide` },
          { label: 'Facing', value: plot.facing },
          {
            label: 'Layout setting',
            value: settingText,
            note: plot.gatedLayout ? 'Gated layout' : undefined,
          },
          { label: 'Boundary', value: plot.boundaryWall ? 'Walled / Fenced' : 'Demarcated pegs' },
          { label: 'Utilities', value: utilitiesText },
          { label: 'Layout approval', value: approvalClean || 'Self-declared' },
          { label: terms.refLabel, value: plot.surveyPlotNo },
        ];
      case 'Farmland':
        return [
          { label: 'Land type', value: terms.label },
          areaRow,
          { label: 'Shape / dimensions', value: plot.dimensions },
          { label: 'Road access', value: `${plot.roadWidthFt} ft wide` },
          { label: 'Facing', value: plot.facing },
          { label: 'Fencing / boundary', value: plot.boundaryWall ? 'Fenced / Walled' : 'Open farm boundary' },
          { label: 'Water & power', value: utilitiesText },
          { label: 'Land use / zoning', value: approvalClean || 'Agricultural land' },
          { label: terms.refLabel, value: plot.surveyPlotNo },
        ];
      default:
        return [
          { label: plot.category === 'Residential' || plot.category === 'Farmhouse' ? 'Land type' : 'Property type', value: terms.label },
          areaRow,
          { label: 'Dimensions', value: plot.dimensions },
          { label: 'Road access', value: `${plot.roadWidthFt} ft wide` },
          { label: 'Facing', value: plot.facing },
          {
            label: 'Layout / setting',
            value: settingText,
            note: plot.gatedLayout ? 'Gated layout' : undefined,
          },
          { label: 'Boundary', value: plot.boundaryWall ? 'Walled / Fenced' : 'Open markers' },
          { label: 'Utilities', value: utilitiesText },
          { label: 'Authority / zoning', value: approvalClean || 'Self-declared' },
          { label: terms.refLabel, value: plot.surveyPlotNo },
        ];
    }
  })();

  const stateRecordLabel = stateInfo?.landRecordLabel ?? 'State Land Record (Khata / 7-12 / Patta)';
  const reraRow = plot.docs.reraNumber
    ? [{ label: 'RERA No. (self-declared)', value: plot.docs.reraNumber }]
    : [];

  const recordRows: Array<{ label: string; value: string }> = (() => {
    switch (plot.category) {
      case 'PG':
        return [
          { label: 'Owner / property record claimed', value: plot.docs.titleDeedAvailable },
          { label: 'Municipal / building record', value: plot.docs.localRecordStatus },
          { label: 'Building / zoning status', value: approvalClean || 'Not specified' },
        ];
      case 'Flat/Apartment':
        return [
          { label: 'Sale / Title Deed copies', value: plot.docs.titleDeedAvailable },
          { label: 'Encumbrance Certificate (EC)', value: plot.docs.encumbranceCert },
          { label: 'Khata / Municipal Tax Record', value: plot.docs.localRecordStatus },
          { label: 'OC / Building approval', value: approvalClean || 'Not specified' },
          ...reraRow,
        ];
      case 'Projects':
        return [
          ...reraRow,
          { label: 'Sanction / authority approval', value: approvalClean || 'Not specified' },
          { label: 'Mother / Title Deed copies', value: plot.docs.titleDeedAvailable },
          { label: 'Encumbrance Certificate (EC)', value: plot.docs.encumbranceCert },
          { label: 'NA / Land Conversion', value: plot.docs.landUseConverted },
          { label: stateRecordLabel, value: plot.docs.localRecordStatus },
        ];
      case 'Layouts':
        return [
          { label: 'Layout approval / release order', value: approvalClean || 'Not specified' },
          ...reraRow,
          { label: 'Mother / Title Deed copies', value: plot.docs.titleDeedAvailable },
          { label: 'Encumbrance Certificate (EC)', value: plot.docs.encumbranceCert },
          { label: 'NA / Land Conversion', value: plot.docs.landUseConverted },
          { label: stateRecordLabel, value: plot.docs.localRecordStatus },
        ];
      case 'Farmland':
        return [
          { label: stateRecordLabel, value: plot.docs.localRecordStatus },
          { label: 'Title / Sale Deed copies', value: plot.docs.titleDeedAvailable },
          { label: 'Encumbrance Certificate (EC)', value: plot.docs.encumbranceCert },
          { label: 'Agricultural / Conversion status', value: plot.docs.landUseConverted },
          { label: 'Zoning / land-use note', value: approvalClean || 'Not specified' },
        ];
      default:
        return [
          { label: 'Title / Mother Deed copies', value: plot.docs.titleDeedAvailable },
          { label: 'Encumbrance Certificate (EC)', value: plot.docs.encumbranceCert },
          {
            label:
              plot.category === 'Commercial'
                ? 'Commercial / NA Conversion'
                : plot.category === 'Industrial'
                  ? 'Industrial / NA Conversion'
                  : 'NA / Land Conversion',
            value: plot.docs.landUseConverted,
          },
          { label: stateRecordLabel, value: plot.docs.localRecordStatus },
          { label: 'Authority / zoning (self-declared)', value: approvalClean || 'Not specified' },
          ...reraRow,
        ];
    }
  })();

  return (
    <main className="mx-auto max-w-3xl px-4 py-6 pb-16 sm:px-6">
      {/* Clean top bar: Back link + icon-only actions */}
      <div className="no-print flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => navigate('plots')}
          className="inline-flex cursor-pointer items-center gap-1.5 text-[13.5px] font-semibold text-[var(--ink-subtle)] transition-colors hover:text-[var(--ink)]"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Explore</span>
        </button>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => window.print()}
            aria-label="Print spec sheet"
            title="Print"
            className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-[var(--border)] bg-[var(--surface)] text-[var(--ink-muted)] hover:text-[var(--ink)]"
          >
            <Printer className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={handleShare}
            aria-label="Share listing"
            title="Share"
            className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-[var(--border)] bg-[var(--surface)] text-[var(--ink-muted)] hover:text-[var(--ink)]"
          >
            <Share2 className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => toggleSave(plot.id)}
            aria-label={saved ? 'Remove from saved' : 'Save listing'}
            title={saved ? 'Saved' : 'Save'}
            className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-[var(--border)] bg-[var(--surface)] text-[var(--ink)] hover:bg-[var(--surface-alt)]"
          >
            <Heart className={`h-3.5 w-3.5 ${saved ? 'fill-[var(--ink)]' : ''}`} />
          </button>
        </div>
      </div>

      {/* Photo Gallery */}
      <div className="mt-4 overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)]">
        <div className="relative aspect-[16/10] w-full overflow-hidden bg-[var(--surface-alt)]">
          {mainImgError ? (
            <div className="flex h-full w-full flex-col items-center justify-center gap-2 text-[var(--ink-subtle)]">
              <MapPin className="h-7 w-7 opacity-60" />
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
          <span className="pointer-events-none absolute top-3 left-3 rounded-full bg-[#111111] px-3 py-1 text-[11px] font-semibold tracking-wide text-white">
            {plot.status === 'Sold' ? 'Sold' : plot.sellerRole}
          </span>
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
                className={`h-12 w-18 cursor-pointer overflow-hidden rounded-lg border-2 bg-[var(--surface-alt)] transition-opacity ${
                  activeImgIdx === i ? 'border-[var(--ink)]' : 'border-transparent opacity-60 hover:opacity-100'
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

      {/* Headline & Location */}
      <div className="mt-6">
        <p className="text-[12px] font-semibold uppercase tracking-[0.06em] text-[var(--ink-subtle)]">
          {terms.label}
        </p>
        <h1 className="mt-1 font-display text-[24px] font-bold leading-snug tracking-[-0.02em] text-[var(--ink)] sm:text-[30px]">
          {plot.title}
        </h1>
        <p className="mt-1.5 text-[14.5px] text-[var(--ink-subtle)]">
          {plot.locality}, {plot.city}, {plot.state} — {plot.pincode}
        </p>
      </div>

      {/* FIRST: Contact Details & Price */}
      <section
        aria-label="Contact details and price"
        className="mt-6 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-6"
      >
        <div className="flex flex-wrap items-baseline justify-between gap-2 pb-5">
          <div>
            <p className="text-[11.5px] font-medium uppercase tracking-[0.05em] text-[var(--ink-subtle)]">
              {plot.category === 'PG' ? 'Monthly rent' : 'Asking price'}
            </p>
            <p className="tabular mt-0.5 text-[30px] font-bold leading-none tracking-[-0.025em] text-[var(--ink)] sm:text-[34px]">
              {formatInrCompact(plot.priceInr)}
              {plot.category === 'PG' && (
                <span className="ml-1 text-[15px] font-medium text-[var(--ink-subtle)]">/month</span>
              )}
            </p>
          </div>
          <div className="text-right">
            <p className="tabular text-[14px] font-semibold text-[var(--ink-positive)]">
              {plot.category === 'PG'
                ? plot.dimensions
                : formatRate(plot.priceInr, plot.areaSqFt, displayUnit)}
            </p>
            <p className="mt-0.5 text-[12.5px] text-[var(--ink-subtle)]">
              <span className={plot.negotiable ? 'font-medium text-[var(--ink-positive)]' : ''}>
                {plot.negotiable ? 'Negotiable' : 'Fixed price'}
              </span>{' '}
              · {formatArea(plot.areaSqFt, displayUnit)}
            </p>
          </div>
        </div>

        <div className="border-t border-[var(--border)] pt-5">
          <h2 className="text-[12px] font-semibold uppercase tracking-[0.06em] text-[var(--ink-subtle)]">
            Contact details
          </h2>
          <div className="mt-3 flex items-center gap-3.5">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[var(--surface-alt)] text-[var(--ink)]">
              <UserCheck className="h-5 w-5" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-[16px] font-semibold text-[var(--ink)]">{plot.sellerName}</p>
              <p className="text-[13px] text-[var(--ink-subtle)]">
                {plot.sellerRole} · Phone shared on approval
              </p>
            </div>
          </div>

          <div className="mt-5 flex flex-col gap-2.5 sm:flex-row">
            <button
              id="detail-contact-btn"
              type="button"
              disabled={plot.status !== 'Active' || plot.inquiriesPaused}
              onClick={() => openContact(plot.id)}
              className="inline-flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[var(--primary)] px-6 text-[13.5px] font-semibold text-[var(--primary-ink)] transition-colors hover:bg-[var(--primary-hover)] disabled:cursor-not-allowed disabled:opacity-45 sm:w-auto sm:flex-1"
            >
              <Lock className="h-4 w-4" />
              <span>
                {plot.status === 'Sold'
                  ? 'Marked as Sold'
                  : plot.inquiriesPaused
                    ? 'Enquiries paused'
                    : 'Request Contact Number'}
              </span>
            </button>
            <a
              href={googleMapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-11 cursor-pointer items-center justify-center gap-1.5 rounded-full border border-[var(--border-strong)] bg-[var(--surface)] px-5 text-[13px] font-medium text-[var(--ink)] transition-colors hover:bg-[var(--surface-alt)]"
            >
              <MapPin className="h-4 w-4 text-[var(--info-ink)]" />
              <span>View area</span>
              <ExternalLink className="h-3.5 w-3.5 text-[var(--ink-subtle)]" />
            </a>
          </div>
        </div>
      </section>

      {/* SECOND: Essential Details — one by one, effortless to scan */}
      <section className="mt-6 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-[17px] font-bold tracking-[-0.01em] text-[var(--ink)]">
            Essential details
          </h2>
          <div className="no-scrollbar flex items-center gap-1 overflow-x-auto">
            {ALL_UNITS.map((u) => (
              <button
                key={u}
                type="button"
                onClick={() => setDisplayUnit(u)}
                className={`cursor-pointer rounded-full px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                  displayUnit === u
                    ? 'bg-[var(--primary)] text-[var(--primary-ink)]'
                    : 'bg-[var(--surface-alt)] text-[var(--ink-subtle)] hover:text-[var(--ink)]'
                }`}
              >
                {UNIT_SHORT[u]}
              </button>
            ))}
          </div>
        </div>

        <dl className="mt-4 divide-y divide-[var(--border)]">
          {essentialRows.map((row) => (
            <div
              key={row.label}
              className="flex items-baseline justify-between gap-4 py-3 text-[14px]"
            >
              <dt className="shrink-0 text-[var(--ink-subtle)]">{row.label}</dt>
              <dd className="tabular text-right font-semibold text-[var(--ink)]">
                {row.value}
                {row.note && (
                  <span className="ml-1.5 text-[12px] font-normal text-[var(--ink-subtle)]">
                    ({row.note})
                  </span>
                )}
              </dd>
            </div>
          ))}
        </dl>
      </section>

      {/* THIRD: About */}
      <section className="mt-6 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-6">
        <h2 className="text-[17px] font-bold tracking-[-0.01em] text-[var(--ink)]">
          About this {terms.noun}
        </h2>
        <p className="mt-3 text-[14.5px] leading-[1.7] text-[var(--ink-muted)]">
          {plot.description}
        </p>
      </section>

      {/* FOURTH: Self-declared Land Records — matching one-by-one list */}
      <section className="mt-6 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-6">
        <div>
          <h2 className="text-[17px] font-bold tracking-[-0.01em] text-[var(--ink)]">
            Self-declared records
          </h2>
          <p className="mt-0.5 text-[12px] text-[var(--ink-subtle)]">
            Records relevant to {terms.label} · Not verified by OpenZamin
          </p>
        </div>

        <dl className="mt-4 divide-y divide-[var(--border)]">
          {recordRows.map((row) => {
            const v = row.value.trim().toLowerCase();
            const valClass =
              v === 'yes'
                ? 'text-[var(--ink-positive)]'
                : v === 'no'
                  ? 'text-[var(--danger-ink)]'
                  : v === 'in process' || v === 'not sure'
                    ? 'text-[var(--warn-ink)]'
                    : row.label.toLowerCase().includes('rera')
                      ? 'text-[var(--info-ink)]'
                      : 'text-[var(--ink)]';
            return (
              <div
                key={row.label}
                className="flex items-baseline justify-between gap-4 py-3 text-[14px]"
              >
                <dt className="text-[var(--ink-subtle)]">{row.label}</dt>
                <dd className={`tabular max-w-[52%] text-right font-semibold ${valClass}`}>
                  {row.value}
                </dd>
              </div>
            );
          })}
        </dl>
      </section>

      {/* Quiet safety reminder + Report */}
      <div className="mt-6 flex flex-col justify-between gap-3 rounded-2xl bg-[var(--band)] p-5 text-[12.5px] leading-relaxed text-[var(--ink-muted)] sm:flex-row sm:items-center">
        <div className="flex items-start gap-2.5">
          <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-[var(--warn-ink)]" />
          <p>
            Never pay visit fees or token money before inspecting original deeds with your own lawyer.
          </p>
        </div>
        <button
          id="detail-report-btn"
          type="button"
          onClick={() => openReport(plot.id)}
          className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 font-semibold text-[var(--danger-ink)] underline-offset-4 hover:underline"
        >
          <Flag className="h-3.5 w-3.5" />
          <span>Report</span>
        </button>
      </div>

      {/* Similar listings */}
      {similarPlots.length > 0 && (
        <section className="mt-12 border-t border-[var(--border)] pt-8">
          <h2 className="text-[17px] font-bold text-[var(--ink)]">Similar listings</h2>
          <div className="mt-4 grid grid-cols-1 gap-6 sm:grid-cols-2">
            {similarPlots.slice(0, 2).map((p) => (
              <PlotCard key={p.id} plot={p} />
            ))}
          </div>
        </section>
      )}
    </main>
  );
};
