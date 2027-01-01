import React, { useRef, useState } from 'react';
import {
  Bookmark,
  Download,
  Flag,
  MessageSquare,
  PauseCircle,
  PlayCircle,
  RefreshCw,
  RotateCcw,
  Trash2,
  Upload,
} from 'lucide-react';
import { useOpenZamin } from '../context/OpenZaminContext';
import { PlotCard } from '../components/PlotCard';
import { formatInrCompact, getFreshness, sanitizeCsvOrJsonDownload } from '../utils/land';

type ActivityTab = 'saved' | 'inquiries' | 'mylistings' | 'reports';

export const ActivityPage: React.FC = () => {
  const {
    listings,
    savedIds,
    inquiries,
    reports,
    grievances,
    navigate,
    refreshListingFreshness,
    togglePauseInquiries,
    toggleSoldStatus,
    deleteListing,
    restoreHiddenListing,
    importBackup,
    resetDemoData,
  } = useOpenZamin();

  const [tab, setTab] = useState<ActivityTab>('saved');
  const fileRef = useRef<HTMLInputElement>(null);

  const savedPlots = listings.filter((p) => savedIds.includes(p.id) && p.status !== 'Hidden');
  const userListings = listings.filter((p) => p.isUserCreated);
  const hiddenListings = listings.filter((p) => p.status === 'Hidden');

  const handleExport = () => {
    sanitizeCsvOrJsonDownload('openzamin-backup.json', {
      exportedAt: new Date().toISOString(),
      listings,
      savedIds,
      inquiries,
      reports,
      grievances,
    });
  };

  const handleImportFile = (file: File | undefined) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => importBackup(String(reader.result));
    reader.readAsText(file);
  };

  return (
    <main className="mx-auto max-w-6xl px-4 py-7 sm:px-6 lg:px-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-[var(--ink)] sm:text-3xl">
            Saved &amp; Activity
          </h1>
          <p className="mt-1 text-sm text-[var(--ink-muted)]">
            Stored privately in your browser on this static GitHub Pages site.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleExport}
            className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--surface)] px-3.5 text-xs font-semibold text-[var(--ink)] hover:bg-[var(--surface-alt)]"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Export JSON</span>
          </button>
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--surface)] px-3.5 text-xs font-semibold text-[var(--ink)] hover:bg-[var(--surface-alt)]"
          >
            <Upload className="h-3.5 w-3.5" />
            <span>Import</span>
          </button>
          <input
            ref={fileRef}
            type="file"
            accept="application/json"
            className="hidden"
            onChange={(e) => handleImportFile(e.target.files?.[0])}
          />
          <button
            type="button"
            onClick={resetDemoData}
            className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--surface)] px-3.5 text-xs font-semibold text-[var(--ink-muted)] hover:bg-[var(--surface-alt)]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Reset demo</span>
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="no-scrollbar mt-6 flex gap-2 overflow-x-auto border-b border-[var(--border)] pb-3">
        {[
          { id: 'saved' as const, label: `Saved (${savedPlots.length})`, icon: Bookmark },
          { id: 'inquiries' as const, label: `My Inquiries (${inquiries.length})`, icon: MessageSquare },
          { id: 'mylistings' as const, label: `My Listings (${userListings.length})`, icon: RefreshCw },
          { id: 'reports' as const, label: `Report Log (${reports.length})`, icon: Flag },
        ].map((item) => {
          const active = tab === item.id;
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold transition-colors ${
                active
                  ? 'bg-[var(--primary)] text-[var(--primary-ink)]'
                  : 'border border-[var(--border)] bg-[var(--surface)] text-[var(--ink-muted)] hover:text-[var(--ink)]'
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>

      {/* Tab Content */}
      <div className="mt-6">
        {tab === 'saved' && (
          savedPlots.length === 0 ? (
            <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-10 text-center">
              <p className="text-sm font-semibold text-[var(--ink)]">No saved plots yet</p>
              <button
                type="button"
                onClick={() => navigate('home')}
                className="mt-4 cursor-pointer rounded-full bg-[var(--primary)] px-5 py-2 text-xs font-semibold text-[var(--primary-ink)]"
              >
                Explore plots
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {savedPlots.map((p) => (
                <PlotCard key={p.id} plot={p} allPlots={listings} />
              ))}
            </div>
          )
        )}

        {tab === 'inquiries' && (
          inquiries.length === 0 ? (
            <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-10 text-center">
              <p className="text-sm font-semibold text-[var(--ink)]">No inquiries sent yet</p>
              <p className="mt-1 text-xs text-[var(--ink-muted)]">
                Open any plot and click “Request Direct Contact” to send a privacy-protected message slot.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {inquiries.map((inq) => (
                <div
                  key={inq.id}
                  className="flex flex-col justify-between gap-3 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 sm:flex-row sm:items-center"
                >
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="tabular rounded-full bg-[var(--primary-soft)] px-2.5 py-0.5 text-[11px] font-bold text-[var(--primary)]">
                        {inq.id}
                      </span>
                      <span className="text-xs font-semibold text-[var(--ink-subtle)]">
                        {inq.contactMethod} · {inq.preferredSlot}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => navigate('plot', inq.plotId)}
                      className="mt-1.5 cursor-pointer text-left text-sm font-bold text-[var(--ink)] hover:text-[var(--primary)]"
                    >
                      {inq.plotTitle} ({inq.city})
                    </button>
                    <p className="mt-1 text-xs text-[var(--ink-muted)]">{inq.message}</p>
                  </div>
                  <div className="shrink-0 text-right text-xs text-[var(--ink-subtle)]">
                    <p className="font-semibold text-[var(--primary)]">{inq.status}</p>
                    <p>{new Date(inq.createdAt).toLocaleDateString('en-IN')}</p>
                  </div>
                </div>
              ))}
            </div>
          )
        )}

        {tab === 'mylistings' && (
          userListings.length === 0 ? (
            <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-10 text-center">
              <p className="text-sm font-semibold text-[var(--ink)]">You haven’t posted a plot yet</p>
              <button
                type="button"
                onClick={() => navigate('post')}
                className="mt-4 cursor-pointer rounded-full bg-[var(--primary)] px-5 py-2 text-xs font-semibold text-[var(--primary-ink)]"
              >
                Post a plot free
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {userListings.map((p) => {
                const fresh = getFreshness(p.lastConfirmedAt);
                return (
                  <div
                    key={p.id}
                    className="flex flex-col gap-4 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="flex items-center gap-3">
                      <img src={p.images[0]} alt={p.title} className="h-16 w-20 rounded-xl object-cover" />
                      <div>
                        <button
                          type="button"
                          onClick={() => navigate('plot', p.id)}
                          className="cursor-pointer text-left text-sm font-bold text-[var(--ink)] hover:text-[var(--primary)]"
                        >
                          {p.title}
                        </button>
                        <p className="tabular text-xs text-[var(--ink-muted)]">
                          {formatInrCompact(p.priceInr)} · {p.city}, {p.state} · {fresh.label}
                        </p>
                        <div className="mt-1 flex gap-1.5 text-[11px] font-semibold">
                          <span className="rounded-full bg-[var(--surface-alt)] px-2 py-0.5 text-[var(--ink)]">
                            {p.status}
                          </span>
                          {p.inquiriesPaused && (
                            <span className="rounded-full bg-[var(--warn-bg)] px-2 py-0.5 text-[var(--warn-ink)]">
                              Inquiries paused
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => refreshListingFreshness(p.id)}
                        className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-[var(--border)] px-3 py-1.5 text-xs font-semibold text-[var(--ink)] hover:bg-[var(--surface-alt)]"
                      >
                        <RefreshCw className="h-3.5 w-3.5" /> Still available
                      </button>
                      <button
                        type="button"
                        onClick={() => togglePauseInquiries(p.id)}
                        className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-[var(--border)] px-3 py-1.5 text-xs font-semibold text-[var(--ink)] hover:bg-[var(--surface-alt)]"
                      >
                        {p.inquiriesPaused ? <PlayCircle className="h-3.5 w-3.5" /> : <PauseCircle className="h-3.5 w-3.5" />}
                        {p.inquiriesPaused ? 'Resume' : 'Pause calls'}
                      </button>
                      <button
                        type="button"
                        onClick={() => toggleSoldStatus(p.id)}
                        className="cursor-pointer rounded-full border border-[var(--border)] px-3 py-1.5 text-xs font-semibold text-[var(--ink)] hover:bg-[var(--surface-alt)]"
                      >
                        {p.status === 'Sold' ? 'Re-open' : 'Mark sold'}
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteListing(p.id)}
                        aria-label={`Delete ${p.title}`}
                        className="inline-flex cursor-pointer items-center justify-center rounded-full border border-[var(--border)] p-1.5 text-[var(--danger-ink)] hover:bg-[var(--danger-bg)]"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )
        )}

        {tab === 'reports' && (
          <div className="space-y-6">
            {hiddenListings.length > 0 && (
              <div className="rounded-2xl border border-[var(--border)] bg-[var(--warn-bg)] p-4">
                <h2 className="text-sm font-bold text-[var(--warn-ink)]">
                  Auto-hidden listings ({hiddenListings.length})
                </h2>
                <div className="mt-3 space-y-2">
                  {hiddenListings.map((h) => (
                    <div key={h.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-[var(--surface)] p-3 text-xs">
                      <span className="font-semibold text-[var(--ink)]">
                        {h.title} ({h.reportCount} flags)
                      </span>
                      <button
                        type="button"
                        onClick={() => restoreHiddenListing(h.id)}
                        className="cursor-pointer rounded-full border border-[var(--border-strong)] px-3 py-1 font-semibold text-[var(--ink)] hover:bg-[var(--surface-alt)]"
                      >
                        Restore (demo)
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {reports.length === 0 ? (
              <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-10 text-center">
                <p className="text-sm font-semibold text-[var(--ink)]">No listings flagged yet</p>
                <p className="mt-1 text-xs text-[var(--ink-muted)]">
                  Click the flag icon on any plot to report bait pricing, duplicates, or advance-fee scams.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {reports.map((r) => (
                  <div key={r.id} className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="tabular rounded-full bg-[var(--danger-bg)] px-2.5 py-0.5 text-[11px] font-bold text-[var(--danger-ink)]">
                        {r.id} · {r.reason}
                      </span>
                      <span className="text-xs text-[var(--ink-subtle)]">
                        {new Date(r.createdAt).toLocaleDateString('en-IN')}
                      </span>
                    </div>
                    <p className="mt-1.5 text-sm font-bold text-[var(--ink)]">{r.plotTitle}</p>
                    {r.note && <p className="mt-1 text-xs text-[var(--ink-muted)]">{r.note}</p>}
                    <p className="mt-1.5 text-[11px] font-semibold text-[var(--accent-earth)]">{r.status}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </main>
  );
};
