import React, { useMemo, useState } from 'react';
import {
  Check,
  Clock,
  Copy,
  RotateCcw,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { dracoBackend } from '../backend/engine';
import { HistoryEntry } from '../backend/types';

interface HistoryPanelProps {
  entries: HistoryEntry[];
  state: 'enter' | 'exit';
  isTamil: boolean;
  onClose: () => void;
  onRecall: (entry: HistoryEntry) => void;
}

function formatRelativeTime(timestamp: number, isTamil: boolean): string {
  const diffSec = Math.max(0, Math.floor((Date.now() - timestamp) / 1000));
  if (diffSec < 45) return isTamil ? 'இப்போது' : 'Just now';
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return isTamil ? `${diffMin} நிமி` : `${diffMin}m ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return isTamil ? `${diffHr} மணி` : `${diffHr}h ago`;
  return new Date(timestamp).toLocaleDateString(isTamil ? 'ta-IN' : 'en-US', {
    month: 'short',
    day: 'numeric',
  });
}

export function HistoryPanel({
  entries,
  state,
  isTamil,
  onClose,
  onRecall,
}: HistoryPanelProps) {
  const [query, setQuery] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [deletedSnapshot, setDeletedSnapshot] = useState<HistoryEntry[] | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return entries;
    return entries.filter(
      (e) =>
        e.expression.toLowerCase().includes(q) ||
        e.result.toLowerCase().includes(q),
    );
  }, [entries, query]);

  const handleCopy = async (entry: HistoryEntry, e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      await navigator.clipboard.writeText(entry.result);
      setCopiedId(entry.id);
      window.setTimeout(() => setCopiedId(null), 1100);
    } catch {
      // Ignore clipboard failures
    }
  };

  const handleClearAll = () => {
    if (entries.length === 0) return;
    setDeletedSnapshot(entries);
    dracoBackend.clearHistory();
  };

  const handleUndo = () => {
    if (!deletedSnapshot) return;
    dracoBackend.restoreHistory(deletedSnapshot);
    setDeletedSnapshot(null);
  };

  return (
    <div
      className={`fixed inset-0 z-50 flex bg-black/40 backdrop-blur-xs overflow-hidden ${
        state === 'enter' ? 'draco-backdrop-enter' : 'draco-backdrop-exit'
      }`}
    >
      <div
        role="dialog"
        aria-label={isTamil ? 'வரலாறு' : 'History'}
        className={`draco-floating-surface w-[min(360px,calc(100vw-2rem))] h-full p-3 flex flex-col gap-2.5 rounded-r-2xl overflow-hidden ${
          state === 'enter' ? 'draco-drawer-enter' : 'draco-drawer-exit'
        }`}
      >
        <div className="px-1 pb-2 border-b border-slate-200/70 dark:border-slate-700/60 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2 min-w-0">
            <Clock className="w-4 h-4 text-[var(--draco-brand)] shrink-0" />
            <span className="text-sm font-semibold text-slate-900 dark:text-white truncate">
              {isTamil ? 'கணக்கீட்டு வரலாறு' : 'History'}
            </span>
            <span className="text-[10px] font-mono font-semibold px-1.5 py-0.5 rounded-md bg-slate-200/70 dark:bg-white/10 text-slate-600 dark:text-slate-300">
              {entries.length}
            </span>
          </div>
          <div className="flex items-center gap-1 shrink-0">
            {entries.length > 0 && (
              <button
                type="button"
                onClick={handleClearAll}
                title={isTamil ? 'அனைத்தையும் அழி' : 'Clear history'}
                aria-label={isTamil ? 'அனைத்தையும் அழி' : 'Clear history'}
                className="h-8 px-2 rounded-lg text-[11px] font-medium text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 flex items-center gap-1 transition-colors"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>{isTamil ? 'அழி' : 'Clear'}</span>
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label={isTamil ? 'வரலாற்றை மூடு' : 'Close history'}
              className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-500 hover:bg-slate-200/60 dark:hover:bg-white/10 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Search input */}
        <div className="relative shrink-0">
          <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={isTamil ? 'கணக்கீடு அல்லது முடிவைத் தேடு' : 'Filter expressions or results'}
            className="w-full h-9 pl-8 pr-3 rounded-xl bg-slate-100/90 dark:bg-white/6 border border-slate-200/70 dark:border-white/10 text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[var(--draco-brand)]"
          />
        </div>

        {/* Undo banner after Clear */}
        {deletedSnapshot && (
          <div className="draco-pop-enter px-3 py-2 rounded-xl bg-[var(--draco-brand-soft)] border border-[var(--draco-brand)]/30 flex items-center justify-between gap-2 shrink-0">
            <span className="text-[11px] font-medium text-slate-800 dark:text-slate-100">
              {isTamil ? `${deletedSnapshot.length} பதிவுகள் அழிக்கப்பட்டன` : `Cleared ${deletedSnapshot.length} items`}
            </span>
            <button
              type="button"
              onClick={handleUndo}
              className="px-2 py-1 rounded-lg bg-[var(--draco-brand)] text-white text-[11px] font-semibold inline-flex items-center gap-1 hover:opacity-90"
            >
              <RotateCcw className="w-3 h-3" />
              {isTamil ? 'மீட்டெடு' : 'Undo'}
            </button>
          </div>
        )}

        {/* History list */}
        <div className="flex-1 min-h-0 overflow-y-auto space-y-1.5 pr-0.5">
          {filtered.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center px-6 py-10 gap-2 text-slate-400 dark:text-slate-500">
              <Clock className="w-7 h-7 opacity-40" />
              <p className="text-xs leading-relaxed">
                {entries.length === 0
                  ? isTamil
                    ? 'கணக்கீடுகள் இல்லை. = அழுத்தும்போது இங்கே சேமிக்கப்படும்.'
                    : 'No calculations yet. Evaluated expressions appear here.'
                  : isTamil
                    ? 'பொருந்தும் பதிவுகள் இல்லை.'
                    : 'No matching entries.'}
              </p>
            </div>
          ) : (
            filtered.map((entry) => (
              <div
                key={entry.id}
                onClick={() => onRecall(entry)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onRecall(entry);
                  }
                }}
                className="group p-3 rounded-xl bg-slate-50/85 dark:bg-white/5 hover:bg-[var(--draco-brand-soft)] border border-slate-200/70 dark:border-white/8 hover:border-[var(--draco-brand)]/35 cursor-pointer transition-colors"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0 flex-1">
                    <div className="text-xs font-mono text-slate-500 dark:text-slate-400 truncate">
                      {entry.expression}
                    </div>
                    <div className="text-lg font-mono font-semibold tabular-nums text-slate-900 dark:text-white truncate mt-0.5">
                      = {entry.result}
                    </div>
                  </div>
                  <div className="flex items-center gap-0.5 shrink-0 opacity-75 group-hover:opacity-100">
                    <button
                      type="button"
                      onClick={(e) => void handleCopy(entry, e)}
                      aria-label={isTamil ? 'நகலெடு' : 'Copy result'}
                      className="w-7 h-7 rounded-lg flex items-center justify-center text-slate-500 hover:bg-slate-200/70 dark:hover:bg-white/10"
                    >
                      {copiedId === entry.id ? (
                        <Check className="w-3.5 h-3.5 text-emerald-500" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        dracoBackend.removeHistoryItem(entry.id);
                      }}
                      aria-label={isTamil ? 'நீக்கு' : 'Remove entry'}
                      className="w-7 h-7 rounded-lg flex items-center justify-center text-slate-500 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
                <div className="flex items-center gap-2 mt-1.5 text-[10px] font-mono text-slate-400 dark:text-slate-500">
                  <span className="uppercase">{entry.mode === 'scientific' ? 'SCI' : 'STD'}</span>
                  <span>·</span>
                  <span>{entry.angleUnit}</span>
                  <span>·</span>
                  <span>{formatRelativeTime(entry.timestamp, isTamil)}</span>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      <button
        type="button"
        aria-label="Dismiss history"
        className="flex-1"
        onClick={onClose}
      />
    </div>
  );
}
