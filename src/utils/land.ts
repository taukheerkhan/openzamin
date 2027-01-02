import { STATE_MAP } from '../data/india';
import type { AreaUnit, PlotCategory, PlotListing } from '../types';

export interface LandTerms {
  label: string;       // Full readable type label e.g. "Agricultural Land"
  plural: string;      // Page heading e.g. "Agricultural Land"
  noun: string;        // Short noun e.g. "Plot", "Land", "Site", "Parcel"
  areaLabel: string;   // e.g. "Plot Area", "Land Area", "Site Area"
  refLabel: string;    // e.g. "Plot / Survey No.", "Survey / Khasra No."
  settingCorner: string;
  settingStandard: string;
}

const LAND_TERMS_MAP: Record<PlotCategory, LandTerms> = {
  Residential: {
    label: 'Residential Plot',
    plural: 'Residential Plots',
    noun: 'plot',
    areaLabel: 'Plot Area',
    refLabel: 'Plot / Survey No.',
    settingCorner: 'Corner plot',
    settingStandard: 'Standard plot',
  },
  Farmland: {
    label: 'Agricultural Land',
    plural: 'Agricultural Land',
    noun: 'farmland',
    areaLabel: 'Land Area',
    refLabel: 'Survey / Khasra No.',
    settingCorner: 'Corner farmland',
    settingStandard: 'Agricultural parcel',
  },
  Farmhouse: {
    label: 'Farmhouse Land',
    plural: 'Farmhouse Land',
    noun: 'farmhouse land',
    areaLabel: 'Land Area',
    refLabel: 'Survey / Gut No.',
    settingCorner: 'Corner estate land',
    settingStandard: 'Estate parcel',
  },
  Commercial: {
    label: 'Commercial Site',
    plural: 'Commercial Sites',
    noun: 'site',
    areaLabel: 'Site Area',
    refLabel: 'Site / Survey No.',
    settingCorner: 'Corner site',
    settingStandard: 'Standard site',
  },
  Industrial: {
    label: 'Industrial Land',
    plural: 'Industrial Land',
    noun: 'parcel',
    areaLabel: 'Parcel Area',
    refLabel: 'Parcel / Survey No.',
    settingCorner: 'Corner parcel',
    settingStandard: 'Industrial parcel',
  },
  'Flat/Apartment': {
    label: 'Flat / Apartment',
    plural: 'Flats & Apartments',
    noun: 'apartment',
    areaLabel: 'Built-up Area',
    refLabel: 'Unit / Tower No.',
    settingCorner: 'Corner unit',
    settingStandard: 'Apartment unit',
  },
  Projects: {
    label: 'Project',
    plural: 'Projects',
    noun: 'project',
    areaLabel: 'Project / Unit Area',
    refLabel: 'Phase / RERA Ref',
    settingCorner: 'Corner phase',
    settingStandard: 'Gated project',
  },
  Layouts: {
    label: 'Layout',
    plural: 'Layouts',
    noun: 'layout',
    areaLabel: 'Layout / Site Area',
    refLabel: 'Layout / Approval Ref',
    settingCorner: 'Corner layout',
    settingStandard: 'Plotted layout',
  },
  PG: {
    label: 'PG / Co-living',
    plural: 'PG & Co-living',
    noun: 'PG',
    areaLabel: 'Room Area',
    refLabel: 'Building / Ref No.',
    settingCorner: 'Corner building',
    settingStandard: 'Shared / Private PG',
  },
};

export const ALL_CATEGORIES: PlotCategory[] = [
  'Residential',
  'Farmland',
  'Farmhouse',
  'Commercial',
  'Industrial',
  'Flat/Apartment',
  'Projects',
  'Layouts',
  'PG',
];

export function getLandTerms(category: PlotCategory): LandTerms {
  return LAND_TERMS_MAP[category] ?? LAND_TERMS_MAP.Residential;
}

export const SQFT_PER_UNIT: Record<AreaUnit, number> = {
  sqft: 1,
  sqyd: 9,
  sqm: 10.7639,
  gunta: 1089,
  cent: 435.6,
  bigha: 27225, // Standard pucca bigha (varies regionally by state)
  acre: 43560,
};

export const UNIT_LABELS: Record<AreaUnit, string> = {
  sqft: 'sq.ft',
  sqyd: 'sq.yd (gaj)',
  sqm: 'sq.m',
  gunta: 'gunta',
  cent: 'cent',
  bigha: 'bigha',
  acre: 'acre',
};

export const UNIT_SHORT: Record<AreaUnit, string> = {
  sqft: 'sq.ft',
  sqyd: 'sq.yd',
  sqm: 'sq.m',
  gunta: 'gunta',
  cent: 'cent',
  bigha: 'bigha',
  acre: 'acre',
};

export const ALL_UNITS: AreaUnit[] = ['sqft', 'sqyd', 'sqm', 'gunta', 'cent', 'bigha', 'acre'];

export function convertFromSqFt(areaSqFt: number, unit: AreaUnit): number {
  return areaSqFt / SQFT_PER_UNIT[unit];
}

export function convertToSqFt(value: number, unit: AreaUnit): number {
  return value * SQFT_PER_UNIT[unit];
}

export function formatArea(areaSqFt: number, unit: AreaUnit): string {
  const val = convertFromSqFt(areaSqFt, unit);
  if (unit === 'sqft' || unit === 'sqyd' || unit === 'sqm') {
    return `${Math.round(val).toLocaleString('en-IN')} ${UNIT_SHORT[unit]}`;
  }
  const formatted = val >= 10 ? val.toFixed(1) : val >= 1 ? val.toFixed(2) : val.toFixed(3);
  return `${formatted.replace(/\.0+$/, '').replace(/(\.\d*[1-9])0+$/, '$1')} ${UNIT_SHORT[unit]}`;
}

export function formatInrCompact(amount: number): string {
  if (amount >= 10_000_000) {
    const cr = amount / 10_000_000;
    return `₹${cr >= 10 ? cr.toFixed(1) : cr.toFixed(2).replace(/\.00$/, '').replace(/(\.\d)0$/, '$1')} Cr`;
  }
  if (amount >= 100_000) {
    const l = amount / 100_000;
    return `₹${l >= 10 ? l.toFixed(1).replace(/\.0$/, '') : l.toFixed(2).replace(/\.00$/, '').replace(/(\.\d)0$/, '$1')} L`;
  }
  return `₹${Math.round(amount).toLocaleString('en-IN')}`;
}

export function formatRate(priceInr: number, areaSqFt: number, unit: AreaUnit): string {
  if (areaSqFt <= 0) return '—';
  const units = convertFromSqFt(areaSqFt, unit);
  if (units <= 0) return '—';
  const rate = priceInr / units;
  if (rate >= 100_000) {
    return `${formatInrCompact(rate)}/${UNIT_SHORT[unit]}`;
  }
  return `₹${Math.round(rate).toLocaleString('en-IN')}/${UNIT_SHORT[unit]}`;
}

export function ratePerSqFt(plot: Pick<PlotListing, 'priceInr' | 'areaSqFt'>): number {
  return plot.areaSqFt > 0 ? plot.priceInr / plot.areaSqFt : 0;
}

export function daysSince(isoDate: string, now = Date.now()): number {
  const ts = new Date(isoDate).getTime();
  if (Number.isNaN(ts)) return 0;
  return Math.max(0, Math.floor((now - ts) / (1000 * 60 * 60 * 24)));
}

export interface FreshnessInfo {
  days: number;
  label: string;
  isStale: boolean;
  tone: 'fresh' | 'ok' | 'stale';
}

export function getFreshness(lastConfirmedAt: string, now = Date.now()): FreshnessInfo {
  const days = daysSince(lastConfirmedAt, now);
  if (days === 0) return { days, label: 'Confirmed today', isStale: false, tone: 'fresh' };
  if (days <= 7) return { days, label: `Confirmed ${days}d ago`, isStale: false, tone: 'fresh' };
  if (days <= 30) return { days, label: `Confirmed ${days}d ago`, isStale: false, tone: 'ok' };
  return { days, label: `Unconfirmed ${days}d ago`, isStale: true, tone: 'stale' };
}

export function median(values: number[]): number | null {
  if (values.length === 0) return null;
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 !== 0 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
}

export interface OutlierResult {
  peerCount: number;
  benchmarkLabel: string;
  medianRateSqFt: number;
  plotRateSqFt: number;
  deltaPct: number;
  flag: 'none' | 'low' | 'high';
  message: string;
}

/**
 * Compares a listing's ₹/sq.ft against peer listings in the same city+category
 * (falling back to same state+category, then same category across India).
 * Helps buyers spot classic 99acres-style bait-and-switch underpriced ads.
 */
export function evaluatePriceOutlier(
  plot: Pick<PlotListing, 'id' | 'city' | 'state' | 'category' | 'priceInr' | 'areaSqFt'>,
  allPlots: PlotListing[],
): OutlierResult | null {
  const activePeers = allPlots.filter((p) => p.status === 'Active' && p.id !== plot.id);
  const cityCat = activePeers.filter((p) => p.city === plot.city && p.category === plot.category);
  const stateCat = activePeers.filter((p) => p.state === plot.state && p.category === plot.category);
  const catAll = activePeers.filter((p) => p.category === plot.category);

  let sample = cityCat;
  let benchmarkLabel = `${plot.city} ${plot.category.toLowerCase()} median`;
  if (sample.length < 2) {
    sample = stateCat;
    benchmarkLabel = `${plot.state} ${plot.category.toLowerCase()} median`;
  }
  if (sample.length < 2) {
    sample = catAll;
    benchmarkLabel = `India ${plot.category.toLowerCase()} sample median`;
  }
  if (sample.length < 2) return null;

  const med = median(sample.map(ratePerSqFt));
  if (!med || med <= 0) return null;

  const plotRate = ratePerSqFt(plot);
  const deltaPct = Math.round(((plotRate - med) / med) * 100);

  if (deltaPct <= -30) {
    return {
      peerCount: sample.length,
      benchmarkLabel,
      medianRateSqFt: med,
      plotRateSqFt: plotRate,
      deltaPct,
      flag: 'low',
      message: `${Math.abs(deltaPct)}% below ${benchmarkLabel}. Double-check title, road access, and never pay advance before inspecting originals.`,
    };
  }
  if (deltaPct >= 65) {
    return {
      peerCount: sample.length,
      benchmarkLabel,
      medianRateSqFt: med,
      plotRateSqFt: plotRate,
      deltaPct,
      flag: 'high',
      message: `${deltaPct}% above ${benchmarkLabel}. Compare recent Sub-Registrar guidance value before negotiating.`,
    };
  }
  return {
    peerCount: sample.length,
    benchmarkLabel,
    medianRateSqFt: med,
    plotRateSqFt: plotRate,
    deltaPct,
    flag: 'none',
    message: `Within typical range of ${benchmarkLabel}.`,
  };
}

export function normalizeSurveyKey(val: string): string {
  return val.toLowerCase().replace(/[^a-z0-9]/g, '');
}

/**
 * Flags probable duplicate listings matching same city + survey/plot number
 * OR same locality + very similar area (±5%) + similar category.
 */
export function findProbableDuplicates(
  candidate: { state: string; city: string; locality: string; surveyPlotNo: string; areaSqFt: number; category: string },
  existing: PlotListing[],
): PlotListing[] {
  const normSurvey = normalizeSurveyKey(candidate.surveyPlotNo);
  const normLocality = candidate.locality.trim().toLowerCase();

  return existing.filter((p) => {
    if (p.status === 'Hidden') return false;
    if (p.city.toLowerCase() !== candidate.city.toLowerCase()) return false;
    const pSurvey = normalizeSurveyKey(p.surveyPlotNo);
    if (normSurvey.length >= 3 && pSurvey === normSurvey) {
      return true;
    }
    if (
      normLocality.length >= 4 &&
      p.locality.trim().toLowerCase() === normLocality &&
      p.category === candidate.category &&
      candidate.areaSqFt > 0
    ) {
      const ratio = Math.abs(p.areaSqFt - candidate.areaSqFt) / p.areaSqFt;
      if (ratio <= 0.05) return true;
    }
    return false;
  });
}

/**
 * Detects phone numbers / WhatsApp numbers pasted into public titles/descriptions
 * so sellers don't accidentally expose their phone number to scrapers/spam bots.
 */
export function containsPublicPhoneNumber(text: string): boolean {
  const cleaned = text.replace(/[\s\-().+]/g, '');
  return /(?:91)?[6-9]\d{9}/.test(cleaned);
}

export interface StampDutyEstimate {
  state: string;
  stampDutyPct: number;
  registrationPct: number;
  stampDutyInr: number;
  registrationInr: number;
  totalEstimatedInr: number;
}

export function estimateStampDuty(state: string, priceInr: number): StampDutyEstimate {
  const info = STATE_MAP[state];
  const stampDutyPct = info ? info.stampDutyPct : 6.0;
  const registrationPct = info ? info.registrationPct : 1.0;
  const stampDutyInr = Math.round((priceInr * stampDutyPct) / 100);
  const registrationInr = Math.round((priceInr * registrationPct) / 100);
  return {
    state,
    stampDutyPct,
    registrationPct,
    stampDutyInr,
    registrationInr,
    totalEstimatedInr: priceInr + stampDutyInr + registrationInr,
  };
}

export function makeRefCode(prefix: string): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let out = '';
  for (let i = 0; i < 4; i++) {
    out += chars[Math.floor(Math.random() * chars.length)];
  }
  return `${prefix}-${out}`;
}

export function sanitizeCsvOrJsonDownload(filename: string, data: unknown): void {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}
