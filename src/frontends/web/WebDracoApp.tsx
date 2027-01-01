import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeftRight,
  Check,
  Copy,
  Delete,
  Download,
  RotateCcw,
  Search,
  Trash2,
} from 'lucide-react';
import { dracoBackend } from '../../backend/engine';
import { convertUnit, formatNumber } from '../../backend/evaluator';
import { getTranslations } from '../../backend/i18n';
import { dracoPrefs, DracoPreferencesSnapshot } from '../../backend/preferences';
import {
  DracoBackendSnapshot,
  MATH_CONSTANTS,
  PlatformId,
  UNIT_CATEGORIES,
  UnitCategoryId,
} from '../../backend/types';
import { FloatingSection } from '../../shell/FloatingSection';
import { SplitResizeHandle } from '../../shell/SplitResizeHandle';

interface WebDracoAppProps {
  focusedId: string | null;
  onToggleFocus: (id: string) => void;
  layoutResetKey: number;
}

/**
 * Isolated Web Browser Workspace Frontend (Floating Editorial Sections).
 * Zero imports from Windows or Android frontends — talks exclusively to dracoBackend & dracoPrefs.
 */
export function WebDracoApp({
  focusedId,
  onToggleFocus,
  layoutResetKey,
}: WebDracoAppProps) {
  const [snap, setSnap] = useState<DracoBackendSnapshot>(() => dracoBackend.getSnapshot());
  const [prefs, setPrefs] = useState<DracoPreferencesSnapshot>(() => dracoPrefs.getSnapshot());
  const [tapeSearch, setTapeSearch] = useState('');
  const [originFilter, setOriginFilter] = useState<'all' | PlatformId>('all');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [tapeWidth, setTapeWidth] = useState(360);

  const [catId, setCatId] = useState<UnitCategoryId>('data');
  const [fromUnit, setFromUnit] = useState('gb');
  const [toUnit, setToUnit] = useState('mb');
  const [convAmount, setConvAmount] = useState('4');

  useEffect(() => dracoBackend.subscribe(setSnap), []);
  useEffect(() => dracoPrefs.subscribe(setPrefs), []);
  useEffect(() => {
    setTapeWidth(360);
  }, [layoutResetKey]);

  const t = getTranslations(prefs.resolvedLanguage);

  const currentCategory = useMemo(
    () => UNIT_CATEGORIES.find((c) => c.id === catId) ?? UNIT_CATEGORIES[0],
    [catId],
  );

  const convertedOut = useMemo(() => {
    const val = Number(convAmount);
    if (!Number.isFinite(val)) return '0';
    return formatNumber(convertUnit(val, catId, fromUnit, toUnit), 8);
  }, [convAmount, catId, fromUnit, toUnit]);

  const filteredHistory = useMemo(() => {
    const q = tapeSearch.trim().toLowerCase();
    return snap.history.filter((entry) => {
      if (originFilter !== 'all' && entry.origin !== originFilter) return false;
      if (!q) return true;
      return (
        entry.expression.toLowerCase().includes(q) ||
        entry.result.toLowerCase().includes(q) ||
        entry.mode.toLowerCase().includes(q)
      );
    });
  }, [snap.history, tapeSearch, originFilter]);

  const copyValue = async (text: string, id: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      window.setTimeout(() => setCopiedId((prev) => (prev === id ? null : prev)), 1400);
    } catch {
      // Ignore clipboard failures
    }
  };

  const exportCsv = () => {
    const rows = [
      ['Timestamp', 'Origin', 'Mode', 'AngleUnit', 'Expression', 'Result'].join(','),
      ...filteredHistory.map((h) =>
        [
          new Date(h.timestamp).toISOString(),
          h.origin,
          h.mode,
          h.angleUnit,
          `"${h.expression.replace(/"/g, '""')}"`,
          `"${h.result.replace(/"/g, '""')}"`,
        ].join(','),
      ),
    ];
    const blob = new Blob([rows.join('\n')], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'draco-calculator-tape.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleCatSelect = (next: UnitCategoryId) => {
    setCatId(next);
    const found = UNIT_CATEGORIES.find((c) => c.id === next);
    if (found && found.units.length >= 2) {
      setFromUnit(found.units[0].id);
      setToUnit(found.units[1].id);
    }
  };

  const showFormula = !focusedId || focusedId === 'web-formula';
  const showConverter = !focusedId || focusedId === 'web-converter';
  const showTape = !focusedId || focusedId === 'web-tape';

  return (
    <div className="w-full h-full min-h-0 flex flex-col lg:flex-row items-stretch gap-2.5 lg:gap-0 overflow-hidden">
      {(showFormula || showConverter) && (
        <div className="flex-1 min-h-0 flex flex-col gap-2.5 min-w-0 overflow-hidden">
          {showFormula && (
            <FloatingSection
              id="web-formula"
              title={`${t.appName} — ${t.platforms.web}`}
              subtitle={t.layout.tripleTapHint}
              isFocused={focusedId === 'web-formula'}
              onToggleFocus={onToggleFocus}
              expandLabel={t.layout.expand}
              restoreLabel={t.layout.restore}
              className="flex-1 min-h-0"
              headerActions={
                <div className="flex items-center gap-1 mr-1">
                  {(['DEG', 'RAD', 'GRAD'] as const).map((unit) => (
                    <button
                      key={unit}
                      type="button"
                      onClick={() => dracoBackend.setAngleUnit(unit)}
                      className={`px-2 py-1 text-[11px] font-medium rounded-md transition-colors ${
                        snap.angleUnit === unit
                          ? 'bg-[var(--draco-brand-soft)] text-[var(--draco-brand)]'
                          : 'text-slate-500 dark:text-slate-400 hover:bg-slate-200/60 dark:hover:bg-white/10'
                      }`}
                    >
                      {unit}
                    </button>
                  ))}
                </div>
              }
              bodyClassName="p-3 sm:p-4 flex flex-col gap-2.5 min-h-0 overflow-hidden"
            >
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  dracoBackend.evaluate('web', 'scientific');
                }}
                className="space-y-3"
              >
                <input
                  type="text"
                  value={snap.expression}
                  onChange={(e) => dracoBackend.setExpression(e.target.value)}
                  placeholder={t.calc.formulaPlaceholder}
                  aria-label="Formula input"
                  className="w-full px-4 py-3.5 rounded-xl bg-slate-50/90 dark:bg-black/25 border border-slate-200 dark:border-slate-700 font-mono text-lg text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[var(--draco-brand)]"
                />

                <div className="flex flex-wrap items-baseline justify-between gap-4 px-1">
                  <div className="min-h-[36px] flex items-baseline gap-2.5">
                    {snap.error ? (
                      <span className="text-sm font-medium text-red-600 dark:text-red-400">
                        {snap.error}
                      </span>
                    ) : (
                      <>
                        <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                          {snap.livePreview && !snap.justEvaluated ? t.calc.preview : t.calc.result}
                        </span>
                        <span className="text-3xl font-mono tabular-nums font-semibold text-slate-900 dark:text-white">
                          {snap.livePreview && !snap.justEvaluated ? snap.livePreview : snap.result}
                        </span>
                      </>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => copyValue(snap.result, 'current')}
                      className="px-3 py-1.5 rounded-lg text-xs font-medium inline-flex items-center gap-1.5 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-white/5"
                    >
                      {copiedId === 'current' ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                      {copiedId === 'current' ? t.calc.copied : t.calc.copy}
                    </button>
                    <button
                      type="button"
                      onClick={() => dracoBackend.clearAll()}
                      className="px-3 py-1.5 rounded-lg text-xs font-medium inline-flex items-center gap-1.5 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-white/5"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      {t.calc.reset}
                    </button>
                    <button
                      type="submit"
                      className="px-4 py-1.5 rounded-lg text-xs font-semibold bg-[var(--draco-brand)] hover:bg-[var(--draco-brand-hover)] text-white"
                    >
                      {t.calc.evaluate}
                    </button>
                  </div>
                </div>
              </form>

              <div className="pt-3 border-t border-slate-200/70 dark:border-slate-700/60 flex flex-wrap items-center gap-2">
                <span className="text-xs text-slate-500 dark:text-slate-400">{t.calc.constants}</span>
                {Object.entries(MATH_CONSTANTS).map(([key, c]) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() =>
                      dracoBackend.appendToken(
                        key === 'pi' || key === 'phi' || key === 'e' ? c.symbol : String(c.value),
                      )
                    }
                    className="px-2.5 py-1 rounded-lg text-xs font-mono bg-slate-100/90 dark:bg-white/5 hover:bg-slate-200 dark:hover:bg-white/10 text-slate-800 dark:text-slate-200"
                  >
                    {c.symbol} <span className="font-sans opacity-65">{c.label}</span>
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-6 gap-2">
                {[
                  { l: 'sin', tok: 'sin(' },
                  { l: 'cos', tok: 'cos(' },
                  { l: 'tan', tok: 'tan(' },
                  { l: 'ln', tok: 'ln(' },
                  { l: 'log', tok: 'log(' },
                  { l: '√', tok: 'sqrt(' },
                  { l: '(', tok: '(' },
                  { l: ')', tok: ')' },
                  { l: '^', tok: '^' },
                  { l: '!', tok: '!' },
                  { l: '%', tok: '%' },
                  { l: 'abs', tok: 'abs(' },
                ].map((item) => (
                  <button
                    key={item.l}
                    type="button"
                    onClick={() => dracoBackend.appendToken(item.tok)}
                    className="h-10 rounded-xl font-mono text-xs font-medium bg-slate-100/90 dark:bg-white/5 hover:bg-slate-200/80 dark:hover:bg-white/10 text-slate-800 dark:text-slate-200"
                  >
                    {item.l}
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-4 gap-2">
                <WebKey label="7" onClick={() => dracoBackend.appendToken('7')} />
                <WebKey label="8" onClick={() => dracoBackend.appendToken('8')} />
                <WebKey label="9" onClick={() => dracoBackend.appendToken('9')} />
                <WebKey label="÷" accent onClick={() => dracoBackend.appendToken('÷')} />
                <WebKey label="4" onClick={() => dracoBackend.appendToken('4')} />
                <WebKey label="5" onClick={() => dracoBackend.appendToken('5')} />
                <WebKey label="6" onClick={() => dracoBackend.appendToken('6')} />
                <WebKey label="×" accent onClick={() => dracoBackend.appendToken('×')} />
                <WebKey label="1" onClick={() => dracoBackend.appendToken('1')} />
                <WebKey label="2" onClick={() => dracoBackend.appendToken('2')} />
                <WebKey label="3" onClick={() => dracoBackend.appendToken('3')} />
                <WebKey label="−" accent onClick={() => dracoBackend.appendToken('−')} />
                <WebKey label="0" onClick={() => dracoBackend.appendToken('0')} />
                <WebKey label="." onClick={() => dracoBackend.appendToken('.')} />
                <WebKey label={<Delete className="w-4 h-4 mx-auto" />} ariaLabel="Backspace" onClick={() => dracoBackend.backspace()} />
                <WebKey label="+" accent onClick={() => dracoBackend.appendToken('+')} />
              </div>
            </FloatingSection>
          )}

          {showConverter && (
            <FloatingSection
              id="web-converter"
              title={t.calc.quickConverter}
              isFocused={focusedId === 'web-converter'}
              onToggleFocus={onToggleFocus}
              expandLabel={t.layout.expand}
              restoreLabel={t.layout.restore}
              bodyClassName="p-4 space-y-3"
              headerActions={
                <div className="flex items-center gap-1 mr-1">
                  {UNIT_CATEGORIES.slice(0, 4).map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => handleCatSelect(c.id)}
                      className={`px-2 py-1 text-[11px] rounded-md transition-colors hidden sm:inline-block ${
                        catId === c.id
                          ? 'bg-[var(--draco-brand-soft)] text-[var(--draco-brand)] font-semibold'
                          : 'text-slate-500 dark:text-slate-400 hover:bg-slate-200/60 dark:hover:bg-white/10'
                      }`}
                    >
                      {c.label}
                    </button>
                  ))}
                </div>
              }
            >
              <div className="grid grid-cols-1 sm:grid-cols-[1fr_auto_1fr] gap-3 items-center">
                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    value={convAmount}
                    onChange={(e) => setConvAmount(e.target.value)}
                    className="w-full h-10 px-3 rounded-xl bg-slate-50/90 dark:bg-black/25 border border-slate-200 dark:border-slate-700 font-mono tabular-nums text-sm text-slate-900 dark:text-white"
                  />
                  <select
                    value={fromUnit}
                    onChange={(e) => setFromUnit(e.target.value)}
                    className="h-10 px-2.5 rounded-xl bg-slate-50/90 dark:bg-black/25 border border-slate-200 dark:border-slate-700 text-xs text-slate-800 dark:text-slate-200"
                  >
                    {currentCategory.units.map((u) => (
                      <option key={u.id} value={u.id}>
                        {u.symbol}
                      </option>
                    ))}
                  </select>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    const prev = fromUnit;
                    setFromUnit(toUnit);
                    setToUnit(prev);
                  }}
                  aria-label={t.calc.swapUnits}
                  className="mx-auto w-9 h-9 rounded-xl border border-slate-200 dark:border-slate-700 flex items-center justify-center text-slate-600 dark:text-slate-300"
                >
                  <ArrowLeftRight className="w-3.5 h-3.5" />
                </button>

                <div className="flex items-center gap-2">
                  <div className="w-full h-10 px-3 rounded-xl bg-slate-50/90 dark:bg-black/25 border border-slate-200 dark:border-slate-700 font-mono tabular-nums text-sm font-semibold text-[var(--draco-brand)] flex items-center truncate">
                    {convertedOut}
                  </div>
                  <select
                    value={toUnit}
                    onChange={(e) => setToUnit(e.target.value)}
                    className="h-10 px-2.5 rounded-xl bg-slate-50/90 dark:bg-black/25 border border-slate-200 dark:border-slate-700 text-xs text-slate-800 dark:text-slate-200"
                  >
                    {currentCategory.units.map((u) => (
                      <option key={u.id} value={u.id}>
                        {u.symbol}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </FloatingSection>
          )}
        </div>
      )}

      {(showFormula || showConverter) && showTape && !focusedId && (
        <SplitResizeHandle
          label="Resize calculation tape"
          onDelta={(dx) => setTapeWidth((w) => Math.max(260, Math.min(580, w - dx)))}
        />
      )}

      {showTape && (
        <FloatingSection
          id="web-tape"
          title={t.calc.tape}
          isFocused={focusedId === 'web-tape'}
          onToggleFocus={onToggleFocus}
          expandLabel={t.layout.expand}
          restoreLabel={t.layout.restore}
          className={`flex flex-col min-h-0 h-full ${focusedId === 'web-tape' ? 'flex-1' : 'w-full lg:w-[var(--web-tape-w)] shrink-0 hidden lg:flex'}`}
          headerActions={
            <div className="flex items-center gap-1 mr-1">
              <button
                type="button"
                onClick={exportCsv}
                disabled={filteredHistory.length === 0}
                className="px-2 py-1 text-[11px] font-medium rounded-md inline-flex items-center gap-1 text-slate-600 dark:text-slate-300 hover:bg-slate-200/60 dark:hover:bg-white/10 disabled:opacity-40"
              >
                <Download className="w-3 h-3" />
                CSV
              </button>
              <button
                type="button"
                onClick={() => dracoBackend.clearHistory()}
                disabled={snap.history.length === 0}
                aria-label={t.calc.clearHistory}
                className="p-1.5 rounded-md text-slate-500 hover:text-red-600 dark:hover:text-red-400 disabled:opacity-40"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          }
          bodyClassName="flex flex-col min-h-0 overflow-hidden"
        >
          <div
            className="p-3 border-b border-slate-200/70 dark:border-slate-700/60 space-y-2.5"
            ref={(el) => {
              const parent = el?.closest('section') as HTMLElement | null;
              if (parent && !focusedId) {
                parent.style.setProperty('--web-tape-w', `${tapeWidth}px`);
              }
            }}
          >
            <div className="relative">
              <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={tapeSearch}
                onChange={(e) => setTapeSearch(e.target.value)}
                placeholder={t.calc.filterPlaceholder}
                className="w-full h-9 pl-8 pr-3 rounded-xl bg-slate-50/90 dark:bg-black/25 border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-white"
              />
            </div>

            <div className="flex flex-wrap gap-1">
              {(['all', 'windows', 'android', 'web'] as const).map((origin) => (
                <button
                  key={origin}
                  type="button"
                  onClick={() => setOriginFilter(origin)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-colors ${
                    originFilter === origin
                      ? 'bg-[var(--draco-brand)] text-white'
                      : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-white/5'
                  }`}
                >
                  {origin === 'all' ? t.calc.all : origin === 'windows' ? t.platforms.windows : origin === 'android' ? t.platforms.android : t.platforms.web}
                </button>
              ))}
            </div>
          </div>

          <div className="flex-1 min-h-0 overflow-hidden divide-y divide-slate-200/60 dark:divide-slate-700/50">
            {filteredHistory.length === 0 ? (
              <p className="text-xs text-slate-500 dark:text-slate-400 text-center py-14 px-5">
                {t.calc.noHistory}
              </p>
            ) : (
              filteredHistory.map((item) => (
                <div
                  key={item.id}
                  className="px-4 py-3 hover:bg-slate-50/70 dark:hover:bg-white/5 transition-colors flex items-start justify-between gap-3"
                >
                  <button
                    type="button"
                    onClick={() => dracoBackend.recallHistory(item)}
                    className="text-left min-w-0 flex-1"
                  >
                    <div className="text-xs font-mono text-slate-500 dark:text-slate-400 truncate">
                      {item.expression}
                    </div>
                    <div className="text-lg font-mono tabular-nums font-semibold text-slate-900 dark:text-white mt-0.5">
                      = {item.result}
                    </div>
                    <div className="text-[11px] text-slate-400 dark:text-slate-500 mt-0.5 capitalize">
                      {item.origin} · {item.mode} · {item.angleUnit}
                    </div>
                  </button>
                  <div className="flex items-center gap-1 shrink-0 pt-1">
                    <button
                      type="button"
                      onClick={() => copyValue(item.result, item.id)}
                      aria-label={t.calc.copy}
                      className="p-1.5 rounded text-slate-400 hover:text-slate-800 dark:hover:text-white"
                    >
                      {copiedId === item.id ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                    </button>
                    <button
                      type="button"
                      onClick={() => dracoBackend.removeHistoryItem(item.id)}
                      aria-label="Remove entry"
                      className="p-1.5 rounded text-slate-400 hover:text-red-600 dark:hover:text-red-400"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </FloatingSection>
      )}
    </div>
  );
}

function WebKey({
  label,
  onClick,
  accent,
  ariaLabel,
}: {
  label: React.ReactNode;
  onClick: () => void;
  accent?: boolean;
  ariaLabel?: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={ariaLabel}
      className={`h-12 rounded-xl text-base font-mono font-medium border transition-transform active:scale-[0.98] ${
        accent
          ? 'bg-[var(--draco-brand-soft)] border-[var(--draco-brand)]/35 text-[var(--draco-brand)] hover:opacity-90'
          : 'bg-white/90 dark:bg-white/8 border-slate-200/80 dark:border-slate-700/60 text-slate-900 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-white/12'
      }`}
    >
      {label}
    </button>
  );
}
