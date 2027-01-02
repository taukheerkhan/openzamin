import React, { useMemo, useRef, useState } from 'react';
import {
  Bell,
  Bookmark,
  CheckSquare,
  Clock,
  Download,
  Flag,
  History,
  KeyRound,
  Lock,
  MessageSquare,
  Phone,
  Plus,
  RotateCcw,
  Shield,
  Square,
  Trash2,
  Upload,
} from 'lucide-react';
import { INDIA_STATES } from '../data/india';
import { useOpenZamin } from '../context/OpenZaminContext';
import { BUYER_CHECKLIST_ITEMS, type InquirySellerStatus, type PlotCategory, type UserRole } from '../types';
import { PlotCard } from '../components/PlotCard';
import { formatInrCompact, sanitizeCsvOrJsonDownload } from '../utils/land';

type BuyerTab = 'saved' | 'requests' | 'alerts' | 'recent' | 'security';

const STATUS_BADGE: Record<InquirySellerStatus, string> = {
  Pending: 'bg-[var(--warn-bg)] text-[var(--warn-ink)]',
  Approved: 'bg-[var(--info-bg)] text-[var(--info-ink)]',
  'Number Shared': 'bg-[var(--primary-soft)] text-[var(--ink-positive)]',
  Contacted: 'bg-[var(--primary-soft)] text-[var(--ink-positive)]',
  Declined: 'bg-[var(--danger-bg)] text-[var(--danger-ink)]',
};

export const BuyerHubPage: React.FC = () => {
  const {
    listings,
    savedIds,
    recentlyViewedIds,
    savedSearches,
    checklists,
    shortlistNotes,
    setShortlistNote,
    inquiries,
    reports,
    grievances,
    currentUser,
    toggleChecklistItem,
    addSavedSearch,
    deleteSavedSearch,
    applySavedSearch,
    updateProfile,
    switchRole,
    changePassword,
    deleteCurrentAccount,
    importBackup,
    resetDemoData,
    navigate,
    showToast,
  } = useOpenZamin();

  const [tab, setTab] = useState<BuyerTab>('saved');
  const [expandedChecklistId, setExpandedChecklistId] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement | null>(null);

  // Alert creation form
  const [alertState, setAlertState] = useState('All');
  const [alertCat, setAlertCat] = useState<'All' | PlotCategory>('All');
  const [alertMaxPrice, setAlertMaxPrice] = useState('');
  const [alertLabel, setAlertLabel] = useState('');

  // Account settings
  const [profName, setProfName] = useState(currentUser?.name ?? '');
  const [profCity, setProfCity] = useState(currentUser?.city ?? '');
  const [profPhone, setProfPhone] = useState('');
  const [currPass, setCurrPass] = useState('');
  const [newPass, setNewPass] = useState('');
  const [passMsg, setPassMsg] = useState<{ ok: boolean; text: string } | null>(null);

  const savedPlots = useMemo(
    () => listings.filter((p) => savedIds.includes(p.id) && p.status !== 'Hidden'),
    [listings, savedIds],
  );

  const recentPlots = useMemo(
    () =>
      recentlyViewedIds
        .map((id) => listings.find((p) => p.id === id))
        .filter((p): p is NonNullable<typeof p> => Boolean(p && p.status !== 'Hidden')),
    [recentlyViewedIds, listings],
  );

  const buyerRequests = useMemo(() => {
    if (!currentUser) return inquiries;
    if (currentUser.isDemo) {
      return inquiries.filter((inq) => inq.buyerId === currentUser.id || !inq.isDemoSample);
    }
    return inquiries.filter((inq) => inq.buyerId === currentUser.id || !inq.isDemoSample);
  }, [inquiries, currentUser]);

  const handleExport = () => {
    sanitizeCsvOrJsonDownload('openzamin-backup.json', {
      exportedAt: new Date().toISOString(),
      listings,
      savedIds,
      inquiries,
      savedSearches,
      checklists,
      reports,
      grievances,
    });
    showToast('Backup JSON downloaded', 'success');
  };

  const handleImport = (file: File | undefined) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => importBackup(String(reader.result));
    reader.readAsText(file);
  };

  const handleCreateAlert = (e: React.FormEvent) => {
    e.preventDefault();
    const maxNum = Number(alertMaxPrice);
    const maxPriceInr = Number.isFinite(maxNum) && maxNum > 0 ? Math.round(maxNum) : null;
    const autoLabel = [
      alertState === 'All' ? 'All India' : alertState,
      alertCat === 'All' ? 'All Categories' : alertCat,
      maxPriceInr ? `Under ${formatInrCompact(maxPriceInr)}` : 'Any budget',
    ].join(' · ');
    addSavedSearch(alertLabel.trim() || autoLabel, {
      state: alertState,
      category: alertCat,
      maxPriceInr,
    });
    setAlertLabel('');
    setAlertMaxPrice('');
  };

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await changePassword(currPass, newPass);
    setPassMsg({ ok: res.ok, text: res.ok ? 'Password changed successfully.' : res.error });
    if (res.ok) {
      setCurrPass('');
      setNewPass('');
    }
  };

  const tabs: Array<{ id: BuyerTab; label: string; icon: typeof Bookmark; count?: number }> = [
    { id: 'saved', label: 'Saved & Checklists', icon: Bookmark, count: savedPlots.length },
    { id: 'requests', label: 'Sent Requests', icon: MessageSquare, count: buyerRequests.length },
    { id: 'alerts', label: 'Search Alerts', icon: Bell, count: savedSearches.length },
    { id: 'recent', label: 'Recently Viewed', icon: History, count: recentPlots.length },
    { id: 'security', label: 'Account & Backup', icon: Shield },
  ];

  return (
    <main className="w-full pb-16">
      <section className="w-full border-b border-[var(--border)] bg-[var(--bg)] py-8 sm:py-10">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <h1 className="font-display text-[28px] font-bold tracking-[-0.03em] text-[var(--ink)] sm:text-[34px]">
                {currentUser ? 'Your Shortlist & Requests' : 'Saved & Shortlist'}
              </h1>
              <p className="mt-1 text-[14px] text-[var(--ink-subtle)]">
                Track saved listings, pre-token checklists, replies, and search alerts.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {!currentUser ? (
                <button
                  type="button"
                  onClick={() => navigate('login')}
                  className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full bg-[var(--primary)] px-5 text-[13px] font-semibold text-[var(--primary-ink)] hover:bg-[var(--primary-hover)]"
                >
                  <Lock className="h-3.5 w-3.5" />
                  <span>Sign in</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => navigate('seller')}
                  className="inline-flex h-9 cursor-pointer items-center rounded-full border border-[var(--border-strong)] bg-[var(--surface)] px-4 text-[12.5px] font-semibold text-[var(--ink)] hover:bg-[var(--surface-alt)]"
                >
                  My Listings
                </button>
              )}
            </div>
          </div>

          {/* Clean tabs */}
          <div className="no-scrollbar mt-7 flex items-center gap-1.5 overflow-x-auto">
            {tabs.map((t) => {
              const active = tab === t.id;
              const Icon = t.icon;
              return (
                <button
                  key={t.id}
                  id={`buyer-tab-${t.id}`}
                  type="button"
                  onClick={() => setTab(t.id)}
                  className={`inline-flex h-9 shrink-0 cursor-pointer items-center gap-1.5 rounded-full px-3.5 text-[12.5px] font-semibold transition-colors ${
                    active
                      ? 'bg-[var(--primary)] text-[var(--primary-ink)]'
                      : 'text-[var(--ink-muted)] hover:bg-[var(--surface-alt)] hover:text-[var(--ink)]'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span>{t.label}</span>
                  {t.count !== undefined && (
                    <span
                      className={`rounded-full px-1.5 py-0.5 text-[10.5px] font-bold ${
                        active
                          ? 'bg-[var(--primary-ink)]/18 text-[var(--primary-ink)]'
                          : 'bg-[var(--surface-alt)] text-[var(--ink-subtle)]'
                      }`}
                    >
                      {t.count}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-6xl px-4 py-7 sm:px-6 lg:px-8">
      {/* TAB 1: SAVED LISTINGS + PER-LISTING PRE-TOKEN CHECKLIST */}
      {tab === 'saved' && (
        <section>
          {savedPlots.length === 0 ? (
            <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-12 text-center">
              <p className="text-[15px] font-semibold text-[var(--ink)]">No saved listings yet</p>
              <p className="mt-1 text-[13px] text-[var(--ink-subtle)]">
                Tap the heart icon on any listing to shortlist and track your due-diligence checklist.
              </p>
              <button
                type="button"
                onClick={() => navigate('plots')}
                className="mt-5 h-9 cursor-pointer rounded-full bg-[var(--primary)] px-5 text-[12.5px] font-semibold text-[var(--primary-ink)] hover:bg-[var(--primary-hover)]"
              >
                Explore Listings
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {savedPlots.map((plot) => {
                const plotCheck = checklists[plot.id] ?? {};
                const completed = BUYER_CHECKLIST_ITEMS.filter((item) => plotCheck[item.key]).length;
                const open = expandedChecklistId === plot.id;
                return (
                  <div key={plot.id} className="flex flex-col gap-2">
                    <PlotCard plot={plot} allPlots={listings} />
                    <div className="soft-card rounded-2xl p-3.5">
                      <button
                        type="button"
                        onClick={() => setExpandedChecklistId(open ? null : plot.id)}
                        className="flex w-full cursor-pointer items-center justify-between gap-2 text-left"
                      >
                        <span className="text-xs font-bold text-[var(--ink)]">
                          Personal Pre-Token Checklist ({completed}/{BUYER_CHECKLIST_ITEMS.length})
                        </span>
                        <span className="text-[11px] font-semibold text-[var(--primary)]">
                          {open ? 'Hide' : 'Open'}
                        </span>
                      </button>
                      <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[var(--surface-alt)]">
                        <div
                          className="h-full rounded-full bg-[var(--primary)] transition-all"
                          style={{ width: `${Math.round((completed / BUYER_CHECKLIST_ITEMS.length) * 100)}%` }}
                        />
                      </div>
                      {open && (
                        <div className="mt-3 border-t border-[var(--border)] pt-3">
                          <label className="text-[11px] font-semibold text-[var(--ink-subtle)]">
                            Your private note
                          </label>
                          <input
                            type="text"
                            value={shortlistNotes[plot.id] ?? ""}
                            onChange={(e) => setShortlistNote(plot.id, e.target.value)}
                            placeholder="e.g. Good 40 ft road, visit Sunday, offer ₹44L"
                            className="mt-1 h-9 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 text-xs text-[var(--ink)] placeholder:text-[var(--ink-subtle)]"
                          />
                        </div>
                      )}
                      {open && (
                        <ul className="mt-3 space-y-2 border-t border-[var(--border)] pt-3">
                          {BUYER_CHECKLIST_ITEMS.map((item) => {
                            const checked = Boolean(plotCheck[item.key]);
                            return (
                              <li key={item.key}>
                                <button
                                  type="button"
                                  onClick={() => toggleChecklistItem(plot.id, item.key)}
                                  className="flex w-full cursor-pointer items-start gap-2 text-left text-xs text-[var(--ink-muted)] hover:text-[var(--ink)]"
                                >
                                  {checked ? (
                                    <CheckSquare className="mt-0.5 h-4 w-4 shrink-0 text-[var(--primary)]" />
                                  ) : (
                                    <Square className="mt-0.5 h-4 w-4 shrink-0 text-[var(--ink-subtle)]" />
                                  )}
                                  <span className={checked ? 'line-through opacity-75' : ''}>{item.label}</span>
                                </button>
                              </li>
                            );
                          })}
                        </ul>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      )}

      {/* TAB 2: SENT REQUESTS & OFFERS */}
      {tab === 'requests' && (
        <section className="mt-6 space-y-3">
          {buyerRequests.length === 0 ? (
            <div className="soft-card rounded-2xl p-12 text-center text-sm text-[var(--ink-muted)]">
              You haven’t sent any direct contact or offer requests yet.
            </div>
          ) : (
            buyerRequests.map((inq) => {
              const linkedPlot = listings.find((p) => p.id === inq.plotId);
              const numberRevealed = inq.sellerStatus === 'Number Shared';
              return (
                <div key={inq.id} className="soft-card rounded-2xl p-4 sm:p-5">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      <button
                        type="button"
                        onClick={() => navigate('plot', inq.plotId)}
                        className="cursor-pointer text-left text-[15px] font-bold text-[var(--ink)] hover:text-[var(--primary)]"
                      >
                        {inq.plotTitle}
                      </button>
                      <p className="mt-0.5 text-xs text-[var(--ink-muted)]">
                        Ref <strong>{inq.id}</strong> · {inq.city} · {inq.contactMethod} · {inq.preferredSlot}
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-1.5">
                      {inq.requestedNumber && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-[var(--surface-alt)] px-2.5 py-0.5 text-[11px] font-semibold text-[var(--ink)]">
                          <Phone className="h-3 w-3" /> Number requested
                        </span>
                      )}
                      <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${STATUS_BADGE[inq.sellerStatus]}`}>
                        {inq.sellerStatus}
                      </span>
                    </div>
                  </div>

                  <div className="mt-3 flex flex-wrap gap-3 text-xs">
                    {inq.offerAmountInr && (
                      <span className="rounded-lg bg-[var(--surface-alt)] px-2.5 py-1 font-semibold text-[var(--ink)]">
                        Your offer: <span className="tabular text-[var(--primary)]">{formatInrCompact(inq.offerAmountInr)}</span>
                      </span>
                    )}
                    <span className="inline-flex items-center gap-1 text-[var(--ink-subtle)]">
                      <Clock className="h-3.5 w-3.5" />
                      {new Date(inq.createdAt).toLocaleDateString('en-IN')}
                    </span>
                  </div>

                  <p className="mt-2.5 text-[13px] text-[var(--ink-muted)]">{inq.message}</p>

                  {numberRevealed && (
                    <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl bg-[var(--primary-soft)] px-3.5 py-2.5 text-xs font-semibold text-[var(--primary)]">
                      <span>Seller shared masked callback contact: {linkedPlot?.ownerContactMasked ?? '+91 98••••2140'}</span>
                      <span className="text-[11px] opacity-85">Demo privacy preview</span>
                    </div>
                  )}

                  {inq.sellerNote && (
                    <p className="mt-2 rounded-xl bg-[var(--surface-alt)] px-3 py-2 text-xs text-[var(--ink-muted)]">
                      <strong className="text-[var(--ink)]">Seller note:</strong> {inq.sellerNote}
                    </p>
                  )}
                </div>
              );
            })
          )}
        </section>
      )}

      {/* TAB 3: SAVED SEARCH ALERTS */}
      {tab === 'alerts' && (
        <section className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-[1fr_1.4fr]">
          <form onSubmit={handleCreateAlert} className="soft-card rounded-2xl p-5">
            <h2 className="text-base font-bold text-[var(--ink)]">Create a Search Alert</h2>
            <p className="mt-1 text-xs text-[var(--ink-muted)]">
              Save your target state, category, and budget to re-apply in one click.
            </p>
            <div className="mt-4 space-y-3">
              <div>
                <label htmlFor="alert-label" className="text-xs font-semibold text-[var(--ink)]">
                  Alert Name (optional)
                </label>
                <input
                  id="alert-label"
                  type="text"
                  value={alertLabel}
                  onChange={(e) => setAlertLabel(e.target.value)}
                  placeholder="e.g. Pune Residential under ₹80 L"
                  className="mt-1 h-10 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 text-sm text-[var(--ink)]"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="alert-state" className="text-xs font-semibold text-[var(--ink)]">State</label>
                  <select
                    id="alert-state"
                    value={alertState}
                    onChange={(e) => setAlertState(e.target.value)}
                    className="mt-1 h-10 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 text-sm text-[var(--ink)]"
                  >
                    <option value="All">All India</option>
                    {INDIA_STATES.map((s) => (
                      <option key={s.code} value={s.name}>{s.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="alert-cat" className="text-xs font-semibold text-[var(--ink)]">Category</label>
                  <select
                    id="alert-cat"
                    value={alertCat}
                    onChange={(e) => setAlertCat(e.target.value as 'All' | PlotCategory)}
                    className="mt-1 h-10 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 text-sm text-[var(--ink)]"
                  >
                    <option value="All">All Categories</option>
                    <option value="Residential">Residential</option>
                    <option value="Farmland">Farmland</option>
                    <option value="Farmhouse">Farmhouse</option>
                    <option value="Commercial">Commercial</option>
                    <option value="Industrial">Industrial</option>
                    <option value="Flat/Apartment">Flat/Apartment</option>
                    <option value="Projects">Projects</option>
                    <option value="Layouts">Layouts</option>
                    <option value="PG">PG</option>
                  </select>
                </div>
              </div>
              <div>
                <label htmlFor="alert-max" className="text-xs font-semibold text-[var(--ink)]">
                  Max Budget (₹, optional)
                </label>
                <input
                  id="alert-max"
                  type="number"
                  min={100000}
                  value={alertMaxPrice}
                  onChange={(e) => setAlertMaxPrice(e.target.value)}
                  placeholder="e.g. 7500000"
                  className="tabular mt-1 h-10 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 text-sm text-[var(--ink)]"
                />
              </div>
              <button
                id="save-alert-btn"
                type="submit"
                className="inline-flex h-10 w-full cursor-pointer items-center justify-center gap-1.5 rounded-full bg-[var(--primary)] text-xs font-bold text-[var(--primary-ink)] hover:bg-[var(--primary-hover)]"
              >
                <Plus className="h-4 w-4" />
                <span>Save Alert</span>
              </button>
            </div>
          </form>

          <div className="space-y-3">
            {savedSearches.length === 0 ? (
              <div className="soft-card rounded-2xl p-10 text-center text-sm text-[var(--ink-muted)]">
                No saved search alerts yet.
              </div>
            ) : (
              savedSearches.map((alert) => (
                <div key={alert.id} className="soft-card flex flex-wrap items-center justify-between gap-3 rounded-2xl p-4">
                  <div>
                    <p className="text-sm font-bold text-[var(--ink)]">{alert.label}</p>
                    <p className="mt-0.5 text-xs text-[var(--ink-subtle)]">
                      Saved {new Date(alert.createdAt).toLocaleDateString('en-IN')} · Ref {alert.id}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => applySavedSearch(alert)}
                      className="h-8 cursor-pointer rounded-full bg-[var(--primary-soft)] px-3.5 text-xs font-bold text-[var(--primary)] hover:opacity-90"
                    >
                      Apply Filters
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteSavedSearch(alert.id)}
                      aria-label={`Delete alert ${alert.label}`}
                      className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-[var(--border)] text-[var(--ink-subtle)] hover:bg-[var(--danger-bg)] hover:text-[var(--danger-ink)]"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </section>
      )}

      {/* TAB 4: RECENTLY VIEWED */}
      {tab === 'recent' && (
        <section className="mt-6">
          {recentPlots.length === 0 ? (
            <div className="soft-card rounded-2xl p-12 text-center text-sm text-[var(--ink-muted)]">
              Plots you open will appear here automatically for quick revisits.
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {recentPlots.map((plot) => (
                <PlotCard key={plot.id} plot={plot} allPlots={listings} />
              ))}
            </div>
          )}
        </section>
      )}

      {/* TAB 5: ACCOUNT, SECURITY & BACKUP */}
      {tab === 'security' && (
        <section className="mt-6 grid grid-cols-1 gap-5 lg:grid-cols-2">
          <div className="soft-card rounded-2xl p-5 space-y-4">
            <h2 className="text-base font-bold text-[var(--ink)]">Profile &amp; Workspace Role</h2>
            {currentUser ? (
              <>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label className="text-xs font-semibold text-[var(--ink)]">Display Name</label>
                    <input
                      type="text"
                      value={profName}
                      onChange={(e) => setProfName(e.target.value)}
                      className="mt-1 h-10 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 text-sm text-[var(--ink)]"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-[var(--ink)]">City</label>
                    <input
                      type="text"
                      value={profCity}
                      onChange={(e) => setProfCity(e.target.value)}
                      className="mt-1 h-10 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 text-sm text-[var(--ink)]"
                    />
                  </div>
                </div>
                <div>
                  <label className="text-xs font-semibold text-[var(--ink)]">Update Mobile (masked only)</label>
                  <input
                    type="tel"
                    value={profPhone}
                    onChange={(e) => setProfPhone(e.target.value)}
                    placeholder={`Current: ${currentUser.phoneMasked}`}
                    className="mt-1 h-10 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 text-sm text-[var(--ink)]"
                  />
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    {(['buyer', 'seller', 'both'] as UserRole[]).map((r) => (
                      <button
                        key={r}
                        type="button"
                        onClick={() => switchRole(r)}
                        className={`cursor-pointer rounded-full px-3 py-1 text-xs font-semibold capitalize ${
                          currentUser.role === r
                            ? 'bg-[var(--primary-soft)] text-[var(--primary)]'
                            : 'bg-[var(--surface-alt)] text-[var(--ink-muted)]'
                        }`}
                      >
                        {r}
                      </button>
                    ))}
                  </div>
                  <button
                    type="button"
                    onClick={() => updateProfile({ name: profName, city: profCity, phone: profPhone })}
                    className="h-9 cursor-pointer rounded-full bg-[var(--primary)] px-4 text-xs font-semibold text-[var(--primary-ink)]"
                  >
                    Save Profile
                  </button>
                </div>

                {!currentUser.isDemo && (
                  <form onSubmit={handlePasswordChange} className="space-y-2.5 border-t border-[var(--border)] pt-4">
                    <h3 className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-[var(--ink-subtle)]">
                      <KeyRound className="h-3.5 w-3.5" /> Change Local Password
                    </h3>
                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                      <input
                        type="password"
                        value={currPass}
                        onChange={(e) => setCurrPass(e.target.value)}
                        placeholder="Current password"
                        className="h-9 rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 text-xs text-[var(--ink)]"
                      />
                      <input
                        type="password"
                        value={newPass}
                        onChange={(e) => setNewPass(e.target.value)}
                        placeholder="New strong password"
                        className="h-9 rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 text-xs text-[var(--ink)]"
                      />
                    </div>
                    {passMsg && (
                      <p className={`text-xs font-semibold ${passMsg.ok ? 'text-[var(--ink-positive)]' : 'text-[var(--danger-ink)]'}`}>
                        {passMsg.text}
                      </p>
                    )}
                    <button
                      type="submit"
                      className="h-8 cursor-pointer rounded-full border border-[var(--border-strong)] px-3.5 text-xs font-semibold text-[var(--ink)] hover:bg-[var(--surface-alt)]"
                    >
                      Update Password
                    </button>
                  </form>
                )}

                <div className="flex justify-end border-t border-[var(--border)] pt-3">
                  <button
                    type="button"
                    onClick={deleteCurrentAccount}
                    className="cursor-pointer text-xs font-semibold text-[var(--danger-ink)] hover:underline"
                  >
                    {currentUser.isDemo ? 'Exit demo session' : 'Delete local account'}
                  </button>
                </div>
              </>
            ) : (
              <div className="space-y-3 text-xs text-[var(--ink-muted)]">
                <p>You are browsing anonymously. Sign in or create a local workspace to manage your profile and password.</p>
                <button
                  type="button"
                  onClick={() => navigate('login')}
                  className="h-9 cursor-pointer rounded-full bg-[var(--primary)] px-4 text-xs font-semibold text-[var(--primary-ink)]"
                >
                  Open Sign In
                </button>
              </div>
            )}
          </div>

          <div className="soft-card rounded-2xl p-5 space-y-4">
            <h2 className="text-base font-bold text-[var(--ink)]">Data Backup &amp; Report Log</h2>
            <p className="text-xs leading-relaxed text-[var(--ink-muted)]">
              On this static GitHub Pages build, your saved plots, checklists, alerts, and inquiries are
              stored locally in your browser. Export a JSON snapshot anytime.
            </p>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={handleExport}
                className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full border border-[var(--border-strong)] bg-[var(--surface)] px-4 text-xs font-semibold text-[var(--ink)] hover:bg-[var(--surface-alt)]"
              >
                <Download className="h-3.5 w-3.5" /> Export JSON
              </button>
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full border border-[var(--border-strong)] bg-[var(--surface)] px-4 text-xs font-semibold text-[var(--ink)] hover:bg-[var(--surface-alt)]"
              >
                <Upload className="h-3.5 w-3.5" /> Import JSON
              </button>
              <input
                ref={fileRef}
                type="file"
                accept="application/json"
                className="hidden"
                onChange={(e) => handleImport(e.target.files?.[0])}
              />
              <button
                type="button"
                onClick={resetDemoData}
                className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full border border-[var(--danger-ink)]/35 px-4 text-xs font-semibold text-[var(--danger-ink)] hover:bg-[var(--danger-bg)]"
              >
                <RotateCcw className="h-3.5 w-3.5" /> Reset Demo Data
              </button>
            </div>

            <div className="border-t border-[var(--border)] pt-4">
              <h3 className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-[var(--ink-subtle)]">
                <Flag className="h-3.5 w-3.5" /> Community Report Log ({reports.length})
              </h3>
              {reports.length === 0 ? (
                <p className="mt-2 text-xs text-[var(--ink-subtle)]">No reports logged from this browser yet.</p>
              ) : (
                <ul className="mt-2 space-y-2 text-xs">
                  {reports.map((r) => (
                    <li key={r.id} className="rounded-xl bg-[var(--surface-alt)] px-3 py-2">
                      <span className="font-bold text-[var(--ink)]">{r.id} · {r.reason}</span>
                      <span className="ml-2 text-[var(--ink-muted)]">({r.status})</span>
                      <p className="truncate text-[11px] text-[var(--ink-subtle)]">{r.plotTitle}</p>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </section>
      )}
      </div>
    </main>
  );
};
