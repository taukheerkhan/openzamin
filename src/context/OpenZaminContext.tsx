import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { SEED_PLOTS } from '../data/seedPlots';
import type {
  AreaUnit,
  FilterState,
  GrievanceEntry,
  Inquiry,
  PlotListing,
  ReportEntry,
  ReportReason,
  RouteName,
  ToastMessage,
} from '../types';
import { makeRefCode } from '../utils/land';

const STORAGE_KEY = 'openzamin_state_v1';
const AUTO_HIDE_THRESHOLD = 3;

interface PersistedState {
  listings: PlotListing[];
  savedIds: string[];
  compareIds: string[];
  inquiries: Inquiry[];
  reports: ReportEntry[];
  grievances: GrievanceEntry[];
  displayUnit: AreaUnit;
  theme: 'light' | 'dark';
}

const DEFAULT_FILTERS: FilterState = {
  query: '',
  state: 'All',
  city: 'All',
  category: 'All',
  sellerRole: 'All',
  maxPriceInr: null,
  minAreaSqFt: null,
  facing: 'All',
  minRoadFt: null,
  cornerOnly: false,
  boundaryOnly: false,
  excludeStale: false,
  sort: 'fresh',
};

function loadInitialState(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<PersistedState>;
      if (Array.isArray(parsed.listings) && parsed.listings.length > 0) {
        return {
          listings: parsed.listings,
          savedIds: Array.isArray(parsed.savedIds) ? parsed.savedIds : [],
          compareIds: Array.isArray(parsed.compareIds) ? parsed.compareIds.slice(0, 3) : [],
          inquiries: Array.isArray(parsed.inquiries) ? parsed.inquiries : [],
          reports: Array.isArray(parsed.reports) ? parsed.reports : [],
          grievances: Array.isArray(parsed.grievances) ? parsed.grievances : [],
          displayUnit: parsed.displayUnit || 'sqft',
          theme: parsed.theme === 'dark' ? 'dark' : 'light',
        };
      }
    }
  } catch {
    // ignore corrupt storage
  }
  return {
    listings: SEED_PLOTS,
    savedIds: ['oz-blr-101', 'oz-pun-301'],
    compareIds: [],
    inquiries: [],
    reports: [],
    grievances: [],
    displayUnit: 'sqft',
    theme: 'light',
  };
}

function parseHashRoute(): { route: RouteName; plotId: string | null } {
  const hash = window.location.hash.replace(/^#/, '') || '/';
  if (hash.startsWith('/plot/')) {
    const plotId = decodeURIComponent(hash.slice('/plot/'.length).split('?')[0]);
    return { route: 'plot', plotId: plotId || null };
  }
  if (hash.startsWith('/post')) return { route: 'post', plotId: null };
  if (hash.startsWith('/activity')) return { route: 'activity', plotId: null };
  if (hash.startsWith('/legal')) return { route: 'legal', plotId: null };
  return { route: 'home', plotId: null };
}

interface OpenZaminContextValue {
  route: RouteName;
  activePlotId: string | null;
  navigate: (route: RouteName, plotId?: string | null) => void;
  listings: PlotListing[];
  savedIds: string[];
  compareIds: string[];
  inquiries: Inquiry[];
  reports: ReportEntry[];
  grievances: GrievanceEntry[];
  displayUnit: AreaUnit;
  setDisplayUnit: (u: AreaUnit) => void;
  theme: 'light' | 'dark';
  toggleTheme: () => void;
  filters: FilterState;
  setFilters: React.Dispatch<React.SetStateAction<FilterState>>;
  resetFilters: () => void;
  viewMode: 'grid' | 'map';
  setViewMode: (m: 'grid' | 'map') => void;
  toggleSave: (id: string) => void;
  toggleCompare: (id: string) => void;
  clearCompare: () => void;
  contactPlotId: string | null;
  openContact: (plotId: string) => void;
  closeContact: () => void;
  reportPlotId: string | null;
  openReport: (plotId: string) => void;
  closeReport: () => void;
  compareOpen: boolean;
  setCompareOpen: (open: boolean) => void;
  addListing: (listing: Omit<PlotListing, 'id' | 'postedAt' | 'lastConfirmedAt' | 'status' | 'inquiriesPaused' | 'reportCount' | 'isUserCreated'>) => PlotListing;
  refreshListingFreshness: (id: string) => void;
  togglePauseInquiries: (id: string) => void;
  toggleSoldStatus: (id: string) => void;
  deleteListing: (id: string) => void;
  restoreHiddenListing: (id: string) => void;
  sendInquiry: (payload: Omit<Inquiry, 'id' | 'createdAt' | 'status'>) => Inquiry;
  submitReport: (plotId: string, reason: ReportReason, note: string) => ReportEntry | null;
  submitGrievance: (payload: Omit<GrievanceEntry, 'id' | 'createdAt' | 'ackDueAt'>) => GrievanceEntry;
  importBackup: (rawJson: string) => boolean;
  resetDemoData: () => void;
  toast: ToastMessage | null;
  showToast: (message: string, tone?: ToastMessage['tone']) => void;
}

const OpenZaminContext = createContext<OpenZaminContextValue | null>(null);

export const OpenZaminProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<PersistedState>(() => loadInitialState());
  const [nav, setNav] = useState<{ route: RouteName; plotId: string | null }>(() => parseHashRoute());
  const [filters, setFilters] = useState<FilterState>(DEFAULT_FILTERS);
  const [viewMode, setViewMode] = useState<'grid' | 'map'>('grid');
  const [contactPlotId, setContactPlotId] = useState<string | null>(null);
  const [reportPlotId, setReportPlotId] = useState<string | null>(null);
  const [compareOpen, setCompareOpen] = useState(false);
  const [toast, setToast] = useState<ToastMessage | null>(null);

  // Sync theme class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (state.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [state.theme]);

  // Persist to localStorage safely
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // quota exceeded or privacy mode
    }
  }, [state]);

  // Listen to browser hash navigation
  useEffect(() => {
    const onHash = () => setNav(parseHashRoute());
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  const showToast = useCallback((message: string, tone: ToastMessage['tone'] = 'success') => {
    const id = Date.now();
    setToast({ id, message, tone });
    window.setTimeout(() => {
      setToast((prev) => (prev?.id === id ? null : prev));
    }, 3200);
  }, []);

  const navigate = useCallback((route: RouteName, plotId?: string | null) => {
    const target = route === 'plot' && plotId ? `/plot/${encodeURIComponent(plotId)}` : route === 'home' ? '/' : `/${route}`;
    if (window.location.hash !== `#${target}`) {
      window.location.hash = target;
    }
    setNav({ route, plotId: plotId ?? null });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const setDisplayUnit = useCallback((displayUnit: AreaUnit) => {
    setState((prev) => ({ ...prev, displayUnit }));
  }, []);

  const toggleTheme = useCallback(() => {
    setState((prev) => ({ ...prev, theme: prev.theme === 'dark' ? 'light' : 'dark' }));
  }, []);

  const resetFilters = useCallback(() => setFilters(DEFAULT_FILTERS), []);

  const toggleSave = useCallback((id: string) => {
    setState((prev) => {
      const exists = prev.savedIds.includes(id);
      const savedIds = exists ? prev.savedIds.filter((x) => x !== id) : [...prev.savedIds, id];
      showToast(exists ? 'Removed from saved plots' : 'Saved to your shortlist', 'info');
      return { ...prev, savedIds };
    });
  }, [showToast]);

  const toggleCompare = useCallback((id: string) => {
    setState((prev) => {
      if (prev.compareIds.includes(id)) {
        return { ...prev, compareIds: prev.compareIds.filter((x) => x !== id) };
      }
      if (prev.compareIds.length >= 3) {
        showToast('You can compare up to 3 plots side by side', 'warn');
        return prev;
      }
      showToast('Added to compare tray', 'info');
      return { ...prev, compareIds: [...prev.compareIds, id] };
    });
  }, [showToast]);

  const clearCompare = useCallback(() => {
    setState((prev) => ({ ...prev, compareIds: [] }));
    setCompareOpen(false);
  }, []);

  const addListing: OpenZaminContextValue['addListing'] = useCallback((payload) => {
    const now = new Date().toISOString();
    const created: PlotListing = {
      ...payload,
      id: `oz-usr-${Date.now().toString(36)}`,
      postedAt: now,
      lastConfirmedAt: now,
      status: 'Active',
      inquiriesPaused: false,
      reportCount: 0,
      isUserCreated: true,
    };
    setState((prev) => ({ ...prev, listings: [created, ...prev.listings] }));
    showToast('Plot published to OpenZamin', 'success');
    return created;
  }, [showToast]);

  const refreshListingFreshness = useCallback((id: string) => {
    const now = new Date().toISOString();
    setState((prev) => ({
      ...prev,
      listings: prev.listings.map((p) => (p.id === id ? { ...p, lastConfirmedAt: now } : p)),
    }));
    showToast('Availability date refreshed to today', 'success');
  }, [showToast]);

  const togglePauseInquiries = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      listings: prev.listings.map((p) =>
        p.id === id ? { ...p, inquiriesPaused: !p.inquiriesPaused } : p,
      ),
    }));
    showToast('Seller contact status updated', 'info');
  }, [showToast]);

  const toggleSoldStatus = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      listings: prev.listings.map((p) =>
        p.id === id ? { ...p, status: p.status === 'Sold' ? 'Active' : 'Sold' } : p,
      ),
    }));
    showToast('Listing status updated', 'success');
  }, [showToast]);

  const deleteListing = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      listings: prev.listings.filter((p) => p.id !== id),
      savedIds: prev.savedIds.filter((x) => x !== id),
      compareIds: prev.compareIds.filter((x) => x !== id),
    }));
    showToast('Listing deleted', 'info');
  }, [showToast]);

  const restoreHiddenListing = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      listings: prev.listings.map((p) =>
        p.id === id ? { ...p, status: 'Active', reportCount: 0 } : p,
      ),
    }));
    showToast('Listing restored to active marketplace', 'info');
  }, [showToast]);

  const sendInquiry: OpenZaminContextValue['sendInquiry'] = useCallback((payload) => {
    const entry: Inquiry = {
      ...payload,
      id: makeRefCode('OZ'),
      createdAt: new Date().toISOString(),
      status: 'Sent to seller',
    };
    setState((prev) => ({ ...prev, inquiries: [entry, ...prev.inquiries] }));
    showToast(`Request ${entry.id} queued (phone kept private)`, 'success');
    return entry;
  }, [showToast]);

  const submitReport: OpenZaminContextValue['submitReport'] = useCallback((plotId, reason, note) => {
    const target = state.listings.find((p) => p.id === plotId);
    if (!target) return null;
    const nextCount = target.reportCount + 1;
    const autoHidden = nextCount >= AUTO_HIDE_THRESHOLD;
    const entry: ReportEntry = {
      id: makeRefCode('RPT'),
      plotId,
      plotTitle: target.title,
      reason,
      note: note.trim(),
      createdAt: new Date().toISOString(),
      status: autoHidden ? 'Listing auto-hidden (threshold reached)' : 'Logged',
    };
    setState((prev) => ({
      ...prev,
      reports: [entry, ...prev.reports],
      listings: prev.listings.map((p) =>
        p.id === plotId
          ? {
              ...p,
              reportCount: p.reportCount + 1,
              status: p.reportCount + 1 >= AUTO_HIDE_THRESHOLD ? 'Hidden' : p.status,
            }
          : p,
      ),
    }));
    showToast(
      autoHidden
        ? `Report ${entry.id} logged — listing auto-hidden for review`
        : `Report ${entry.id} logged (${nextCount}/${AUTO_HIDE_THRESHOLD} to auto-hide)`,
      autoHidden ? 'warn' : 'info',
    );
    return entry;
  }, [state.listings, showToast]);

  const submitGrievance: OpenZaminContextValue['submitGrievance'] = useCallback((payload) => {
    const now = new Date();
    const ackDue = new Date(now.getTime() + 24 * 60 * 60 * 1000);
    const entry: GrievanceEntry = {
      ...payload,
      id: makeRefCode('GRV'),
      createdAt: now.toISOString(),
      ackDueAt: ackDue.toISOString(),
    };
    setState((prev) => ({ ...prev, grievances: [entry, ...prev.grievances] }));
    showToast(`Grievance ${entry.id} logged — 24h acknowledgment SLA`, 'success');
    return entry;
  }, [showToast]);

  const importBackup = useCallback((rawJson: string): boolean => {
    try {
      const parsed = JSON.parse(rawJson) as Partial<PersistedState>;
      if (!Array.isArray(parsed.listings) || parsed.listings.length === 0) {
        showToast('Backup file has no listings array', 'warn');
        return false;
      }
      setState((prev) => ({
        ...prev,
        listings: parsed.listings ?? prev.listings,
        savedIds: Array.isArray(parsed.savedIds) ? parsed.savedIds : prev.savedIds,
        inquiries: Array.isArray(parsed.inquiries) ? parsed.inquiries : prev.inquiries,
        reports: Array.isArray(parsed.reports) ? parsed.reports : prev.reports,
        grievances: Array.isArray(parsed.grievances) ? parsed.grievances : prev.grievances,
      }));
      showToast('Backup imported successfully', 'success');
      return true;
    } catch {
      showToast('Invalid JSON backup file', 'warn');
      return false;
    }
  }, [showToast]);

  const resetDemoData = useCallback(() => {
    setState((prev) => ({
      listings: SEED_PLOTS,
      savedIds: ['oz-blr-101', 'oz-pun-301'],
      compareIds: [],
      inquiries: [],
      reports: [],
      grievances: [],
      displayUnit: prev.displayUnit,
      theme: prev.theme,
    }));
    setFilters(DEFAULT_FILTERS);
    showToast('Reset to pan-India sample dataset', 'info');
  }, [showToast]);

  const value = useMemo<OpenZaminContextValue>(
    () => ({
      route: nav.route,
      activePlotId: nav.plotId,
      navigate,
      listings: state.listings,
      savedIds: state.savedIds,
      compareIds: state.compareIds,
      inquiries: state.inquiries,
      reports: state.reports,
      grievances: state.grievances,
      displayUnit: state.displayUnit,
      setDisplayUnit,
      theme: state.theme,
      toggleTheme,
      filters,
      setFilters,
      resetFilters,
      viewMode,
      setViewMode,
      toggleSave,
      toggleCompare,
      clearCompare,
      contactPlotId,
      openContact: setContactPlotId,
      closeContact: () => setContactPlotId(null),
      reportPlotId,
      openReport: setReportPlotId,
      closeReport: () => setReportPlotId(null),
      compareOpen,
      setCompareOpen,
      addListing,
      refreshListingFreshness,
      togglePauseInquiries,
      toggleSoldStatus,
      deleteListing,
      restoreHiddenListing,
      sendInquiry,
      submitReport,
      submitGrievance,
      importBackup,
      resetDemoData,
      toast,
      showToast,
    }),
    [
      nav,
      navigate,
      state,
      setDisplayUnit,
      toggleTheme,
      filters,
      resetFilters,
      viewMode,
      toggleSave,
      toggleCompare,
      clearCompare,
      contactPlotId,
      reportPlotId,
      compareOpen,
      addListing,
      refreshListingFreshness,
      togglePauseInquiries,
      toggleSoldStatus,
      deleteListing,
      restoreHiddenListing,
      sendInquiry,
      submitReport,
      submitGrievance,
      importBackup,
      resetDemoData,
      toast,
      showToast,
    ],
  );

  return <OpenZaminContext.Provider value={value}>{children}</OpenZaminContext.Provider>;
};

export function useOpenZamin(): OpenZaminContextValue {
  const ctx = useContext(OpenZaminContext);
  if (!ctx) throw new Error('useOpenZamin must be used inside OpenZaminProvider');
  return ctx;
}
