import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import {
  DEMO_BUYER_ID,
  DEMO_SELLER_ID,
  SEED_DEMO_ACCOUNTS,
  SEED_PLOTS,
  SEED_SAVED_SEARCHES,
  SEED_SELLER_INQUIRIES,
} from '../data/seedPlots';
import type {
  AreaUnit,
  BuyerChecklistKey,
  FilterState,
  GrievanceEntry,
  Inquiry,
  InquirySellerStatus,
  PlotListing,
  ReportEntry,
  ReportReason,
  RouteName,
  SavedSearchAlert,
  ToastMessage,
  UserAccount,
  UserRole,
} from '../types';
import { makeRefCode } from '../utils/land';
import {
  checkPasswordStrength,
  checkRateLimit,
  generateSaltHex,
  hashPassword,
  maskPhoneNumber,
  sanitizePlainText,
  validateEmail,
} from '../utils/security';

const STORAGE_KEY = 'openzamin_state_v2';
const AUTO_HIDE_THRESHOLD = 3;
const MAX_LOGIN_ATTEMPTS = 5;
const LOCKOUT_MS = 30_000;

interface PersistedState {
  listings: PlotListing[];
  users: UserAccount[];
  currentUserId: string | null;
  savedIds: string[];
  compareIds: string[];
  recentlyViewedIds: string[];
  savedSearches: SavedSearchAlert[];
  checklists: Record<string, Partial<Record<BuyerChecklistKey, boolean>>>;
  shortlistNotes: Record<string, string>;
  inquiries: Inquiry[];
  blockedBuyers: string[];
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
  maxAreaSqFt: null,
  maxAgeDays: null,
  facing: 'All',
  minRoadFt: null,
  cornerOnly: false,
  boundaryOnly: false,
  gatedOnly: false,
  utilitiesReady: false,
  negotiableOnly: false,
  clearTitleDeclared: false,
  excludeStale: false,
  sort: 'fresh',
};

function makeSeedState(theme: 'light' | 'dark' = 'light', displayUnit: AreaUnit = 'sqft'): PersistedState {
  return {
    listings: SEED_PLOTS,
    users: SEED_DEMO_ACCOUNTS,
    currentUserId: null,
    savedIds: ['oz-blr-101', 'oz-pun-301'],
    compareIds: [],
    recentlyViewedIds: [],
    savedSearches: SEED_SAVED_SEARCHES,
    checklists: {},
    shortlistNotes: {},
    inquiries: SEED_SELLER_INQUIRIES,
    blockedBuyers: [],
    reports: [],
    grievances: [],
    displayUnit,
    theme,
  };
}

function loadInitialState(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<PersistedState>;
      if (Array.isArray(parsed.listings) && parsed.listings.length > 0) {
        const storedUsers = Array.isArray(parsed.users) ? parsed.users : [];
        const hasDemoBuyer = storedUsers.some((u) => u.id === DEMO_BUYER_ID);
        const hasDemoSeller = storedUsers.some((u) => u.id === DEMO_SELLER_ID);
        const mergedUsers = [...storedUsers];
        if (!hasDemoBuyer) mergedUsers.push(SEED_DEMO_ACCOUNTS[0]);
        if (!hasDemoSeller) mergedUsers.push(SEED_DEMO_ACCOUNTS[1]);
        const mergedListings = parsed.listings.map((p) => ({
          ...p,
          viewsCount: typeof p.viewsCount === 'number' ? p.viewsCount : 0,
          savesCount: typeof p.savesCount === 'number' ? p.savesCount : 0,
        }));
        const existingCategories = new Set(mergedListings.map((p) => p.category));
        const existingIds = new Set(mergedListings.map((p) => p.id));
        for (const seed of SEED_PLOTS) {
          if (!existingCategories.has(seed.category) && !existingIds.has(seed.id)) {
            mergedListings.push(seed);
            existingIds.add(seed.id);
          }
        }
        return {
          listings: mergedListings,
          users: mergedUsers,
          currentUserId: typeof parsed.currentUserId === 'string' ? parsed.currentUserId : null,
          savedIds: Array.isArray(parsed.savedIds) ? parsed.savedIds : [],
          compareIds: Array.isArray(parsed.compareIds) ? parsed.compareIds.slice(0, 3) : [],
          recentlyViewedIds: Array.isArray(parsed.recentlyViewedIds) ? parsed.recentlyViewedIds.slice(0, 10) : [],
          savedSearches: Array.isArray(parsed.savedSearches) ? parsed.savedSearches : SEED_SAVED_SEARCHES,
          checklists: parsed.checklists && typeof parsed.checklists === 'object' ? parsed.checklists : {},
          shortlistNotes: parsed.shortlistNotes && typeof parsed.shortlistNotes === 'object' ? parsed.shortlistNotes : {},
          inquiries: Array.isArray(parsed.inquiries)
            ? parsed.inquiries.map((inq) => ({
                ...inq,
                requestedNumber: Boolean(inq.requestedNumber),
                sellerStatus: inq.sellerStatus || 'Pending',
              }))
            : SEED_SELLER_INQUIRIES,
          blockedBuyers: Array.isArray(parsed.blockedBuyers) ? parsed.blockedBuyers : [],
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
  return makeSeedState();
}

function parseHashRoute(): { route: RouteName; plotId: string | null } {
  const hash = window.location.hash.replace(/^#/, '') || '/';
  if (hash.startsWith('/plots')) return { route: 'plots', plotId: null };
  if (hash.startsWith('/plot/')) {
    const plotId = decodeURIComponent(hash.slice('/plot/'.length).split('?')[0]);
    return { route: 'plot', plotId: plotId || null };
  }
  if (hash.startsWith('/post')) return { route: 'post', plotId: null };
  if (hash.startsWith('/buyer') || hash.startsWith('/activity')) return { route: 'buyer', plotId: null };
  if (hash.startsWith('/seller')) return { route: 'seller', plotId: null };
  if (hash.startsWith('/login')) return { route: 'login', plotId: null };
  if (hash.startsWith('/legal')) return { route: 'legal', plotId: null };
  return { route: 'home', plotId: null };
}

export type AuthResult = { ok: true } | { ok: false; error: string };

interface OpenZaminContextValue {
  route: RouteName;
  activePlotId: string | null;
  navigate: (route: RouteName, plotId?: string | null) => void;
  listings: PlotListing[];
  users: UserAccount[];
  currentUser: UserAccount | null;
  loginLockoutSec: number;
  login: (email: string, password: string) => Promise<AuthResult>;
  signup: (payload: {
    name: string;
    email: string;
    password: string;
    role: UserRole;
    phone: string;
    city: string;
  }) => Promise<AuthResult>;
  loginDemoBuyer: () => void;
  loginDemoSeller: () => void;
  logout: () => void;
  updateProfile: (patch: { name: string; city: string; phone?: string }) => void;
  switchRole: (role: UserRole) => void;
  changePassword: (currentPassword: string, newPassword: string) => Promise<AuthResult>;
  deleteCurrentAccount: () => void;
  savedIds: string[];
  compareIds: string[];
  recentlyViewedIds: string[];
  savedSearches: SavedSearchAlert[];
  checklists: Record<string, Partial<Record<BuyerChecklistKey, boolean>>>;
  shortlistNotes: Record<string, string>;
  inquiries: Inquiry[];
  blockedBuyers: string[];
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
  incrementView: (plotId: string) => void;
  toggleChecklistItem: (plotId: string, key: BuyerChecklistKey) => void;
  setShortlistNote: (plotId: string, note: string) => void;
  addSavedSearch: (label: string, snapshot: Partial<FilterState>) => void;
  deleteSavedSearch: (id: string) => void;
  applySavedSearch: (alert: SavedSearchAlert) => void;
  contactPlotId: string | null;
  openContact: (plotId: string) => void;
  closeContact: () => void;
  reportPlotId: string | null;
  openReport: (plotId: string) => void;
  closeReport: () => void;
  compareOpen: boolean;
  setCompareOpen: (open: boolean) => void;
  addListing: (
    listing: Omit<
      PlotListing,
      | 'id'
      | 'postedAt'
      | 'lastConfirmedAt'
      | 'status'
      | 'inquiriesPaused'
      | 'reportCount'
      | 'isUserCreated'
      | 'viewsCount'
      | 'savesCount'
    >,
  ) => PlotListing;
  updateListing: (
    id: string,
    patch: Partial<
      Pick<
        PlotListing,
        'title' | 'priceInr' | 'negotiable' | 'dimensions' | 'roadWidthFt' | 'facing' | 'description' | 'status'
      >
    >,
  ) => void;
  refreshListingFreshness: (id: string) => void;
  togglePauseInquiries: (id: string) => void;
  toggleSoldStatus: (id: string) => void;
  deleteListing: (id: string) => void;
  restoreHiddenListing: (id: string) => void;
  sendInquiry: (
    payload: Omit<Inquiry, 'id' | 'createdAt' | 'status' | 'sellerStatus'>,
  ) => { ok: true; entry: Inquiry } | { ok: false; error: string };
  respondToInquiry: (id: string, sellerStatus: InquirySellerStatus, sellerNote?: string) => void;
  blockBuyer: (buyerKey: string) => void;
  unblockBuyer: (buyerKey: string) => void;
  submitReport: (
    plotId: string,
    reason: ReportReason,
    note: string,
  ) => { ok: true; entry: ReportEntry } | { ok: false; error: string };
  submitGrievance: (
    payload: Omit<GrievanceEntry, 'id' | 'createdAt' | 'ackDueAt'>,
  ) => { ok: true; entry: GrievanceEntry } | { ok: false; error: string };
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
  const [loginLockoutUntil, setLoginLockoutUntil] = useState(0);
  const [loginLockoutSec, setLoginLockoutSec] = useState(0);

  const failedLoginsRef = useRef<number[]>([]);
  const rateBucketsRef = useRef<Record<string, number[]>>({});
  const viewedSessionRef = useRef<Set<string>>(new Set());

  const currentUser = useMemo(
    () => state.users.find((u) => u.id === state.currentUserId) ?? null,
    [state.users, state.currentUserId],
  );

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

  // Countdown timer for login lockout
  useEffect(() => {
    if (loginLockoutUntil <= Date.now()) {
      setLoginLockoutSec(0);
      return;
    }
    const tick = () => {
      const remaining = Math.max(0, Math.ceil((loginLockoutUntil - Date.now()) / 1000));
      setLoginLockoutSec(remaining);
    };
    tick();
    const id = window.setInterval(tick, 500);
    return () => window.clearInterval(id);
  }, [loginLockoutUntil]);

  const showToast = useCallback((message: string, tone: ToastMessage['tone'] = 'success') => {
    const id = Date.now();
    setToast({ id, message, tone });
    window.setTimeout(() => {
      setToast((prev) => (prev?.id === id ? null : prev));
    }, 3400);
  }, []);

  const navigate = useCallback((route: RouteName, plotId?: string | null) => {
    const target =
      route === 'plot' && plotId ? `/plot/${encodeURIComponent(plotId)}` : route === 'home' ? '/' : `/${route}`;
    if (window.location.hash !== `#${target}`) {
      window.location.hash = target;
    }
    setNav({ route, plotId: plotId ?? null });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const consumeRate = useCallback((bucket: string, windowMs: number, maxActions: number) => {
    const now = Date.now();
    const list = (rateBucketsRef.current[bucket] ?? []).filter((t) => now - t < windowMs);
    const check = checkRateLimit(list, windowMs, maxActions, now);
    if (!check.allowed) {
      return check;
    }
    rateBucketsRef.current[bucket] = [...list, now];
    return check;
  }, []);

  // Auth methods
  const login: OpenZaminContextValue['login'] = useCallback(
    async (email, password) => {
      const now = Date.now();
      if (loginLockoutUntil > now) {
        const secs = Math.ceil((loginLockoutUntil - now) / 1000);
        return { ok: false, error: `Too many attempts. Try again in ${secs}s.` };
      }
      const normEmail = email.trim().toLowerCase();
      const account = state.users.find((u) => u.email.toLowerCase() === normEmail);
      if (!account || account.isDemo) {
        const recent = [...failedLoginsRef.current.filter((t) => now - t < 60_000), now];
        failedLoginsRef.current = recent;
        if (recent.length >= MAX_LOGIN_ATTEMPTS) {
          setLoginLockoutUntil(now + LOCKOUT_MS);
          return { ok: false, error: 'Too many failed logins. Locked for 30 seconds.' };
        }
        if (account?.isDemo) {
          return { ok: false, error: 'Use the 1-click Demo Buyer or Demo Seller button below.' };
        }
        return { ok: false, error: 'Invalid email or password.' };
      }
      const computed = await hashPassword(password, account.passwordSalt);
      if (computed !== account.passwordHash) {
        const recent = [...failedLoginsRef.current.filter((t) => now - t < 60_000), now];
        failedLoginsRef.current = recent;
        if (recent.length >= MAX_LOGIN_ATTEMPTS) {
          setLoginLockoutUntil(now + LOCKOUT_MS);
          return { ok: false, error: 'Too many failed logins. Locked for 30 seconds.' };
        }
        return { ok: false, error: 'Invalid email or password.' };
      }
      failedLoginsRef.current = [];
      setState((prev) => ({ ...prev, currentUserId: account.id }));
      showToast(`Signed in as ${account.name}`, 'success');
      return { ok: true };
    },
    [loginLockoutUntil, state.users, showToast],
  );

  const signup: OpenZaminContextValue['signup'] = useCallback(
    async ({ name, email, password, role, phone, city }) => {
      const cleanName = sanitizePlainText(name, 80);
      const normEmail = email.trim().toLowerCase();
      if (!cleanName || cleanName.length < 2) {
        return { ok: false, error: 'Please enter your name (at least 2 characters).' };
      }
      if (!validateEmail(normEmail)) {
        return { ok: false, error: 'Please enter a valid email address.' };
      }
      if (state.users.some((u) => u.email.toLowerCase() === normEmail)) {
        return { ok: false, error: 'An account with this email already exists on this browser.' };
      }
      const strength = checkPasswordStrength(password);
      if (strength.score < 2) {
        return { ok: false, error: `Password too weak: ${strength.hint}.` };
      }
      const salt = await generateSaltHex();
      const hash = await hashPassword(password, salt);
      const now = new Date().toISOString();
      const newUser: UserAccount = {
        id: `usr-${Date.now().toString(36)}`,
        name: cleanName,
        email: normEmail,
        role,
        phoneMasked: maskPhoneNumber(phone),
        city: sanitizePlainText(city, 60) || 'India',
        passwordSalt: salt,
        passwordHash: hash,
        createdAt: now,
        acceptedTermsAt: now,
      };
      setState((prev) => ({
        ...prev,
        users: [...prev.users, newUser],
        currentUserId: newUser.id,
      }));
      showToast('Account created. You are signed in.', 'success');
      return { ok: true };
    },
    [state.users, showToast],
  );

  const loginDemoBuyer = useCallback(() => {
    setState((prev) => ({ ...prev, currentUserId: DEMO_BUYER_ID }));
    showToast('Signed into Demo Buyer account', 'success');
  }, [showToast]);

  const loginDemoSeller = useCallback(() => {
    setState((prev) => ({ ...prev, currentUserId: DEMO_SELLER_ID }));
    showToast('Signed into Demo Seller account', 'success');
  }, [showToast]);

  const logout = useCallback(() => {
    setState((prev) => ({ ...prev, currentUserId: null }));
    showToast('Signed out', 'info');
  }, [showToast]);

  const updateProfile: OpenZaminContextValue['updateProfile'] = useCallback(
    (patch) => {
      if (!state.currentUserId) return;
      setState((prev) => ({
        ...prev,
        users: prev.users.map((u) =>
          u.id === prev.currentUserId
            ? {
                ...u,
                name: sanitizePlainText(patch.name, 80) || u.name,
                city: sanitizePlainText(patch.city, 60) || u.city,
                phoneMasked: patch.phone?.trim() ? maskPhoneNumber(patch.phone) : u.phoneMasked,
              }
            : u,
        ),
      }));
      showToast('Profile updated', 'success');
    },
    [state.currentUserId, showToast],
  );

  const switchRole: OpenZaminContextValue['switchRole'] = useCallback(
    (role) => {
      if (!state.currentUserId) return;
      setState((prev) => ({
        ...prev,
        users: prev.users.map((u) => (u.id === prev.currentUserId ? { ...u, role } : u)),
      }));
      showToast(`Workspace mode set to ${role}`, 'info');
    },
    [state.currentUserId, showToast],
  );

  const changePassword: OpenZaminContextValue['changePassword'] = useCallback(
    async (currentPassword, newPassword) => {
      const account = state.users.find((u) => u.id === state.currentUserId);
      if (!account) return { ok: false, error: 'Sign in required.' };
      if (account.isDemo) {
        return { ok: false, error: 'Demo accounts cannot change password. Sign up for your own local account.' };
      }
      const oldHash = await hashPassword(currentPassword, account.passwordSalt);
      if (oldHash !== account.passwordHash) {
        return { ok: false, error: 'Current password does not match.' };
      }
      const strength = checkPasswordStrength(newPassword);
      if (strength.score < 2) {
        return { ok: false, error: `New password too weak: ${strength.hint}.` };
      }
      const newSalt = await generateSaltHex();
      const newHash = await hashPassword(newPassword, newSalt);
      setState((prev) => ({
        ...prev,
        users: prev.users.map((u) =>
          u.id === account.id ? { ...u, passwordSalt: newSalt, passwordHash: newHash } : u,
        ),
      }));
      showToast('Password updated with fresh SHA-256 salt', 'success');
      return { ok: true };
    },
    [state.users, state.currentUserId, showToast],
  );

  const deleteCurrentAccount = useCallback(() => {
    const id = state.currentUserId;
    if (!id) return;
    if (id === DEMO_BUYER_ID || id === DEMO_SELLER_ID) {
      logout();
      return;
    }
    setState((prev) => ({
      ...prev,
      users: prev.users.filter((u) => u.id !== id),
      currentUserId: null,
    }));
    showToast('Local account deleted from this browser', 'info');
    navigate('home');
  }, [state.currentUserId, logout, showToast, navigate]);

  const setDisplayUnit = useCallback((displayUnit: AreaUnit) => {
    setState((prev) => ({ ...prev, displayUnit }));
  }, []);

  const toggleTheme = useCallback(() => {
    setState((prev) => ({ ...prev, theme: prev.theme === 'dark' ? 'light' : 'dark' }));
  }, []);

  const resetFilters = useCallback(() => setFilters(DEFAULT_FILTERS), []);

  const toggleSave = useCallback(
    (id: string) => {
      setState((prev) => {
        const exists = prev.savedIds.includes(id);
        const savedIds = exists ? prev.savedIds.filter((x) => x !== id) : [...prev.savedIds, id];
        const listings = prev.listings.map((p) =>
          p.id === id ? { ...p, savesCount: Math.max(0, p.savesCount + (exists ? -1 : 1)) } : p,
        );
        showToast(exists ? 'Removed from saved plots' : 'Saved to Buyer Hub shortlist', 'info');
        return { ...prev, savedIds, listings };
      });
    },
    [showToast],
  );

  const toggleCompare = useCallback(
    (id: string) => {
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
    },
    [showToast],
  );

  const clearCompare = useCallback(() => {
    setState((prev) => ({ ...prev, compareIds: [] }));
    setCompareOpen(false);
  }, []);

  const incrementView = useCallback((plotId: string) => {
    setState((prev) => {
      const recentlyViewedIds = [plotId, ...prev.recentlyViewedIds.filter((x) => x !== plotId)].slice(0, 10);
      const alreadyViewed = viewedSessionRef.current.has(plotId);
      if (!alreadyViewed) {
        viewedSessionRef.current.add(plotId);
      }
      return {
        ...prev,
        recentlyViewedIds,
        listings: alreadyViewed
          ? prev.listings
          : prev.listings.map((p) => (p.id === plotId ? { ...p, viewsCount: p.viewsCount + 1 } : p)),
      };
    });
  }, []);

  const toggleChecklistItem = useCallback((plotId: string, key: BuyerChecklistKey) => {
    setState((prev) => {
      const current = prev.checklists[plotId] ?? {};
      return {
        ...prev,
        checklists: {
          ...prev.checklists,
          [plotId]: {
            ...current,
            [key]: !current[key],
          },
        },
      };
    });
  }, []);

  const setShortlistNote = useCallback((plotId: string, note: string) => {
    setState((prev) => ({
      ...prev,
      shortlistNotes: {
        ...prev.shortlistNotes,
        [plotId]: sanitizePlainText(note, 280),
      },
    }));
  }, []);

  const addSavedSearch = useCallback(
    (label: string, snapshot: Partial<FilterState>) => {
      const entry: SavedSearchAlert = {
        id: makeRefCode('ALT'),
        label: sanitizePlainText(label, 90) || 'Saved plot search',
        filters: snapshot,
        createdAt: new Date().toISOString(),
      };
      setState((prev) => ({
        ...prev,
        savedSearches: [entry, ...prev.savedSearches],
      }));
      showToast('Search alert saved to Buyer Hub', 'success');
    },
    [showToast],
  );

  const deleteSavedSearch = useCallback(
    (id: string) => {
      setState((prev) => ({
        ...prev,
        savedSearches: prev.savedSearches.filter((a) => a.id !== id),
      }));
      showToast('Search alert removed', 'info');
    },
    [showToast],
  );

  const applySavedSearch = useCallback(
    (alert: SavedSearchAlert) => {
      setFilters({ ...DEFAULT_FILTERS, ...alert.filters });
      navigate('plots');
      showToast(`Applied alert: ${alert.label}`, 'info');
    },
    [navigate, showToast],
  );

  const addListing: OpenZaminContextValue['addListing'] = useCallback(
    (payload) => {
      const now = new Date().toISOString();
      const created: PlotListing = {
        ...payload,
        ownerId: payload.ownerId ?? state.currentUserId ?? DEMO_SELLER_ID,
        ownerContactMasked: payload.ownerContactMasked ?? currentUser?.phoneMasked ?? '+91 98••••2140',
        id: `oz-usr-${Date.now().toString(36)}`,
        postedAt: now,
        lastConfirmedAt: now,
        status: 'Active',
        inquiriesPaused: false,
        reportCount: 0,
        viewsCount: 1,
        savesCount: 0,
        isUserCreated: true,
      };
      setState((prev) => ({ ...prev, listings: [created, ...prev.listings] }));
      showToast('Plot published to OpenZamin & Seller Hub', 'success');
      return created;
    },
    [state.currentUserId, currentUser, showToast],
  );

  const updateListing: OpenZaminContextValue['updateListing'] = useCallback(
    (id, patch) => {
      setState((prev) => ({
        ...prev,
        listings: prev.listings.map((p) =>
          p.id === id
            ? {
                ...p,
                ...patch,
                title: patch.title !== undefined ? sanitizePlainText(patch.title, 140) || p.title : p.title,
                description:
                  patch.description !== undefined
                    ? sanitizePlainText(patch.description, 1400)
                    : p.description,
                dimensions:
                  patch.dimensions !== undefined ? sanitizePlainText(patch.dimensions, 60) || p.dimensions : p.dimensions,
                lastConfirmedAt: new Date().toISOString(),
              }
            : p,
        ),
      }));
      showToast('Listing updated & freshness refreshed', 'success');
    },
    [showToast],
  );

  const refreshListingFreshness = useCallback(
    (id: string) => {
      const now = new Date().toISOString();
      setState((prev) => ({
        ...prev,
        listings: prev.listings.map((p) => (p.id === id ? { ...p, lastConfirmedAt: now } : p)),
      }));
      showToast('Availability date refreshed to today', 'success');
    },
    [showToast],
  );

  const togglePauseInquiries = useCallback(
    (id: string) => {
      setState((prev) => ({
        ...prev,
        listings: prev.listings.map((p) =>
          p.id === id ? { ...p, inquiriesPaused: !p.inquiriesPaused } : p,
        ),
      }));
      showToast('Seller contact status updated', 'info');
    },
    [showToast],
  );

  const toggleSoldStatus = useCallback(
    (id: string) => {
      setState((prev) => ({
        ...prev,
        listings: prev.listings.map((p) =>
          p.id === id ? { ...p, status: p.status === 'Sold' ? 'Active' : 'Sold' } : p,
        ),
      }));
      showToast('Listing status updated', 'success');
    },
    [showToast],
  );

  const deleteListing = useCallback(
    (id: string) => {
      setState((prev) => ({
        ...prev,
        listings: prev.listings.filter((p) => p.id !== id),
        savedIds: prev.savedIds.filter((x) => x !== id),
        compareIds: prev.compareIds.filter((x) => x !== id),
      }));
      showToast('Listing deleted', 'info');
    },
    [showToast],
  );

  const restoreHiddenListing = useCallback(
    (id: string) => {
      setState((prev) => ({
        ...prev,
        listings: prev.listings.map((p) =>
          p.id === id ? { ...p, status: 'Active', reportCount: 0 } : p,
        ),
      }));
      showToast('Listing restored to active marketplace', 'info');
    },
    [showToast],
  );

  const sendInquiry: OpenZaminContextValue['sendInquiry'] = useCallback(
    (payload) => {
      const rate = consumeRate('inquiry', 60_000, 5);
      if (!rate.allowed) {
        return {
          ok: false,
          error: `Please wait ${rate.retryAfterSec}s before sending another request (anti-spam limit).`,
        };
      }
      const entry: Inquiry = {
        ...payload,
        buyerName: sanitizePlainText(payload.buyerName, 80),
        buyerEmail: payload.buyerEmail ? sanitizePlainText(payload.buyerEmail, 120) : undefined,
        buyerCity: payload.buyerCity ? sanitizePlainText(payload.buyerCity, 60) : undefined,
        message: sanitizePlainText(payload.message, 800),
        id: makeRefCode('OZ'),
        createdAt: new Date().toISOString(),
        status: 'Awaiting seller reply',
        sellerStatus: 'Pending',
      };
      setState((prev) => ({ ...prev, inquiries: [entry, ...prev.inquiries] }));
      showToast(`Request ${entry.id} sent (phone kept private)`, 'success');
      return { ok: true, entry };
    },
    [consumeRate, showToast],
  );

  const respondToInquiry: OpenZaminContextValue['respondToInquiry'] = useCallback(
    (id, sellerStatus, sellerNote) => {
      setState((prev) => ({
        ...prev,
        inquiries: prev.inquiries.map((inq) =>
          inq.id === id
            ? {
                ...inq,
                sellerStatus,
                status: sellerStatus === 'Pending' ? 'Awaiting seller reply' : 'Sent to seller',
                sellerNote:
                  sellerNote !== undefined ? sanitizePlainText(sellerNote, 300) : inq.sellerNote,
                respondedAt: new Date().toISOString(),
              }
            : inq,
        ),
      }));
      const msgMap: Record<InquirySellerStatus, string> = {
        Pending: 'Moved back to pending',
        Approved: 'Buyer request approved',
        'Number Shared': 'Masked seller contact shared with buyer',
        Contacted: 'Marked as contacted',
        Declined: 'Request declined',
      };
      showToast(msgMap[sellerStatus], sellerStatus === 'Declined' ? 'info' : 'success');
    },
    [showToast],
  );

  const blockBuyer = useCallback(
    (buyerKey: string) => {
      const clean = buyerKey.trim().toLowerCase();
      if (!clean) return;
      setState((prev) => ({
        ...prev,
        blockedBuyers: prev.blockedBuyers.includes(clean) ? prev.blockedBuyers : [...prev.blockedBuyers, clean],
      }));
      showToast('Buyer blocked from your Seller Hub view', 'warn');
    },
    [showToast],
  );

  const unblockBuyer = useCallback(
    (buyerKey: string) => {
      const clean = buyerKey.trim().toLowerCase();
      setState((prev) => ({
        ...prev,
        blockedBuyers: prev.blockedBuyers.filter((b) => b !== clean),
      }));
      showToast('Buyer unblocked', 'info');
    },
    [showToast],
  );

  const submitReport: OpenZaminContextValue['submitReport'] = useCallback(
    (plotId, reason, note) => {
      const rate = consumeRate('report', 60_000, 4);
      if (!rate.allowed) {
        return {
          ok: false,
          error: `Please wait ${rate.retryAfterSec}s before submitting another report.`,
        };
      }
      const target = state.listings.find((p) => p.id === plotId);
      if (!target) return { ok: false, error: 'Listing not found.' };
      const nextCount = target.reportCount + 1;
      const autoHidden = nextCount >= AUTO_HIDE_THRESHOLD;
      const entry: ReportEntry = {
        id: makeRefCode('RPT'),
        plotId,
        plotTitle: target.title,
        reason,
        note: sanitizePlainText(note, 600),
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
      return { ok: true, entry };
    },
    [state.listings, consumeRate, showToast],
  );

  const submitGrievance: OpenZaminContextValue['submitGrievance'] = useCallback(
    (payload) => {
      const rate = consumeRate('grievance', 60_000, 3);
      if (!rate.allowed) {
        return {
          ok: false,
          error: `Please wait ${rate.retryAfterSec}s before submitting another grievance.`,
        };
      }
      const now = new Date();
      const ackDue = new Date(now.getTime() + 24 * 60 * 60 * 1000);
      const entry: GrievanceEntry = {
        ...payload,
        name: sanitizePlainText(payload.name, 80),
        email: sanitizePlainText(payload.email, 120),
        details: sanitizePlainText(payload.details, 1500),
        id: makeRefCode('GRV'),
        createdAt: now.toISOString(),
        ackDueAt: ackDue.toISOString(),
      };
      setState((prev) => ({ ...prev, grievances: [entry, ...prev.grievances] }));
      showToast(`Grievance ${entry.id} logged — 24h acknowledgment SLA`, 'success');
      return { ok: true, entry };
    },
    [consumeRate, showToast],
  );

  const importBackup = useCallback(
    (rawJson: string): boolean => {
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
          savedSearches: Array.isArray(parsed.savedSearches) ? parsed.savedSearches : prev.savedSearches,
          checklists: parsed.checklists && typeof parsed.checklists === 'object' ? parsed.checklists : prev.checklists,
          shortlistNotes: parsed.shortlistNotes && typeof parsed.shortlistNotes === 'object' ? parsed.shortlistNotes : prev.shortlistNotes,
        }));
        showToast('Backup imported successfully', 'success');
        return true;
      } catch {
        showToast('Invalid JSON backup file', 'warn');
        return false;
      }
    },
    [showToast],
  );

  const resetDemoData = useCallback(() => {
    setState((prev) => makeSeedState(prev.theme, prev.displayUnit));
    setFilters(DEFAULT_FILTERS);
    viewedSessionRef.current.clear();
    showToast('Reset to pan-India sample dataset', 'info');
  }, [showToast]);

  const value = useMemo<OpenZaminContextValue>(
    () => ({
      route: nav.route,
      activePlotId: nav.plotId,
      navigate,
      listings: state.listings,
      users: state.users,
      currentUser,
      loginLockoutSec,
      login,
      signup,
      loginDemoBuyer,
      loginDemoSeller,
      logout,
      updateProfile,
      switchRole,
      changePassword,
      deleteCurrentAccount,
      savedIds: state.savedIds,
      compareIds: state.compareIds,
      recentlyViewedIds: state.recentlyViewedIds,
      savedSearches: state.savedSearches,
      checklists: state.checklists,
      shortlistNotes: state.shortlistNotes,
      inquiries: state.inquiries,
      blockedBuyers: state.blockedBuyers,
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
      incrementView,
      toggleChecklistItem,
      setShortlistNote,
      addSavedSearch,
      deleteSavedSearch,
      applySavedSearch,
      contactPlotId,
      openContact: setContactPlotId,
      closeContact: () => setContactPlotId(null),
      reportPlotId,
      openReport: setReportPlotId,
      closeReport: () => setReportPlotId(null),
      compareOpen,
      setCompareOpen,
      addListing,
      updateListing,
      refreshListingFreshness,
      togglePauseInquiries,
      toggleSoldStatus,
      deleteListing,
      restoreHiddenListing,
      sendInquiry,
      respondToInquiry,
      blockBuyer,
      unblockBuyer,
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
      currentUser,
      loginLockoutSec,
      login,
      signup,
      loginDemoBuyer,
      loginDemoSeller,
      logout,
      updateProfile,
      switchRole,
      changePassword,
      deleteCurrentAccount,
      setDisplayUnit,
      toggleTheme,
      filters,
      resetFilters,
      viewMode,
      toggleSave,
      toggleCompare,
      clearCompare,
      incrementView,
      toggleChecklistItem,
      setShortlistNote,
      addSavedSearch,
      deleteSavedSearch,
      applySavedSearch,
      contactPlotId,
      reportPlotId,
      compareOpen,
      addListing,
      updateListing,
      refreshListingFreshness,
      togglePauseInquiries,
      toggleSoldStatus,
      deleteListing,
      restoreHiddenListing,
      sendInquiry,
      respondToInquiry,
      blockBuyer,
      unblockBuyer,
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
