import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowUpDown,
  Calculator,
  ChevronDown,
  ChevronUp,
  Delete,
  History,
  Ruler,
  Smartphone,
  Tablet,
  Trash2,
} from 'lucide-react';
import { dracoBackend } from '../../backend/engine';
import { convertUnit, formatNumber } from '../../backend/evaluator';
import { getTranslations } from '../../backend/i18n';
import { dracoPrefs, DracoPreferencesSnapshot } from '../../backend/preferences';
import { DracoBackendSnapshot, UNIT_CATEGORIES, UnitCategoryId } from '../../backend/types';
import { FloatingSection } from '../../shell/FloatingSection';

interface AndroidDracoAppProps {
  focusedId: string | null;
  onToggleFocus: (id: string) => void;
}

/**
 * Isolated Android Mobile Frontend (Floating Material 3 Sections).
 * Zero imports from Windows or Web frontends — talks exclusively to dracoBackend & dracoPrefs.
 */
export function AndroidDracoApp({ focusedId, onToggleFocus }: AndroidDracoAppProps) {
  const [snap, setSnap] = useState<DracoBackendSnapshot>(() => dracoBackend.getSnapshot());
  const [prefs, setPrefs] = useState<DracoPreferencesSnapshot>(() => dracoPrefs.getSnapshot());
  const [tab, setTab] = useState<'calc' | 'convert' | 'history'>('calc');
  const [sciOpen, setSciOpen] = useState(false);
  const [formFactor, setFormFactor] = useState<'phone' | 'tablet'>('phone');

  const [catId, setCatId] = useState<UnitCategoryId>('temperature');
  const [fromUnit, setFromUnit] = useState('c');
  const [toUnit, setToUnit] = useState('f');
  const [amount, setAmount] = useState('25');

  useEffect(() => dracoBackend.subscribe(setSnap), []);
  useEffect(() => dracoPrefs.subscribe(setPrefs), []);

  const t = getTranslations(prefs.resolvedLanguage);

  const category = useMemo(
    () => UNIT_CATEGORIES.find((c) => c.id === catId) ?? UNIT_CATEGORIES[0],
    [catId],
  );

  const converted = useMemo(() => {
    const n = Number(amount);
    if (!Number.isFinite(n)) return '0';
    return formatNumber(convertUnit(n, catId, fromUnit, toUnit), 6);
  }, [amount, catId, fromUnit, toUnit]);

  const selectCategory = (id: UnitCategoryId) => {
    setCatId(id);
    const next = UNIT_CATEGORIES.find((c) => c.id === id);
    if (next && next.units.length >= 2) {
      setFromUnit(next.units[0].id);
      setToUnit(next.units[1].id);
    }
  };

  return (
    <div className="w-full h-full min-h-0 flex flex-col items-center justify-center overflow-hidden">
      <FloatingSection
        id="android-shell"
        title={`${t.appName} — ${t.platforms.android}`}
        subtitle={t.layout.tripleTapHint}
        isFocused={focusedId === 'android-shell'}
        onToggleFocus={onToggleFocus}
        expandLabel={t.layout.expand}
        restoreLabel={t.layout.restore}
        className={`w-full h-full min-h-0 transition-all duration-200 ${
          focusedId === 'android-shell'
            ? 'max-w-full'
            : formFactor === 'phone'
              ? 'max-w-[430px]'
              : 'max-w-[820px]'
        }`}
        headerActions={
          <div className="hidden sm:flex items-center gap-1 mr-1">
            <button
              type="button"
              onClick={() => setFormFactor('phone')}
              aria-label="Phone size"
              className={`w-7 h-7 rounded-md flex items-center justify-center ${
                formFactor === 'phone'
                  ? 'bg-[var(--draco-brand-soft)] text-[var(--draco-brand)]'
                  : 'text-slate-500 hover:bg-slate-200/60 dark:hover:bg-white/10'
              }`}
            >
              <Smartphone className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setFormFactor('tablet')}
              aria-label="Tablet size"
              className={`w-7 h-7 rounded-md flex items-center justify-center ${
                formFactor === 'tablet'
                  ? 'bg-[var(--draco-brand-soft)] text-[var(--draco-brand)]'
                  : 'text-slate-500 hover:bg-slate-200/60 dark:hover:bg-white/10'
              }`}
            >
              <Tablet className="w-3.5 h-3.5" />
            </button>
          </div>
        }
        bodyClassName="p-2.5 flex flex-col gap-2 min-h-0 overflow-hidden"
      >
        {tab === 'calc' && (
          <>
            {/* Floating Display Card */}
            <div className="p-4 rounded-2xl bg-slate-100/90 dark:bg-black/25 border border-slate-200/80 dark:border-slate-700/60 min-h-[140px] flex flex-col justify-end text-right">
              <div className="flex items-center justify-between mb-auto">
                <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                  {prefs.themeFamily === 'draco' ? t.dracoTheme : t.classicTheme}
                </span>
                <button
                  type="button"
                  onClick={() => dracoBackend.cycleAngleUnit()}
                  className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-[var(--draco-brand-soft)] text-[var(--draco-brand)]"
                >
                  {snap.angleUnit}
                </button>
              </div>
              <div className="text-base font-mono text-slate-500 dark:text-slate-400 min-h-[24px] break-all">
                {snap.expression}
              </div>
              <div className="text-4xl font-mono tabular-nums font-semibold text-slate-900 dark:text-white break-all">
                {snap.error ? (
                  <span className="text-lg text-red-600 dark:text-red-400">{snap.error}</span>
                ) : snap.livePreview && !snap.justEvaluated ? (
                  <span className="text-[var(--draco-brand)]">{snap.livePreview}</span>
                ) : (
                  snap.result
                )}
              </div>
            </div>

            {/* Floating Scientific Drawer */}
            <div className="p-2 rounded-2xl bg-slate-50/90 dark:bg-white/5 border border-slate-200/70 dark:border-slate-700/50">
              <div className="flex items-center gap-1.5">
                <div className="grid grid-cols-4 gap-1.5 flex-1">
                  {[
                    { l: '√', tok: 'sqrt(' },
                    { l: 'π', tok: 'π' },
                    { l: '^', tok: '^' },
                    { l: '!', tok: '!' },
                  ].map((fn) => (
                    <button
                      key={fn.l}
                      type="button"
                      onClick={() => dracoBackend.appendToken(fn.tok)}
                      className="h-9 rounded-full text-xs font-medium text-slate-800 dark:text-slate-200 hover:bg-slate-200/70 dark:hover:bg-white/10"
                    >
                      {fn.l}
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() => setSciOpen((v) => !v)}
                  aria-label="Toggle scientific drawer"
                  className="w-9 h-9 rounded-full flex items-center justify-center bg-[var(--draco-brand-soft)] text-[var(--draco-brand)]"
                >
                  {sciOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                </button>
              </div>
              {sciOpen && (
                <div className="grid grid-cols-5 gap-1.5 mt-2">
                  {[
                    { l: 'sin', t: 'sin(' },
                    { l: 'cos', t: 'cos(' },
                    { l: 'tan', t: 'tan(' },
                    { l: 'ln', t: 'ln(' },
                    { l: 'log', t: 'log(' },
                    { l: 'e', t: 'e' },
                    { l: '(', t: '(' },
                    { l: ')', t: ')' },
                    { l: 'abs', t: 'abs(' },
                    { l: 'φ', t: 'φ' },
                  ].map((fn) => (
                    <button
                      key={fn.l}
                      type="button"
                      onClick={() => dracoBackend.appendToken(fn.t)}
                      className="h-9 rounded-full text-xs font-medium bg-white dark:bg-white/8 text-slate-800 dark:text-slate-200 active:scale-95 transition-transform"
                    >
                      {fn.l}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Floating Thumb-Zone Keypad */}
            <div className="flex-1 min-h-0 p-2 rounded-2xl bg-slate-100/70 dark:bg-black/20 border border-slate-200/70 dark:border-slate-700/50 grid grid-cols-4 grid-rows-5 gap-1.5">
              <M3Key label="AC" tone="tertiary" onClick={() => dracoBackend.clearAll()} />
              <M3Key label="( )" tone="secondary" onClick={() => dracoBackend.appendToken('(')} />
              <M3Key label="%" tone="secondary" onClick={() => dracoBackend.applyInstantUnary('percent')} />
              <M3Key label="÷" tone="secondary" onClick={() => dracoBackend.appendToken('÷')} />

              <M3Key label="7" onClick={() => dracoBackend.appendToken('7')} />
              <M3Key label="8" onClick={() => dracoBackend.appendToken('8')} />
              <M3Key label="9" onClick={() => dracoBackend.appendToken('9')} />
              <M3Key label="×" tone="secondary" onClick={() => dracoBackend.appendToken('×')} />

              <M3Key label="4" onClick={() => dracoBackend.appendToken('4')} />
              <M3Key label="5" onClick={() => dracoBackend.appendToken('5')} />
              <M3Key label="6" onClick={() => dracoBackend.appendToken('6')} />
              <M3Key label="−" tone="secondary" onClick={() => dracoBackend.appendToken('−')} />

              <M3Key label="1" onClick={() => dracoBackend.appendToken('1')} />
              <M3Key label="2" onClick={() => dracoBackend.appendToken('2')} />
              <M3Key label="3" onClick={() => dracoBackend.appendToken('3')} />
              <M3Key label="+" tone="secondary" onClick={() => dracoBackend.appendToken('+')} />

              <M3Key label="0" onClick={() => dracoBackend.appendToken('0')} />
              <M3Key label="." onClick={() => dracoBackend.appendToken('.')} />
              <M3Key
                label={<Delete className="w-5 h-5 mx-auto" />}
                ariaLabel="Delete digit"
                onClick={() => dracoBackend.backspace()}
              />
              <M3Key
                label="="
                tone="primary"
                onClick={() => dracoBackend.evaluate('android', sciOpen ? 'scientific' : 'standard')}
              />
            </div>
          </>
        )}

        {tab === 'convert' && (
          <div className="flex-1 flex flex-col gap-3 overflow-y-auto draco-scroll">
            <div className="flex gap-1.5 overflow-x-auto pb-1">
              {UNIT_CATEGORIES.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => selectCategory(c.id)}
                  className={`px-3.5 py-2 rounded-full text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                    catId === c.id
                      ? 'bg-[var(--draco-brand)] text-white'
                      : 'bg-slate-100 dark:bg-white/5 text-slate-700 dark:text-slate-300'
                  }`}
                >
                  {c.label}
                </button>
              ))}
            </div>

            <div className="p-4 rounded-2xl bg-slate-50/90 dark:bg-black/25 border border-slate-200/80 dark:border-slate-700/60 space-y-2.5">
              <select
                value={fromUnit}
                onChange={(e) => setFromUnit(e.target.value)}
                className="text-sm font-medium bg-transparent text-[var(--draco-brand)] focus:outline-none"
              >
                {category.units.map((u) => (
                  <option key={u.id} value={u.id} className="text-slate-900">
                    {u.label} ({u.symbol})
                  </option>
                ))}
              </select>
              <input
                type="number"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="w-full text-4xl font-mono tabular-nums font-semibold bg-transparent text-slate-900 dark:text-white focus:outline-none"
              />
            </div>

            <button
              type="button"
              onClick={() => {
                const old = fromUnit;
                setFromUnit(toUnit);
                setToUnit(old);
              }}
              aria-label={t.calc.swapUnits}
              className="mx-auto w-11 h-11 rounded-full bg-[var(--draco-brand-soft)] text-[var(--draco-brand)] flex items-center justify-center active:scale-95 transition-transform"
            >
              <ArrowUpDown className="w-4 h-4" />
            </button>

            <div className="p-4 rounded-2xl bg-slate-50/90 dark:bg-black/25 border border-slate-200/80 dark:border-slate-700/60 space-y-2.5">
              <select
                value={toUnit}
                onChange={(e) => setToUnit(e.target.value)}
                className="text-sm font-medium bg-transparent text-[var(--draco-brand)] focus:outline-none"
              >
                {category.units.map((u) => (
                  <option key={u.id} value={u.id} className="text-slate-900">
                    {u.label} ({u.symbol})
                  </option>
                ))}
              </select>
              <div className="text-4xl font-mono tabular-nums font-semibold text-[var(--draco-brand)] break-all">
                {converted}
              </div>
            </div>
          </div>
        )}

        {tab === 'history' && (
          <div className="flex-1 flex flex-col gap-2 overflow-hidden">
            <div className="px-1 flex items-center justify-between">
              <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                {snap.history.length} {t.calc.savedEntries}
              </span>
              {snap.history.length > 0 && (
                <button
                  type="button"
                  onClick={() => dracoBackend.clearHistory()}
                  className="px-3 py-1.5 rounded-full text-xs font-medium inline-flex items-center gap-1 text-red-600 dark:text-red-400"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  {t.calc.clearHistory}
                </button>
              )}
            </div>
            <div className="flex-1 overflow-y-auto draco-scroll space-y-2">
              {snap.history.length === 0 ? (
                <div className="h-56 flex flex-col items-center justify-center text-center text-slate-500 dark:text-slate-400 px-6">
                  <History className="w-6 h-6 mb-2 opacity-60" />
                  <p className="text-sm">{t.calc.noHistory}</p>
                </div>
              ) : (
                snap.history.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      dracoBackend.recallHistory(item);
                      setTab('calc');
                    }}
                    className="w-full p-3.5 rounded-2xl bg-slate-50/90 dark:bg-white/5 border border-slate-200/70 dark:border-slate-700/50 text-right"
                  >
                    <div className="text-xs font-mono text-slate-500 dark:text-slate-400 truncate">
                      {item.expression}
                    </div>
                    <div className="text-2xl font-mono tabular-nums font-semibold text-slate-900 dark:text-white mt-0.5">
                      = {item.result}
                    </div>
                    <div className="text-[11px] text-slate-400 dark:text-slate-500 mt-0.5 capitalize">
                      {item.origin} · {item.angleUnit}
                    </div>
                  </button>
                ))
              )}
            </div>
          </div>
        )}

        {/* Floating Bottom Navigation Bar */}
        <nav className="p-1.5 rounded-2xl bg-slate-100/90 dark:bg-white/5 border border-slate-200/70 dark:border-slate-700/50 grid grid-cols-3 gap-1 shrink-0">
          {[
            { id: 'calc' as const, label: t.calc.calculate, icon: Calculator },
            { id: 'convert' as const, label: t.calc.convert, icon: Ruler },
            { id: 'history' as const, label: t.calc.history, icon: History },
          ].map((navItem) => {
            const Icon = navItem.icon;
            const active = tab === navItem.id;
            return (
              <button
                key={navItem.id}
                type="button"
                onClick={() => setTab(navItem.id)}
                className={`py-2 rounded-xl flex flex-col items-center justify-center gap-0.5 min-h-[48px] transition-colors ${
                  active
                    ? 'bg-[var(--draco-brand-soft)] text-[var(--draco-brand)] font-semibold'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span className="text-[11px]">{navItem.label}</span>
              </button>
            );
          })}
        </nav>
      </FloatingSection>
    </div>
  );
}

function M3Key({
  label,
  onClick,
  tone = 'neutral',
  ariaLabel,
}: {
  label: React.ReactNode;
  onClick: () => void;
  tone?: 'neutral' | 'secondary' | 'tertiary' | 'primary';
  ariaLabel?: string;
}) {
  let cls = 'bg-white dark:bg-white/8 text-slate-900 dark:text-white border border-slate-200/80 dark:border-slate-700/50';
  if (tone === 'secondary') {
    cls = 'bg-[var(--draco-brand-soft)] text-[var(--draco-brand)] font-semibold';
  } else if (tone === 'tertiary') {
    cls = 'bg-slate-200/80 dark:bg-slate-700/60 text-slate-800 dark:text-slate-100';
  } else if (tone === 'primary') {
    cls = 'bg-[var(--draco-brand)] hover:bg-[var(--draco-brand-hover)] text-white font-semibold';
  }

  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={ariaLabel}
      className={`h-full min-h-0 rounded-full text-lg sm:text-xl font-medium transition-transform duration-100 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--draco-brand)] ${cls}`}
    >
      {label}
    </button>
  );
}
