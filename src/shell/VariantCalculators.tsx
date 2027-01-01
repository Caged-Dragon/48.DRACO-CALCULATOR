import React, { useMemo, useState } from 'react';
import { ArrowLeftRight, ArrowUpDown } from 'lucide-react';
import { convertUnit, formatConverterNumber, formatNumber } from '../backend/evaluator';
import { UNIT_CATEGORIES, UnitCategoryId } from '../backend/types';
import { FloatingSection } from './FloatingSection';

export type VariantCalcId =
  | 'temperature'
  | 'pressure'
  | 'area'
  | 'bmi'
  | 'currency'
  | 'measurements'
  | 'data'
  | 'age'
  | 'discount'
  | 'loan'
  | 'percentage';

interface VariantCalculatorProps {
  variant: VariantCalcId;
  focusedId: string | null;
  onToggleFocus: (id: string) => void;
  expandLabel: string;
  restoreLabel: string;
  isTamil: boolean;
}

const CURRENCY_RATES: Record<string, { label: string; symbol: string; perUsd: number }> = {
  USD: { label: 'US Dollar', symbol: '$', perUsd: 1 },
  INR: { label: 'Indian Rupee', symbol: '₹', perUsd: 84.5 },
  EUR: { label: 'Euro', symbol: '€', perUsd: 0.92 },
  GBP: { label: 'British Pound', symbol: '£', perUsd: 0.79 },
  JPY: { label: 'Japanese Yen', symbol: '¥', perUsd: 154 },
  AED: { label: 'UAE Dirham', symbol: 'د.إ', perUsd: 3.67 },
  SGD: { label: 'Singapore Dollar', symbol: 'S$', perUsd: 1.34 },
  AUD: { label: 'Australian Dollar', symbol: 'A$', perUsd: 1.53 },
  CAD: { label: 'Canadian Dollar', symbol: 'C$', perUsd: 1.4 },
  CHF: { label: 'Swiss Franc', symbol: 'Fr', perUsd: 0.88 },
};

export function VariantCalculator({
  variant,
  focusedId,
  onToggleFocus,
  expandLabel,
  restoreLabel,
  isTamil,
}: VariantCalculatorProps) {
  const ctx = { focusedId, onToggleFocus, expandLabel, restoreLabel, isTamil };
  return (
    <div className="w-full h-full min-h-0 flex flex-col gap-2.5 overflow-hidden">
      {variant === 'temperature' && <MeasurementTool key="temperature" defaultCat="temperature" locked {...ctx} />}
      {variant === 'pressure' && <MeasurementTool key="pressure" defaultCat="pressure" locked {...ctx} />}
      {variant === 'area' && <MeasurementTool key="area" defaultCat="area" locked {...ctx} />}
      {variant === 'bmi' && <BmiTool {...ctx} />}
      {variant === 'currency' && <CurrencyTool {...ctx} />}
      {variant === 'measurements' && <MeasurementTool key="measurements" defaultCat="length" {...ctx} />}
      {variant === 'data' && <MeasurementTool key="data" defaultCat="data" locked {...ctx} />}
      {variant === 'age' && <AgeTool {...ctx} />}
      {variant === 'discount' && <DiscountTool {...ctx} />}
      {variant === 'loan' && <LoanTool {...ctx} />}
      {variant === 'percentage' && <PercentageTool {...ctx} />}
    </div>
  );
}

interface ToolCtx {
  focusedId: string | null;
  onToggleFocus: (id: string) => void;
  expandLabel: string;
  restoreLabel: string;
  isTamil: boolean;
}

function BmiTool({ focusedId, onToggleFocus, expandLabel, restoreLabel, isTamil }: ToolCtx) {
  const [unit, setUnit] = useState<'metric' | 'imperial'>('metric');
  const [height, setHeight] = useState('172');
  const [weight, setWeight] = useState('68');

  const result = useMemo(() => {
    const h = Number(height);
    const w = Number(weight);
    if (!Number.isFinite(h) || !Number.isFinite(w) || h <= 0 || w <= 0) return null;
    const bmi = unit === 'metric' ? w / (h / 100) ** 2 : (w / h ** 2) * 703;
    let label = isTamil ? 'சாதாரண எடை' : 'Normal weight';
    let color = 'text-emerald-600 dark:text-emerald-400';
    if (bmi < 18.5) {
      label = isTamil ? 'குறைந்த எடை' : 'Underweight';
      color = 'text-sky-600 dark:text-sky-400';
    } else if (bmi >= 30) {
      label = isTamil ? 'அதிக பருமன்' : 'Obese';
      color = 'text-red-600 dark:text-red-400';
    } else if (bmi >= 25) {
      label = isTamil ? 'அதிக எடை' : 'Overweight';
      color = 'text-amber-600 dark:text-amber-400';
    }
    const minW = unit === 'metric' ? 18.5 * (h / 100) ** 2 : (18.5 * h ** 2) / 703;
    const maxW = unit === 'metric' ? 24.9 * (h / 100) ** 2 : (24.9 * h ** 2) / 703;
    const pct = Math.max(0, Math.min(100, ((bmi - 12) / 28) * 100));
    return { bmi, label, color, pct, range: `${minW.toFixed(1)}–${maxW.toFixed(1)} ${unit === 'metric' ? 'kg' : 'lb'}` };
  }, [unit, height, weight, isTamil]);

  return (
    <div className="h-full min-h-0 grid grid-cols-1 lg:grid-cols-2 gap-2.5 overflow-hidden">
      <FloatingSection
        id="bmi-input"
        title={isTamil ? 'BMI உள்ளீடுகள்' : 'BMI Measurements'}
        isFocused={focusedId === 'bmi-input'}
        onToggleFocus={onToggleFocus}
        expandLabel={expandLabel}
        restoreLabel={restoreLabel}
        className="h-full min-h-0"
        bodyClassName="p-5 flex flex-col justify-center gap-4"
      >
        <div className="inline-flex self-start p-1 rounded-xl bg-slate-100 dark:bg-white/5 gap-1">
          {(['metric', 'imperial'] as const).map((u) => (
            <button
              key={u}
              type="button"
              onClick={() => {
                setUnit(u);
                if (u === 'metric') {
                  setHeight('172');
                  setWeight('68');
                } else {
                  setHeight('68');
                  setWeight('150');
                }
              }}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-medium ${
                unit === u ? 'bg-[var(--draco-brand)] text-white' : 'text-slate-600 dark:text-slate-300'
              }`}
            >
              {u === 'metric' ? 'Metric (cm / kg)' : 'Imperial (in / lb)'}
            </button>
          ))}
        </div>
        <Field label={unit === 'metric' ? 'Height (cm)' : 'Height (in)'}>
          <input type="number" value={height} onChange={(e) => setHeight(e.target.value)} className={inputCls} />
        </Field>
        <Field label={unit === 'metric' ? 'Weight (kg)' : 'Weight (lb)'}>
          <input type="number" value={weight} onChange={(e) => setWeight(e.target.value)} className={inputCls} />
        </Field>
      </FloatingSection>

      <div className="min-h-0 flex flex-col gap-2.5">
        <FloatingSection
          id="bmi-result"
          title={isTamil ? 'முடிவு' : 'Body Mass Index'}
          isFocused={focusedId === 'bmi-result'}
          onToggleFocus={onToggleFocus}
          expandLabel={expandLabel}
          restoreLabel={restoreLabel}
          className="flex-1 min-h-0"
          bodyClassName="p-5 flex flex-col justify-center gap-4"
        >
          <div className="flex items-baseline justify-between gap-4">
            <div className="text-6xl font-mono tabular-nums font-semibold text-slate-900 dark:text-white">
              {result ? result.bmi.toFixed(1) : '—'}
            </div>
            {result && (
              <div className="text-right">
                <div className={`text-lg font-semibold ${result.color}`}>{result.label}</div>
                <div className="text-xs text-slate-500 dark:text-slate-400 tabular-nums mt-0.5">
                  Target: {result.range}
                </div>
              </div>
            )}
          </div>
          <div className="relative h-3 rounded-full overflow-hidden bg-gradient-to-r from-sky-400 via-emerald-400 via-50% via-amber-400 to-red-500">
            {result && (
              <div
                className="absolute top-0 bottom-0 w-1.5 -ml-[3px] bg-slate-900 dark:bg-white rounded-full shadow"
                style={{ left: `${result.pct}%` }}
              />
            )}
          </div>
        </FloatingSection>

        <FloatingSection
          id="bmi-ref"
          title={isTamil ? 'WHO வகைகள்' : 'Reference Ranges'}
          isFocused={focusedId === 'bmi-ref'}
          onToggleFocus={onToggleFocus}
          expandLabel={expandLabel}
          restoreLabel={restoreLabel}
          bodyClassName="p-3 grid grid-cols-2 sm:grid-cols-4 gap-2"
        >
          <MiniStat label="Under" value="< 18.5" />
          <MiniStat label="Normal" value="18.5–24.9" />
          <MiniStat label="Over" value="25–29.9" />
          <MiniStat label="Obese" value="≥ 30" />
        </FloatingSection>
      </div>
    </div>
  );
}

function CurrencyTool({ focusedId, onToggleFocus, expandLabel, restoreLabel, isTamil }: ToolCtx) {
  const [from, setFrom] = useState('USD');
  const [to, setTo] = useState('INR');
  const [amount, setAmount] = useState('100');

  const baseUsd = (Number(amount) || 0) / CURRENCY_RATES[from].perUsd;
  const out = formatNumber(baseUsd * CURRENCY_RATES[to].perUsd, 2);

  const crossCodes = ['USD', 'INR', 'EUR', 'GBP', 'JPY', 'AED'].filter((c) => c !== from).slice(0, 6);

  return (
    <div className="h-full min-h-0 flex flex-col gap-2.5 overflow-hidden">
      <FloatingSection
        id="cur-main"
        title={isTamil ? 'நாணய மாற்றி' : 'Currency Converter'}
        subtitle={isTamil ? 'குறிப்பு விகிதங்கள்' : 'Offline reference rates'}
        isFocused={focusedId === 'cur-main'}
        onToggleFocus={onToggleFocus}
        expandLabel={expandLabel}
        restoreLabel={restoreLabel}
        bodyClassName="p-2.5 sm:p-4 flex flex-col justify-center gap-2"
      >
        <div className="grid grid-cols-[minmax(0,1fr)_auto] sm:grid-cols-[1fr_auto_1fr] gap-2 sm:gap-2.5 items-center sm:items-end min-w-0">
          <div className="flex flex-col gap-2 min-w-0 sm:contents">
            <div className="flex items-center gap-1.5 sm:block sm:space-y-1 min-w-0">
              <span className="w-7 sm:w-auto text-[10px] sm:text-xs font-medium text-slate-500 dark:text-slate-400 shrink-0">
                {isTamil ? 'இருந்து' : 'From'}
              </span>
              <div className="flex flex-1 gap-1.5 min-w-0">
                <input type="number" value={amount} onChange={(e) => setAmount(e.target.value)} className={compactInputCls} />
                <select value={from} onChange={(e) => setFrom(e.target.value)} className={compactSelectCls}>
                  {Object.keys(CURRENCY_RATES).map((code) => (
                    <option key={code} value={code}>{code}</option>
                  ))}
                </select>
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                setFrom(to);
                setTo(from);
              }}
              aria-label="Swap currency"
              className="hidden sm:flex h-10 w-10 mx-auto rounded-xl bg-[var(--draco-brand-soft)] text-[var(--draco-brand)] items-center justify-center hover:opacity-90 transition-opacity"
            >
              <ArrowLeftRight className="w-4 h-4" />
            </button>
            <div className="flex items-center gap-1.5 sm:block sm:space-y-1 min-w-0">
              <span className="w-7 sm:w-auto text-[10px] sm:text-xs font-medium text-slate-500 dark:text-slate-400 shrink-0">
                {isTamil ? 'வரை' : 'To'}
              </span>
              <div className="flex flex-1 gap-1.5 min-w-0">
                <div className="flex-1 h-10 px-2.5 sm:px-3 rounded-xl bg-slate-100/90 dark:bg-black/25 border border-slate-200 dark:border-slate-700 font-mono tabular-nums text-base sm:text-lg font-semibold text-[var(--draco-brand)] flex items-center truncate min-w-0">
                  {CURRENCY_RATES[to].symbol} {out}
                </div>
                <select value={to} onChange={(e) => setTo(e.target.value)} className={compactSelectCls}>
                  {Object.keys(CURRENCY_RATES).map((code) => (
                    <option key={code} value={code}>{code}</option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              setFrom(to);
              setTo(from);
            }}
            aria-label="Swap currency"
            className="sm:hidden h-[88px] w-9 rounded-xl bg-[var(--draco-brand-soft)] text-[var(--draco-brand)] flex items-center justify-center hover:opacity-90 transition-opacity shrink-0"
          >
            <ArrowUpDown className="w-4 h-4" />
          </button>
        </div>
      </FloatingSection>

      <FloatingSection
        id="cur-cross"
        title={isTamil ? 'பிற நாணயங்கள்' : 'Quick Cross Rates'}
        isFocused={focusedId === 'cur-cross'}
        onToggleFocus={onToggleFocus}
        expandLabel={expandLabel}
        restoreLabel={restoreLabel}
        className="flex-1 min-h-0"
        bodyClassName="p-2.5 sm:p-4 overflow-y-auto grid grid-cols-2 sm:grid-cols-3 gap-2 content-start"
      >
        {crossCodes.map((code) => (
          <button
            key={code}
            type="button"
            onClick={() => setTo(code)}
            className={`p-2.5 sm:p-3 rounded-xl border text-left transition-colors min-w-0 ${
              to === code
                ? 'border-[var(--draco-brand)] bg-[var(--draco-brand-soft)]'
                : 'border-slate-200/80 dark:border-slate-700/60 bg-slate-50/70 dark:bg-white/5 hover:bg-slate-100 dark:hover:bg-white/10'
            }`}
          >
            <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400 truncate">
              {code} · {CURRENCY_RATES[code].label}
            </div>
            <div className="text-base sm:text-lg font-mono tabular-nums font-semibold text-slate-900 dark:text-white mt-0.5 truncate">
              {CURRENCY_RATES[code].symbol} {formatNumber(baseUsd * CURRENCY_RATES[code].perUsd, 2)}
            </div>
          </button>
        ))}
      </FloatingSection>
    </div>
  );
}

const MEASUREMENT_DEFAULTS: Partial<
  Record<
    UnitCategoryId,
    {
      amount: string;
      from: string;
      to: string;
      titleEn: string;
      titleTa: string;
      presets?: Array<{ label: string; amount: string; unit: string }>;
    }
  >
> = {
  temperature: {
    amount: '25',
    from: 'c',
    to: 'f',
    titleEn: 'Temperature Converter',
    titleTa: 'வெப்பநிலை மாற்றி',
    presets: [
      { label: '-40 °C', amount: '-40', unit: 'c' },
      { label: '0 °C Freezing', amount: '0', unit: 'c' },
      { label: '20 °C Room', amount: '20', unit: 'c' },
      { label: '37 °C Body', amount: '37', unit: 'c' },
      { label: '100 °C Boiling', amount: '100', unit: 'c' },
    ],
  },
  pressure: {
    amount: '1',
    from: 'atm',
    to: 'kpa',
    titleEn: 'Pressure Converter',
    titleTa: 'அழுத்த மாற்றி',
    presets: [
      { label: '1 atm', amount: '1', unit: 'atm' },
      { label: '1 bar', amount: '1', unit: 'bar' },
      { label: '100 kPa', amount: '100', unit: 'kpa' },
      { label: '14.7 psi', amount: '14.7', unit: 'psi' },
      { label: '760 Torr', amount: '760', unit: 'torr' },
    ],
  },
  area: {
    amount: '100',
    from: 'm2',
    to: 'ft2',
    titleEn: 'Area Converter',
    titleTa: 'பரப்பளவு மாற்றி',
    presets: [
      { label: '1 m²', amount: '1', unit: 'm2' },
      { label: '100 m²', amount: '100', unit: 'm2' },
      { label: '1 ha', amount: '1', unit: 'ha' },
      { label: '1 ac', amount: '1', unit: 'ac' },
      { label: '1 km²', amount: '1', unit: 'km2' },
    ],
  },
  data: {
    amount: '1',
    from: 'gb',
    to: 'mb',
    titleEn: 'Data Storage',
    titleTa: 'தரவு மாற்றி',
  },
  length: {
    amount: '10',
    from: 'm',
    to: 'ft',
    titleEn: 'Length',
    titleTa: 'நீளம்',
  },
};

function MeasurementTool({
  defaultCat,
  locked,
  focusedId,
  onToggleFocus,
  expandLabel,
  restoreLabel,
  isTamil,
}: ToolCtx & { defaultCat: UnitCategoryId; locked?: boolean }) {
  const initialDefaults = MEASUREMENT_DEFAULTS[defaultCat];
  const initialCategory = UNIT_CATEGORIES.find((c) => c.id === defaultCat) ?? UNIT_CATEGORIES[0];

  const [catId, setCatId] = useState<UnitCategoryId>(defaultCat);
  const category = UNIT_CATEGORIES.find((c) => c.id === catId) ?? UNIT_CATEGORIES[0];
  const [fromUnit, setFromUnit] = useState(initialDefaults?.from ?? initialCategory.units[0].id);
  const [toUnit, setToUnit] = useState(initialDefaults?.to ?? initialCategory.units[1].id);
  const [amount, setAmount] = useState(initialDefaults?.amount ?? '10');

  const trimmed = amount.trim();
  const parsed = trimmed === '' || trimmed === '-' ? null : Number(trimmed);
  const validNum = parsed !== null && Number.isFinite(parsed) ? parsed : null;
  const out = validNum === null ? '—' : formatConverterNumber(convertUnit(validNum, catId, fromUnit, toUnit), 6);

  const meta = MEASUREMENT_DEFAULTS[catId];
  const convId = locked ? `${defaultCat}-conv` : 'meas-conv';
  const allId = locked ? `${defaultCat}-all` : 'meas-all';
  const sectionTitle = locked && meta ? (isTamil ? meta.titleTa : meta.titleEn) : category.label;

  return (
    <div className="h-full min-h-0 flex flex-col gap-2 overflow-hidden">
      {!locked && (
        <div className="draco-floating-surface rounded-2xl p-1.5 grid grid-cols-4 sm:flex sm:flex-wrap gap-1 shrink-0">
          {UNIT_CATEGORIES.filter((c) => c.id !== 'data').map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => {
                const nextMeta = MEASUREMENT_DEFAULTS[c.id];
                setCatId(c.id);
                setFromUnit(nextMeta?.from ?? c.units[0].id);
                setToUnit(nextMeta?.to ?? c.units[1].id);
                if (nextMeta?.amount) setAmount(nextMeta.amount);
              }}
              className={`px-2 sm:px-3 py-1 rounded-xl text-[11px] sm:text-xs font-medium truncate transition-colors ${
                catId === c.id
                  ? 'bg-[var(--draco-brand)] text-white font-semibold'
                  : 'bg-slate-100/90 dark:bg-white/5 text-slate-700 dark:text-slate-300 hover:bg-slate-200/80 dark:hover:bg-white/10'
              }`}
            >
              {c.label}
            </button>
          ))}
        </div>
      )}

      <FloatingSection
        id={convId}
        title={sectionTitle}
        isFocused={focusedId === convId}
        onToggleFocus={onToggleFocus}
        expandLabel={expandLabel}
        restoreLabel={restoreLabel}
        bodyClassName="p-2.5 sm:p-4 flex flex-col justify-center gap-2"
      >
        <div className="grid grid-cols-[minmax(0,1fr)_auto] sm:grid-cols-[1fr_auto_1fr] gap-2 sm:gap-2.5 items-center sm:items-end min-w-0">
          <div className="flex flex-col gap-2 min-w-0 sm:contents">
            <div className="flex items-center gap-1.5 sm:block sm:space-y-1 min-w-0">
              <span className="w-7 sm:w-auto text-[10px] sm:text-xs font-medium text-slate-500 dark:text-slate-400 shrink-0">
                {isTamil ? 'இருந்து' : 'From'}
              </span>
              <div className="flex flex-1 gap-1.5 min-w-0">
                <input
                  type="number"
                  step="any"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  className={compactInputCls}
                />
                <select value={fromUnit} onChange={(e) => setFromUnit(e.target.value)} className={compactSelectCls}>
                  {category.units.map((u) => (
                    <option key={u.id} value={u.id}>{u.symbol}</option>
                  ))}
                </select>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                setFromUnit(toUnit);
                setToUnit(fromUnit);
              }}
              aria-label="Swap units"
              className="hidden sm:flex h-10 w-10 mx-auto rounded-xl bg-[var(--draco-brand-soft)] text-[var(--draco-brand)] items-center justify-center hover:opacity-90 transition-opacity"
            >
              <ArrowLeftRight className="w-4 h-4" />
            </button>

            <div className="flex items-center gap-1.5 sm:block sm:space-y-1 min-w-0">
              <span className="w-7 sm:w-auto text-[10px] sm:text-xs font-medium text-slate-500 dark:text-slate-400 shrink-0">
                {isTamil ? 'வரை' : 'To'}
              </span>
              <div className="flex flex-1 gap-1.5 min-w-0">
                <div className="flex-1 h-10 px-2.5 sm:px-3 rounded-xl bg-slate-100/90 dark:bg-black/25 border border-slate-200 dark:border-slate-700 font-mono tabular-nums text-base sm:text-lg font-semibold text-[var(--draco-brand)] flex items-center truncate min-w-0">
                  {out}
                </div>
                <select value={toUnit} onChange={(e) => setToUnit(e.target.value)} className={compactSelectCls}>
                  {category.units.map((u) => (
                    <option key={u.id} value={u.id}>{u.symbol}</option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              setFromUnit(toUnit);
              setToUnit(fromUnit);
            }}
            aria-label="Swap units"
            className="sm:hidden h-[88px] w-9 rounded-xl bg-[var(--draco-brand-soft)] text-[var(--draco-brand)] flex items-center justify-center hover:opacity-90 transition-opacity shrink-0"
          >
            <ArrowUpDown className="w-4 h-4" />
          </button>
        </div>

        {meta?.presets && (
          <div className="flex flex-wrap items-center gap-1">
            <span className="text-[10px] font-semibold uppercase tracking-wide text-slate-400 mr-1">
              {isTamil ? 'விரைவு' : 'Quick'}
            </span>
            {meta.presets.map((p) => {
              const active = amount === p.amount && fromUnit === p.unit;
              return (
                <button
                  key={p.label}
                  type="button"
                  onClick={() => {
                    setAmount(p.amount);
                    setFromUnit(p.unit);
                  }}
                  className={`px-2 py-0.5 rounded-lg text-[10px] sm:text-[11px] font-mono transition-colors ${
                    active
                      ? 'bg-[var(--draco-brand)] text-white font-semibold'
                      : 'bg-slate-100/90 dark:bg-white/5 text-slate-700 dark:text-slate-300 hover:bg-slate-200/80 dark:hover:bg-white/10'
                  }`}
                >
                  {p.label}
                </button>
              );
            })}
          </div>
        )}
      </FloatingSection>

      <FloatingSection
        id={allId}
        title={isTamil ? 'அனைத்து அலகுகள்' : 'All Equivalent Units'}
        isFocused={focusedId === allId}
        onToggleFocus={onToggleFocus}
        expandLabel={expandLabel}
        restoreLabel={restoreLabel}
        className="flex-1 min-h-0"
        bodyClassName="p-2.5 sm:p-4 overflow-y-auto grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2 sm:gap-2.5 content-start"
      >
        {category.units.map((u) => {
          const isTarget = u.id === toUnit;
          return (
            <button
              key={u.id}
              type="button"
              onClick={() => setToUnit(u.id)}
              className={`p-2.5 sm:p-3 rounded-xl border text-left transition-colors min-w-0 ${
                isTarget
                  ? 'border-[var(--draco-brand)] bg-[var(--draco-brand-soft)]'
                  : 'bg-slate-50/85 dark:bg-white/5 border-slate-200/70 dark:border-slate-700/50 hover:bg-slate-100 dark:hover:bg-white/10'
              }`}
            >
              <div className="flex items-center justify-between gap-2 text-[11px] text-slate-500 dark:text-slate-400">
                <span className="truncate">{u.label}</span>
                <span className="font-mono font-semibold text-slate-600 dark:text-slate-300 shrink-0">{u.symbol}</span>
              </div>
              <div className="text-sm sm:text-base font-mono tabular-nums font-semibold text-slate-900 dark:text-white mt-0.5 truncate">
                {validNum === null ? '—' : formatConverterNumber(convertUnit(validNum, catId, fromUnit, u.id), 4)}
              </div>
            </button>
          );
        })}
      </FloatingSection>
    </div>
  );
}

function AgeTool({ focusedId, onToggleFocus, expandLabel, restoreLabel, isTamil }: ToolCtx) {
  const [birthDate, setBirthDate] = useState('2000-01-15');
  const todayStr = new Date().toISOString().slice(0, 10);

  const info = useMemo(() => {
    const dob = new Date(birthDate);
    const now = new Date();
    if (Number.isNaN(dob.getTime()) || dob > now) return null;
    let years = now.getFullYear() - dob.getFullYear();
    let months = now.getMonth() - dob.getMonth();
    let days = now.getDate() - dob.getDate();
    if (days < 0) {
      months -= 1;
      days += new Date(now.getFullYear(), now.getMonth(), 0).getDate();
    }
    if (months < 0) {
      years -= 1;
      months += 12;
    }
    const totalDays = Math.floor((now.getTime() - dob.getTime()) / 86400000);
    const nextBday = new Date(now.getFullYear(), dob.getMonth(), dob.getDate());
    if (nextBday < now) nextBday.setFullYear(now.getFullYear() + 1);
    const daysUntil = Math.ceil((nextBday.getTime() - now.getTime()) / 86400000);
    return { years, months, days, totalDays, weeks: Math.floor(totalDays / 7), daysUntil };
  }, [birthDate]);

  return (
    <div className="h-full min-h-0 flex flex-col gap-2.5 overflow-hidden">
      <FloatingSection
        id="age-input"
        title={isTamil ? 'வயது கணிப்பான்' : 'Age Calculator'}
        isFocused={focusedId === 'age-input'}
        onToggleFocus={onToggleFocus}
        expandLabel={expandLabel}
        restoreLabel={restoreLabel}
        bodyClassName="p-5"
      >
        <Field label={isTamil ? 'பிறந்த தேதி' : 'Date of Birth'}>
          <input type="date" max={todayStr} value={birthDate} onChange={(e) => setBirthDate(e.target.value)} className={inputCls} />
        </Field>
      </FloatingSection>

      {info && (
        <div className="flex-1 min-h-0 grid grid-cols-1 md:grid-cols-3 gap-2.5">
          <StatCard value={info.years} label={isTamil ? 'ஆண்டுகள்' : 'Years'} accent />
          <StatCard value={info.months} label={isTamil ? 'மாதங்கள்' : 'Months'} />
          <StatCard value={info.days} label={isTamil ? 'நாட்கள்' : 'Days'} />
        </div>
      )}

      {info && (
        <div className="grid grid-cols-3 gap-2.5 shrink-0">
          <div className="draco-floating-surface rounded-2xl p-3.5 text-center">
            <div className="text-lg font-mono tabular-nums font-semibold text-slate-900 dark:text-white">{info.totalDays.toLocaleString()}</div>
            <div className="text-[11px] text-slate-500 dark:text-slate-400">Total Days</div>
          </div>
          <div className="draco-floating-surface rounded-2xl p-3.5 text-center">
            <div className="text-lg font-mono tabular-nums font-semibold text-slate-900 dark:text-white">{info.weeks.toLocaleString()}</div>
            <div className="text-[11px] text-slate-500 dark:text-slate-400">Total Weeks</div>
          </div>
          <div className="draco-floating-surface rounded-2xl p-3.5 text-center">
            <div className="text-lg font-mono tabular-nums font-semibold text-[var(--draco-brand)]">{info.daysUntil}</div>
            <div className="text-[11px] text-slate-500 dark:text-slate-400">Days to Birthday</div>
          </div>
        </div>
      )}
    </div>
  );
}

function DiscountTool({ focusedId, onToggleFocus, expandLabel, restoreLabel, isTamil }: ToolCtx) {
  const [price, setPrice] = useState('2500');
  const [discount, setDiscount] = useState('20');
  const [tax, setTax] = useState('18');

  const p = Number(price) || 0;
  const d = Number(discount) || 0;
  const tx = Number(tax) || 0;
  const saved = (p * d) / 100;
  const afterDisc = p - saved;
  const taxAmt = (afterDisc * tx) / 100;
  const finalTotal = afterDisc + taxAmt;

  return (
    <div className="h-full min-h-0 flex flex-col gap-2.5 overflow-hidden">
      <FloatingSection
        id="disc-input"
        title={isTamil ? 'தள்ளுபடி கணிப்பான்' : 'Discount Calculator'}
        isFocused={focusedId === 'disc-input'}
        onToggleFocus={onToggleFocus}
        expandLabel={expandLabel}
        restoreLabel={restoreLabel}
        bodyClassName="p-5 grid grid-cols-1 sm:grid-cols-3 gap-3"
      >
        <Field label={isTamil ? 'அசல் விலை' : 'Original Price'}>
          <input type="number" value={price} onChange={(e) => setPrice(e.target.value)} className={inputCls} />
        </Field>
        <Field label={isTamil ? 'தள்ளுபடி %' : 'Discount %'}>
          <input type="number" value={discount} onChange={(e) => setDiscount(e.target.value)} className={inputCls} />
        </Field>
        <Field label={isTamil ? 'வரி %' : 'Tax %'}>
          <input type="number" value={tax} onChange={(e) => setTax(e.target.value)} className={inputCls} />
        </Field>
      </FloatingSection>

      <div className="flex-1 min-h-0 grid grid-cols-1 sm:grid-cols-3 gap-2.5">
        <StatCard value={formatNumber(finalTotal, 2)} label={isTamil ? 'இறுதித் தொகை' : 'Final Price'} accent />
        <StatCard value={formatNumber(saved, 2)} label={isTamil ? 'சேமிப்பு' : 'You Save'} />
        <StatCard value={formatNumber(taxAmt, 2)} label={isTamil ? 'வரித் தொகை' : 'Tax Amount'} />
      </div>
    </div>
  );
}

function LoanTool({ focusedId, onToggleFocus, expandLabel, restoreLabel, isTamil }: ToolCtx) {
  const [principal, setPrincipal] = useState('500000');
  const [rate, setRate] = useState('9.5');
  const [months, setMonths] = useState('60');

  const p = Number(principal) || 0;
  const r = (Number(rate) || 0) / 1200;
  const n = Math.max(1, Math.round(Number(months) || 1));
  const emi = r > 0 ? (p * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1) : p / n;
  const totalPay = emi * n;
  const totalInt = totalPay - p;
  const principalPct = totalPay > 0 ? (p / totalPay) * 100 : 100;

  return (
    <div className="h-full min-h-0 flex flex-col gap-2.5 overflow-hidden">
      <FloatingSection
        id="loan-input"
        title={isTamil ? 'கடன் / EMI கணிப்பான்' : 'Loan / EMI Calculator'}
        isFocused={focusedId === 'loan-input'}
        onToggleFocus={onToggleFocus}
        expandLabel={expandLabel}
        restoreLabel={restoreLabel}
        bodyClassName="p-5 grid grid-cols-1 sm:grid-cols-3 gap-3"
      >
        <Field label={isTamil ? 'கடன் தொகை' : 'Loan Amount'}>
          <input type="number" value={principal} onChange={(e) => setPrincipal(e.target.value)} className={inputCls} />
        </Field>
        <Field label={isTamil ? 'வட்டி விகிதம் %' : 'Annual Rate %'}>
          <input type="number" step="0.1" value={rate} onChange={(e) => setRate(e.target.value)} className={inputCls} />
        </Field>
        <Field label={isTamil ? 'மாதங்கள்' : 'Tenure (Months)'}>
          <input type="number" value={months} onChange={(e) => setMonths(e.target.value)} className={inputCls} />
        </Field>
      </FloatingSection>

      <div className="flex-1 min-h-0 grid grid-cols-1 sm:grid-cols-3 gap-2.5">
        <StatCard value={formatNumber(emi, 2)} label={isTamil ? 'மாத EMI' : 'Monthly EMI'} accent />
        <StatCard value={formatNumber(totalInt, 2)} label={isTamil ? 'மொத்த வட்டி' : 'Total Interest'} />
        <StatCard value={formatNumber(totalPay, 2)} label={isTamil ? 'மொத்த கட்டணம்' : 'Total Payable'} />
      </div>

      <div className="draco-floating-surface rounded-2xl p-4 shrink-0 space-y-2">
        <div className="flex justify-between text-xs text-slate-600 dark:text-slate-300 tabular-nums">
          <span>Principal ({principalPct.toFixed(1)}%)</span>
          <span>Interest ({(100 - principalPct).toFixed(1)}%)</span>
        </div>
        <div className="h-3 rounded-full overflow-hidden bg-slate-200 dark:bg-slate-700 flex">
          <div className="bg-[var(--draco-brand)] h-full" style={{ width: `${principalPct}%` }} />
        </div>
      </div>
    </div>
  );
}

function PercentageTool({ focusedId, onToggleFocus, expandLabel, restoreLabel, isTamil }: ToolCtx) {
  const [a, setA] = useState('15');
  const [b, setB] = useState('2400');

  const na = Number(a) || 0;
  const nb = Number(b) || 0;
  const pctOf = (na / 100) * nb;
  const whatPct = nb !== 0 ? (na / nb) * 100 : 0;
  const pctChange = na !== 0 ? ((nb - na) / Math.abs(na)) * 100 : 0;

  return (
    <div className="h-full min-h-0 flex flex-col gap-2.5 overflow-hidden">
      <FloatingSection
        id="pct-input"
        title={isTamil ? 'சதவீதம் கணிப்பான்' : 'Percentage Calculator'}
        isFocused={focusedId === 'pct-input'}
        onToggleFocus={onToggleFocus}
        expandLabel={expandLabel}
        restoreLabel={restoreLabel}
        bodyClassName="p-5 grid grid-cols-2 gap-3"
      >
        <Field label="Value A">
          <input type="number" value={a} onChange={(e) => setA(e.target.value)} className={inputCls} />
        </Field>
        <Field label="Value B">
          <input type="number" value={b} onChange={(e) => setB(e.target.value)} className={inputCls} />
        </Field>
      </FloatingSection>

      <div className="flex-1 min-h-0 grid grid-cols-1 sm:grid-cols-3 gap-2.5">
        <StatCard value={formatNumber(pctOf, 2)} label={`${na}% of ${nb}`} accent />
        <StatCard value={`${formatNumber(whatPct, 2)}%`} label={isTamil ? 'A என்பது B-இல் %' : 'A is % of B'} />
        <StatCard value={`${pctChange >= 0 ? '+' : ''}${formatNumber(pctChange, 2)}%`} label={isTamil ? 'மாற்றம்' : 'A → B Change'} />
      </div>
    </div>
  );
}

const inputCls =
  'w-full h-12 px-3.5 rounded-xl bg-slate-50/90 dark:bg-black/25 border border-slate-200 dark:border-slate-700 font-mono tabular-nums text-base text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[var(--draco-brand)]';

const compactInputCls =
  'w-full flex-1 min-w-0 h-10 px-2.5 sm:px-3 rounded-xl bg-slate-50/90 dark:bg-black/25 border border-slate-200 dark:border-slate-700 font-mono tabular-nums text-sm sm:text-base text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[var(--draco-brand)]';

const compactSelectCls =
  'h-10 max-w-[78px] px-1.5 sm:px-2 rounded-xl bg-slate-50/90 dark:bg-black/25 border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-900 dark:text-white shrink-0';

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block space-y-1.5 min-w-0">
      <span className="text-xs font-medium text-slate-500 dark:text-slate-400">{label}</span>
      {children}
    </label>
  );
}

function MiniStat({ label, value }: { label: string; value: string }) {
  return (
    <div className="p-2.5 rounded-xl bg-slate-100/90 dark:bg-white/5 text-center">
      <div className="text-xs font-mono tabular-nums font-semibold text-slate-900 dark:text-white">{value}</div>
      <div className="text-[10px] text-slate-500 dark:text-slate-400 mt-0.5">{label}</div>
    </div>
  );
}

function StatCard({ value, label, accent }: { value: string | number; label: string; accent?: boolean }) {
  return (
    <div className="draco-floating-surface rounded-2xl p-5 flex flex-col items-center justify-center text-center min-h-0">
      <div
        className={`text-3xl sm:text-4xl font-mono tabular-nums font-semibold truncate max-w-full ${
          accent ? 'text-[var(--draco-brand)]' : 'text-slate-900 dark:text-white'
        }`}
      >
        {value}
      </div>
      <div className="text-xs text-slate-500 dark:text-slate-400 mt-1.5 truncate">{label}</div>
    </div>
  );
}
