import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeftRight,
  Binary,
  Calculator,
  Delete,
  FlaskConical,
  History,
  Ruler,
  Trash2,
} from 'lucide-react';
import { dracoBackend } from '../../backend/engine';
import { convertUnit, formatNumber } from '../../backend/evaluator';
import { getTranslations } from '../../backend/i18n';
import { dracoPrefs, DracoPreferencesSnapshot } from '../../backend/preferences';
import {
  CalcMode,
  DracoBackendSnapshot,
  UNIT_CATEGORIES,
  UnitCategoryId,
  WordSize,
} from '../../backend/types';
import { FloatingSection } from '../../shell/FloatingSection';
import { SplitResizeHandle } from '../../shell/SplitResizeHandle';

interface WindowsDracoAppProps {
  focusedId: string | null;
  onToggleFocus: (id: string) => void;
  layoutResetKey: number;
}

/**
 * Isolated Windows Desktop Frontend (Floating Fluent Sections).
 * Zero imports from Android or Web frontends — talks exclusively to dracoBackend & dracoPrefs.
 */
export function WindowsDracoApp({
  focusedId,
  onToggleFocus,
  layoutResetKey,
}: WindowsDracoAppProps) {
  const [snap, setSnap] = useState<DracoBackendSnapshot>(() => dracoBackend.getSnapshot());
  const [prefs, setPrefs] = useState<DracoPreferencesSnapshot>(() => dracoPrefs.getSnapshot());
  const [mode, setMode] = useState<CalcMode>('standard');
  const [sideTab, setSideTab] = useState<'history' | 'memory'>('history');
  const [invTrig, setInvTrig] = useState(false);

  // Runtime-only resizable panel width (resets on refresh per Condition 13)
  const [historyWidth, setHistoryWidth] = useState(310);

  // Converter local state
  const [catId, setCatId] = useState<UnitCategoryId>('length');
  const [fromUnit, setFromUnit] = useState('km');
  const [toUnit, setToUnit] = useState('mi');
  const [convInput, setConvInput] = useState('12');
  const [bitOperand, setBitOperand] = useState('15');
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => dracoBackend.subscribe(setSnap), []);
  useEffect(() => dracoPrefs.subscribe(setPrefs), []);
  useEffect(() => {
    setHistoryWidth(310);
  }, [layoutResetKey]);

  const t = getTranslations(prefs.resolvedLanguage);

  const currentCategory = useMemo(
    () => UNIT_CATEGORIES.find((c) => c.id === catId) ?? UNIT_CATEGORIES[0],
    [catId],
  );

  const convertedValue = useMemo(() => {
    const parsed = Number(convInput);
    if (!Number.isFinite(parsed)) return '0';
    return formatNumber(convertUnit(parsed, catId, fromUnit, toUnit), 8);
  }, [convInput, catId, fromUnit, toUnit]);

  const progRep = useMemo(
    () => dracoBackend.getProgrammerRepresentation(),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [snap.programmerValue, snap.wordSize],
  );

  const handleCategoryChange = (nextCat: UnitCategoryId) => {
    setCatId(nextCat);
    const cat = UNIT_CATEGORIES.find((c) => c.id === nextCat);
    if (cat && cat.units.length >= 2) {
      setFromUnit(cat.units[0].id);
      setToUnit(cat.units[1].id);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (mode === 'converter') return;
    if (e.target instanceof HTMLInputElement || e.target instanceof HTMLSelectElement) return;
    if (mode === 'programmer') {
      if (e.key === 'Escape') dracoBackend.setProgrammerNumber(0);
      return;
    }
    if (/^[0-9.()]$/.test(e.key)) {
      e.preventDefault();
      dracoBackend.appendToken(e.key);
    } else if (e.key === '+') {
      e.preventDefault();
      dracoBackend.appendToken('+');
    } else if (e.key === '-') {
      e.preventDefault();
      dracoBackend.appendToken('−');
    } else if (e.key === '*') {
      e.preventDefault();
      dracoBackend.appendToken('×');
    } else if (e.key === '/') {
      e.preventDefault();
      dracoBackend.appendToken('÷');
    } else if (e.key === '^') {
      e.preventDefault();
      dracoBackend.appendToken('^');
    } else if (e.key === 'Enter' || e.key === '=') {
      e.preventDefault();
      dracoBackend.evaluate('windows', mode);
    } else if (e.key === 'Backspace') {
      e.preventDefault();
      dracoBackend.backspace();
    } else if (e.key === 'Escape' && !focusedId) {
      e.preventDefault();
      dracoBackend.clearAll();
    }
  };

  const modes: Array<{ id: CalcMode; label: string; icon: React.ReactNode }> = [
    { id: 'standard', label: t.calc.standard, icon: <Calculator className="w-4 h-4 shrink-0" /> },
    { id: 'scientific', label: t.calc.scientific, icon: <FlaskConical className="w-4 h-4 shrink-0" /> },
    { id: 'programmer', label: t.calc.programmer, icon: <Binary className="w-4 h-4 shrink-0" /> },
    { id: 'converter', label: t.calc.converter, icon: <Ruler className="w-4 h-4 shrink-0" /> },
  ];

  const showModes = !focusedId || focusedId === 'win-modes';
  const showMain = !focusedId || focusedId === 'win-main';
  const showHistory = !focusedId || focusedId === 'win-history';

  return (
    <div
      ref={containerRef}
      tabIndex={0}
      onKeyDown={handleKeyDown}
      className="w-full h-full min-h-0 flex flex-col gap-2.5 overflow-hidden focus:outline-none"
    >
      {/* Floating Mode Ribbon Bar */}
      {showModes && (
        <FloatingSection
          id="win-modes"
          title={`${t.appName} — ${t.platforms.windows}`}
          subtitle={t.layout.tripleTapHint}
          isFocused={focusedId === 'win-modes'}
          onToggleFocus={onToggleFocus}
          expandLabel={t.layout.expand}
          restoreLabel={t.layout.restore}
          bodyClassName="px-3 py-2.5 flex flex-wrap items-center justify-between gap-2"
        >
          <div className="flex flex-wrap items-center gap-1.5">
            {modes.map((m) => {
              const active = mode === m.id;
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setMode(m.id)}
                  className={`h-9 px-3.5 rounded-xl flex items-center gap-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-[var(--draco-brand)] text-white shadow-sm'
                      : 'bg-slate-100/80 dark:bg-white/5 text-slate-700 dark:text-slate-200 hover:bg-slate-200/80 dark:hover:bg-white/10'
                  }`}
                >
                  {m.icon}
                  <span>{m.label}</span>
                </button>
              );
            })}
          </div>
          <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
            <span>{snap.angleUnit}</span>
            <span aria-hidden="true">·</span>
            <span>{prefs.themeFamily === 'draco' ? t.dracoTheme : t.classicTheme}</span>
          </div>
        </FloatingSection>
      )}

      {/* Split Floating Workspace: Calculator + Resize Handle + History/Memory */}
      <div className="flex-1 min-h-0 flex flex-col lg:flex-row items-stretch gap-2.5 lg:gap-0 overflow-hidden">
        {showMain && (
          <FloatingSection
            id="win-main"
            title={modes.find((m) => m.id === mode)?.label ?? t.calc.standard}
            isFocused={focusedId === 'win-main'}
            onToggleFocus={onToggleFocus}
            expandLabel={t.layout.expand}
            restoreLabel={t.layout.restore}
            className="flex-1 min-h-0 h-full"
            bodyClassName="p-3 sm:p-4 flex flex-col min-h-0 overflow-hidden"
          >
            {mode === 'converter' ? (
              <div className="flex-1 flex flex-col gap-5">
                <div className="flex flex-wrap gap-1.5">
                  {UNIT_CATEGORIES.map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => handleCategoryChange(c.id)}
                      className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap ${
                        catId === c.id
                          ? 'bg-[var(--draco-brand)] text-white'
                          : 'bg-slate-100/90 dark:bg-white/5 text-slate-700 dark:text-slate-300 hover:bg-slate-200/80 dark:hover:bg-white/10'
                      }`}
                    >
                      {c.label}
                    </button>
                  ))}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-[1fr_auto_1fr] gap-4 items-center pt-2">
                  <div className="p-4 rounded-xl bg-slate-50/90 dark:bg-black/20 border border-slate-200/80 dark:border-slate-700/60 space-y-3">
                    <label className="block text-xs font-medium text-slate-500 dark:text-slate-400">
                      {t.calc.from}
                    </label>
                    <input
                      type="number"
                      value={convInput}
                      onChange={(e) => setConvInput(e.target.value)}
                      className="w-full text-3xl font-mono tabular-nums font-semibold bg-transparent text-slate-900 dark:text-white focus:outline-none"
                    />
                    <select
                      value={fromUnit}
                      onChange={(e) => setFromUnit(e.target.value)}
                      className="w-full h-10 px-3 rounded-lg text-sm bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 border border-slate-200 dark:border-slate-700"
                    >
                      {currentCategory.units.map((u) => (
                        <option key={u.id} value={u.id}>
                          {u.label} ({u.symbol})
                        </option>
                      ))}
                    </select>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      const prevFrom = fromUnit;
                      setFromUnit(toUnit);
                      setToUnit(prevFrom);
                    }}
                    aria-label={t.calc.swapUnits}
                    className="mx-auto w-11 h-11 rounded-xl flex items-center justify-center bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-200/80 dark:hover:bg-white/10"
                  >
                    <ArrowLeftRight className="w-4 h-4" />
                  </button>

                  <div className="p-4 rounded-xl bg-slate-50/90 dark:bg-black/20 border border-slate-200/80 dark:border-slate-700/60 space-y-3">
                    <span className="block text-xs font-medium text-slate-500 dark:text-slate-400">
                      {t.calc.to}
                    </span>
                    <div className="text-3xl font-mono tabular-nums font-semibold text-[var(--draco-brand)] truncate">
                      {convertedValue}
                    </div>
                    <select
                      value={toUnit}
                      onChange={(e) => setToUnit(e.target.value)}
                      className="w-full h-10 px-3 rounded-lg text-sm bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 border border-slate-200 dark:border-slate-700"
                    >
                      {currentCategory.units.map((u) => (
                        <option key={u.id} value={u.id}>
                          {u.label} ({u.symbol})
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>
            ) : mode === 'programmer' ? (
              <div className="flex-1 flex flex-col gap-4">
                <div className="space-y-1.5">
                  {(['HEX', 'DEC', 'OCT', 'BIN'] as const).map((base) => {
                    const active = snap.activeBase === base;
                    const display =
                      base === 'HEX'
                        ? progRep.hex
                        : base === 'DEC'
                          ? progRep.dec
                          : base === 'OCT'
                            ? progRep.oct
                            : progRep.binaryGrouped;
                    return (
                      <button
                        key={base}
                        type="button"
                        onClick={() => dracoBackend.setActiveBase(base)}
                        className={`w-full px-3.5 py-2.5 rounded-xl flex items-center justify-between gap-4 text-left transition-colors ${
                          active
                            ? 'bg-[var(--draco-brand-soft)] text-[var(--draco-brand)] border border-[var(--draco-brand)]/35'
                            : 'bg-slate-50/70 dark:bg-white/5 text-slate-700 dark:text-slate-300 border border-transparent'
                        }`}
                      >
                        <span className="text-xs font-semibold w-10 shrink-0">{base}</span>
                        <span className="font-mono tabular-nums text-sm truncate flex-1 text-right">
                          {display}
                        </span>
                      </button>
                    );
                  })}
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {([32, 16, 8] as WordSize[]).map((sz) => (
                    <button
                      key={sz}
                      type="button"
                      onClick={() => dracoBackend.setWordSize(sz)}
                      className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors ${
                        snap.wordSize === sz
                          ? 'bg-[var(--draco-brand)] text-white'
                          : 'bg-slate-100 dark:bg-white/5 text-slate-700 dark:text-slate-300'
                      }`}
                    >
                      {sz}-bit
                    </button>
                  ))}
                  <input
                    type="text"
                    placeholder={snap.activeBase}
                    onChange={(e) => dracoBackend.setProgrammerInput(e.target.value, snap.activeBase)}
                    className="ml-auto w-44 h-8 px-2.5 text-xs font-mono rounded-lg bg-slate-50 dark:bg-black/25 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white"
                  />
                </div>

                <div className="p-3 rounded-xl bg-slate-50/80 dark:bg-black/20 border border-slate-200/70 dark:border-slate-700/60 grid grid-cols-4 sm:grid-cols-8 gap-1.5">
                  {Array.from({ length: snap.wordSize }).map((_, idx) => {
                    const bitIndex = snap.wordSize - 1 - idx;
                    const isSet = ((progRep.value >>> bitIndex) & 1) === 1;
                    return (
                      <button
                        key={bitIndex}
                        type="button"
                        onClick={() => dracoBackend.toggleProgrammerBit(bitIndex)}
                        className={`py-1.5 rounded-lg text-center font-mono text-xs tabular-nums transition-colors ${
                          isSet
                            ? 'bg-[var(--draco-brand)] text-white font-semibold'
                            : 'bg-white dark:bg-white/5 text-slate-600 dark:text-slate-400'
                        }`}
                      >
                        <div>{isSet ? '1' : '0'}</div>
                        <div className="text-[10px] opacity-65">{bitIndex}</div>
                      </button>
                    );
                  })}
                </div>

                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <input
                    type="number"
                    value={bitOperand}
                    onChange={(e) => setBitOperand(e.target.value)}
                    aria-label="Bitwise operand"
                    className="w-20 h-9 px-2.5 text-xs font-mono rounded-lg bg-slate-50 dark:bg-black/25 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white"
                  />
                  {(['AND', 'OR', 'XOR', 'LSH', 'RSH', 'NOT'] as const).map((op) => (
                    <button
                      key={op}
                      type="button"
                      onClick={() => dracoBackend.runBitwise(op, Number(bitOperand) || 0)}
                      className="h-9 px-3 text-xs font-medium rounded-lg bg-slate-100 dark:bg-white/5 hover:bg-slate-200/80 dark:hover:bg-white/10 text-slate-800 dark:text-slate-200"
                    >
                      {op}
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={() => dracoBackend.setProgrammerNumber(0)}
                    className="ml-auto h-9 px-3 text-xs font-medium rounded-lg text-red-600 dark:text-red-400 bg-red-50/70 dark:bg-red-950/30"
                  >
                    {t.calc.reset}
                  </button>
                </div>
              </div>
            ) : (
              <div className="flex-1 flex flex-col">
                {/* Numeric Display */}
                <div className="py-5 px-4 mb-3 rounded-2xl bg-slate-50/90 dark:bg-black/25 border border-slate-200/70 dark:border-slate-700/60 text-right min-h-[124px] flex flex-col justify-end">
                  <div className="text-sm font-mono text-slate-500 dark:text-slate-400 min-h-[20px] truncate">
                    {snap.expression || (snap.justEvaluated ? snap.result : '')}
                  </div>
                  <div className="text-4xl sm:text-5xl font-semibold font-mono tabular-nums tracking-tight text-slate-900 dark:text-white break-all">
                    {snap.error ? (
                      <span className="text-xl text-red-600 dark:text-red-400">{snap.error}</span>
                    ) : snap.livePreview && !snap.justEvaluated ? (
                      snap.livePreview
                    ) : (
                      snap.result
                    )}
                  </div>
                </div>

                {/* Memory Bar */}
                <div className="grid grid-cols-6 gap-1.5 mb-2">
                  {[
                    { label: 'MC', fn: () => dracoBackend.memoryClear(), disabled: !snap.hasMemory },
                    { label: 'MR', fn: () => dracoBackend.memoryRecall(), disabled: !snap.hasMemory },
                    { label: 'M+', fn: () => dracoBackend.memoryAdd(), disabled: false },
                    { label: 'M-', fn: () => dracoBackend.memorySubtract(), disabled: false },
                    { label: 'MS', fn: () => dracoBackend.memoryStore(), disabled: false },
                    { label: snap.angleUnit, fn: () => dracoBackend.cycleAngleUnit(), disabled: false },
                  ].map((item) => (
                    <button
                      key={item.label}
                      type="button"
                      disabled={item.disabled}
                      onClick={item.fn}
                      className="h-9 text-xs font-medium rounded-lg hover:bg-slate-100 dark:hover:bg-white/10 text-slate-700 dark:text-slate-300 disabled:opacity-35 transition-colors whitespace-nowrap"
                    >
                      {item.label}
                    </button>
                  ))}
                </div>

                {mode === 'scientific' && (
                  <div className="grid grid-cols-5 gap-1.5 mb-1.5">
                    <WinKey label={invTrig ? '2nd*' : '2nd'} onClick={() => setInvTrig((v) => !v)} subtle active={invTrig} />
                    <WinKey label={invTrig ? 'sin⁻¹' : 'sin'} onClick={() => dracoBackend.appendToken(invTrig ? 'asin(' : 'sin(')} subtle />
                    <WinKey label={invTrig ? 'cos⁻¹' : 'cos'} onClick={() => dracoBackend.appendToken(invTrig ? 'acos(' : 'cos(')} subtle />
                    <WinKey label={invTrig ? 'tan⁻¹' : 'tan'} onClick={() => dracoBackend.appendToken(invTrig ? 'atan(' : 'tan(')} subtle />
                    <WinKey label="π" onClick={() => dracoBackend.appendToken('π')} subtle />
                    <WinKey label="xʸ" onClick={() => dracoBackend.appendToken('^')} subtle />
                    <WinKey label="ln" onClick={() => dracoBackend.appendToken('ln(')} subtle />
                    <WinKey label="log" onClick={() => dracoBackend.appendToken('log(')} subtle />
                    <WinKey label="n!" onClick={() => dracoBackend.appendToken('!')} subtle />
                    <WinKey label="e" onClick={() => dracoBackend.appendToken('e')} subtle />
                  </div>
                )}

                <div className="grid grid-cols-4 gap-1.5 flex-1">
                  <WinKey label="%" onClick={() => dracoBackend.applyInstantUnary('percent')} subtle />
                  <WinKey label="CE" onClick={() => dracoBackend.clearEntry()} subtle />
                  <WinKey label="C" onClick={() => dracoBackend.clearAll()} subtle />
                  <WinKey label={<Delete className="w-4 h-4 mx-auto" />} ariaLabel="Backspace" onClick={() => dracoBackend.backspace()} subtle />

                  <WinKey label="1/x" onClick={() => dracoBackend.applyInstantUnary('reciprocal')} subtle />
                  <WinKey label="x²" onClick={() => dracoBackend.applyInstantUnary('square')} subtle />
                  <WinKey label="√x" onClick={() => dracoBackend.applyInstantUnary('sqrt')} subtle />
                  <WinKey label="÷" onClick={() => dracoBackend.appendToken('÷')} subtle />

                  <WinKey label="7" onClick={() => dracoBackend.appendToken('7')} />
                  <WinKey label="8" onClick={() => dracoBackend.appendToken('8')} />
                  <WinKey label="9" onClick={() => dracoBackend.appendToken('9')} />
                  <WinKey label="×" onClick={() => dracoBackend.appendToken('×')} subtle />

                  <WinKey label="4" onClick={() => dracoBackend.appendToken('4')} />
                  <WinKey label="5" onClick={() => dracoBackend.appendToken('5')} />
                  <WinKey label="6" onClick={() => dracoBackend.appendToken('6')} />
                  <WinKey label="−" onClick={() => dracoBackend.appendToken('−')} subtle />

                  <WinKey label="1" onClick={() => dracoBackend.appendToken('1')} />
                  <WinKey label="2" onClick={() => dracoBackend.appendToken('2')} />
                  <WinKey label="3" onClick={() => dracoBackend.appendToken('3')} />
                  <WinKey label="+" onClick={() => dracoBackend.appendToken('+')} subtle />

                  <WinKey label="+/−" onClick={() => dracoBackend.toggleSign()} />
                  <WinKey label="0" onClick={() => dracoBackend.appendToken('0')} />
                  <WinKey label="." onClick={() => dracoBackend.appendToken('.')} />
                  <WinKey label="=" onClick={() => dracoBackend.evaluate('windows', mode)} primary />
                </div>
              </div>
            )}
          </FloatingSection>
        )}

        {showMain && showHistory && !focusedId && (
          <SplitResizeHandle
            label="Resize history panel"
            onDelta={(dx) => setHistoryWidth((w) => Math.max(240, Math.min(520, w - dx)))}
          />
        )}

        {showHistory && (
          <FloatingSection
            id="win-history"
            title={sideTab === 'history' ? t.calc.history : t.calc.memory}
            isFocused={focusedId === 'win-history'}
            onToggleFocus={onToggleFocus}
            expandLabel={t.layout.expand}
            restoreLabel={t.layout.restore}
            className={`flex flex-col min-h-0 h-full ${focusedId === 'win-history' ? 'flex-1' : 'w-full lg:w-[var(--win-side-w)] shrink-0 hidden lg:flex'}`}
            bodyClassName="flex flex-col min-h-0 overflow-hidden"
            headerActions={
              <div className="flex items-center gap-1 mr-1">
                {(['history', 'memory'] as const).map((tb) => (
                  <button
                    key={tb}
                    type="button"
                    onClick={() => setSideTab(tb)}
                    className={`px-2 py-1 text-[11px] font-medium rounded-md transition-colors ${
                      sideTab === tb
                        ? 'bg-[var(--draco-brand-soft)] text-[var(--draco-brand)]'
                        : 'text-slate-500 dark:text-slate-400 hover:bg-slate-200/60 dark:hover:bg-white/10'
                    }`}
                  >
                    {tb === 'history' ? t.calc.history : t.calc.memory}
                  </button>
                ))}
              </div>
            }
          >
            <div
              style={{ ['--win-side-w' as string]: `${historyWidth}px` }}
              className="hidden"
            />
            <div
              className="flex-1 min-h-0 overflow-hidden p-2.5 space-y-1.5"
              ref={(el) => {
                const parent = el?.closest('section') as HTMLElement | null;
                if (parent && !focusedId) {
                  parent.style.setProperty('--win-side-w', `${historyWidth}px`);
                }
              }}
            >
              {sideTab === 'history' ? (
                snap.history.length === 0 ? (
                  <div className="h-44 flex flex-col items-center justify-center text-center text-slate-500 dark:text-slate-400 px-4">
                    <History className="w-5 h-5 mb-2 opacity-60" />
                    <p className="text-xs">{t.calc.noHistory}</p>
                  </div>
                ) : (
                  snap.history.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => dracoBackend.recallHistory(item)}
                      className="w-full p-2.5 rounded-xl text-right bg-slate-50/70 dark:bg-white/5 hover:bg-slate-100 dark:hover:bg-white/10 transition-colors"
                    >
                      <div className="text-xs font-mono text-slate-500 dark:text-slate-400 truncate">
                        {item.expression} =
                      </div>
                      <div className="text-lg font-mono tabular-nums font-semibold text-slate-900 dark:text-white">
                        {item.result}
                      </div>
                      <div className="text-[11px] text-slate-400 dark:text-slate-500 capitalize">
                        {item.origin} · {item.mode}
                      </div>
                    </button>
                  ))
                )
              ) : snap.hasMemory ? (
                <div className="p-4 rounded-xl bg-slate-50/90 dark:bg-white/5 text-right space-y-2">
                  <div className="text-xs text-slate-500 dark:text-slate-400">{t.calc.memory}</div>
                  <div className="text-2xl font-mono tabular-nums font-semibold text-slate-900 dark:text-white">
                    {formatNumber(snap.memory)}
                  </div>
                  <div className="flex justify-end gap-1.5 pt-1">
                    <button
                      type="button"
                      onClick={() => dracoBackend.memoryRecall()}
                      className="px-2.5 py-1 text-xs rounded-md bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
                    >
                      MR
                    </button>
                    <button
                      type="button"
                      onClick={() => dracoBackend.memoryClear()}
                      className="px-2.5 py-1 text-xs rounded-md text-red-600 dark:text-red-400 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
                    >
                      MC
                    </button>
                  </div>
                </div>
              ) : (
                <p className="text-xs text-slate-500 dark:text-slate-400 text-center py-12 px-4">
                  {t.calc.memoryEmpty}
                </p>
              )}
            </div>

            {sideTab === 'history' && snap.history.length > 0 && (
              <div className="p-2.5 border-t border-slate-200/70 dark:border-slate-700/60 flex justify-end">
                <button
                  type="button"
                  onClick={() => dracoBackend.clearHistory()}
                  className="px-3 py-1.5 text-xs font-medium rounded-lg inline-flex items-center gap-1.5 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/10"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  {t.calc.clearHistory}
                </button>
              </div>
            )}
          </FloatingSection>
        )}
      </div>
    </div>
  );
}

function WinKey({
  label,
  onClick,
  subtle,
  primary,
  active,
  ariaLabel,
}: {
  label: React.ReactNode;
  onClick: () => void;
  subtle?: boolean;
  primary?: boolean;
  active?: boolean;
  ariaLabel?: string;
}) {
  let cls =
    'bg-white/90 dark:bg-white/8 hover:bg-slate-50 dark:hover:bg-white/12 text-slate-900 dark:text-white border-slate-200/90 dark:border-slate-700/70';
  if (primary) {
    cls = 'bg-[var(--draco-brand)] hover:bg-[var(--draco-brand-hover)] text-white border-transparent font-semibold';
  } else if (active) {
    cls = 'bg-[var(--draco-brand-soft)] text-[var(--draco-brand)] border-[var(--draco-brand)]/40 font-semibold';
  } else if (subtle) {
    cls =
      'bg-slate-100/85 dark:bg-white/5 hover:bg-slate-200/80 dark:hover:bg-white/10 text-slate-800 dark:text-slate-200 border-slate-200/70 dark:border-slate-700/60';
  }

  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={ariaLabel}
      className={`min-h-[48px] rounded-xl border text-sm font-medium transition-transform active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--draco-brand)] ${cls}`}
    >
      {label}
    </button>
  );
}
