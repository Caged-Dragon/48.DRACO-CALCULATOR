import React, { useMemo, useRef, useState } from 'react';
import {
  CartesianGrid,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  Camera,
  Check,
  Eye,
  EyeOff,
  Maximize,
  Plus,
  RotateCcw,
  Trash2,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { downloadGraphSnapshotPng } from './graphExport';
import {
  computeAutoYDomain,
  DEFAULT_VIEWPORT,
  derivativeDataKey,
  GRAPH_COLORS,
  GRAPH_PRESETS,
  GraphEquation,
  GraphViewport,
  panViewport,
  roundCoord,
  sampleEquations,
  zoomViewport,
} from '../backend/graphEngine';
import { AngleUnit } from '../backend/types';
import { FloatingSection } from './FloatingSection';

interface GraphingCalculatorProps {
  focusedId: string | null;
  onToggleFocus: (id: string) => void;
  expandLabel: string;
  restoreLabel: string;
  isTamil: boolean;
  dark: boolean;
}

const MAX_EQUATIONS = 6;

const INITIAL_EQUATIONS: GraphEquation[] = [
  { id: 'eq-1', expression: 'sin(x)', color: GRAPH_COLORS[0], visible: true },
  { id: 'eq-2', expression: '0.25 * x^2 - 2', color: GRAPH_COLORS[1], visible: true },
];

function formatTick(val: number): string {
  if (!Number.isFinite(val)) return '';
  if (Math.abs(val) < 1e-10) return '0';
  if (Math.abs(val) >= 1000 || Math.abs(val) < 0.01) {
    return val.toExponential(1);
  }
  return String(roundCoord(val, 2));
}

function resolvePlotColor(color: string, dark: boolean): string {
  if (dark && color === '#C2410C') return '#F97316';
  return color;
}

export function GraphingCalculator({
  focusedId,
  onToggleFocus,
  expandLabel,
  restoreLabel,
  isTamil,
  dark,
}: GraphingCalculatorProps) {
  const [equations, setEquations] = useState<GraphEquation[]>(INITIAL_EQUATIONS);
  const [activeEquationId, setActiveEquationId] = useState<string>(INITIAL_EQUATIONS[0].id);
  const [showDerivative, setShowDerivative] = useState<boolean>(false);
  const [viewport, setViewport] = useState<GraphViewport>(DEFAULT_VIEWPORT);
  const [angleUnit, setAngleUnit] = useState<AngleUnit>('RAD');
  const [isPanning, setIsPanning] = useState(false);
  const [exportState, setExportState] = useState<'idle' | 'saving' | 'saved'>('idle');

  const nextIdRef = useRef(3);
  const panStateRef = useRef<{
    active: boolean;
    startX: number;
    startY: number;
    originVp: GraphViewport;
    width: number;
    height: number;
  } | null>(null);

  const activeEquationIndex = useMemo(() => {
    const idx = equations.findIndex((e) => e.id === activeEquationId);
    return idx >= 0 ? idx : 0;
  }, [equations, activeEquationId]);

  const activeEquation = equations[activeEquationIndex];
  const activeDerivativeId =
    showDerivative &&
    activeEquation &&
    activeEquation.visible &&
    activeEquation.expression.trim().length > 0
      ? activeEquation.id
      : null;

  const sampleResult = useMemo(
    () => sampleEquations(equations, viewport, angleUnit, 240, activeDerivativeId),
    [equations, viewport, angleUnit, activeDerivativeId],
  );

  const visibleEquations = useMemo(
    () => equations.filter((eq) => eq.visible && eq.expression.trim().length > 0),
    [equations],
  );

  const addEquation = (initialExpr = '') => {
    if (equations.length >= MAX_EQUATIONS) return;
    const id = `eq-${nextIdRef.current++}`;
    const usedColors = new Set(equations.map((e) => e.color));
    const color =
      GRAPH_COLORS.find((c) => !usedColors.has(c)) ??
      GRAPH_COLORS[equations.length % GRAPH_COLORS.length];
    setEquations((prev) => [...prev, { id, expression: initialExpr, color, visible: true }]);
    setActiveEquationId(id);
  };

  const updateExpression = (id: string, expression: string) => {
    setActiveEquationId(id);
    setEquations((prev) => prev.map((e) => (e.id === id ? { ...e, expression } : e)));
  };

  const toggleVisibility = (id: string) => {
    setEquations((prev) => prev.map((e) => (e.id === id ? { ...e, visible: !e.visible } : e)));
  };

  const cycleColor = (id: string) => {
    setEquations((prev) =>
      prev.map((e) => {
        if (e.id !== id) return e;
        const idx = GRAPH_COLORS.indexOf(e.color);
        return { ...e, color: GRAPH_COLORS[(idx + 1) % GRAPH_COLORS.length] };
      }),
    );
  };

  const removeEquation = (id: string) => {
    setEquations((prev) => {
      if (prev.length <= 1) {
        return [{ ...prev[0], expression: '' }];
      }
      const next = prev.filter((e) => e.id !== id);
      if (activeEquationId === id && next[0]) {
        setActiveEquationId(next[0].id);
      }
      return next;
    });
  };

  const applyPreset = (expression: string) => {
    const empty = equations.find((e) => !e.expression.trim());
    if (empty) {
      updateExpression(empty.id, expression);
      return;
    }
    if (equations.some((e) => e.expression.trim() === expression.trim())) {
      return;
    }
    if (equations.length < MAX_EQUATIONS) {
      addEquation(expression);
    } else {
      updateExpression(equations[equations.length - 1].id, expression);
    }
  };

  const handleAutoFitY = () => {
    const domain = computeAutoYDomain(sampleResult.data, equations, activeDerivativeId);
    if (!domain) return;
    setViewport((prev) => ({ ...prev, yMin: domain[0], yMax: domain[1] }));
  };

  const handleExportPng = async () => {
    if (exportState === 'saving') return;
    setExportState('saving');
    try {
      await downloadGraphSnapshotPng({
        equations,
        viewport,
        angleUnit,
        activeDerivativeId,
        dark,
        isTamil,
        width: 2400,
        height: 1500,
      });
      setExportState('saved');
      window.setTimeout(() => setExportState('idle'), 1600);
    } catch {
      setExportState('idle');
    }
  };

  const handleBoundChange = (key: keyof GraphViewport, raw: string) => {
    const parsed = Number(raw);
    if (!Number.isFinite(parsed)) return;
    setViewport((prev) => {
      const next = { ...prev, [key]: parsed };
      if (next.xMax <= next.xMin || next.yMax <= next.yMin) return prev;
      return next;
    });
  };

  const handleWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    e.preventDefault();
    const factor = e.deltaY < 0 ? 0.85 : 1.18;
    setViewport((prev) => zoomViewport(prev, factor));
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    const rect = e.currentTarget.getBoundingClientRect();
    panStateRef.current = {
      active: true,
      startX: e.clientX,
      startY: e.clientY,
      originVp: viewport,
      width: Math.max(1, rect.width),
      height: Math.max(1, rect.height),
    };
    setIsPanning(true);
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const state = panStateRef.current;
    if (!state || !state.active) return;
    const dxFraction = -(e.clientX - state.startX) / state.width;
    const dyFraction = (e.clientY - state.startY) / state.height;
    setViewport(panViewport(state.originVp, dxFraction, dyFraction));
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (panStateRef.current?.active) {
      panStateRef.current = null;
      setIsPanning(false);
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
    }
  };

  const gridStroke = dark ? 'rgba(148, 163, 184, 0.16)' : 'rgba(15, 23, 42, 0.09)';
  const axisStroke = dark ? 'rgba(226, 232, 240, 0.45)' : 'rgba(15, 23, 42, 0.38)';
  const tickColor = dark ? '#94A3B8' : '#475569';

  const showEquations = !focusedId || focusedId === 'graph-equations';
  const showPlot = !focusedId || focusedId === 'graph-plot';

  return (
    <div className="w-full h-full min-h-0 flex flex-col-reverse lg:flex-row gap-2.5 overflow-hidden">
      {/* Left Floating Panel: Equations, Presets & Viewport Controls */}
      {showEquations && (
        <FloatingSection
          id="graph-equations"
          title={isTamil ? 'சமன்பாடுகள்' : 'Equations'}
          subtitle={`${equations.length}/${MAX_EQUATIONS}`}
          isFocused={focusedId === 'graph-equations'}
          onToggleFocus={onToggleFocus}
          expandLabel={expandLabel}
          restoreLabel={restoreLabel}
          className={
            focusedId === 'graph-equations'
              ? 'flex-1 min-h-0'
              : 'w-full lg:w-[320px] xl:w-[350px] shrink-0 max-h-[44%] lg:max-h-full lg:h-full'
          }
          headerActions={
            <button
              type="button"
              disabled={equations.length >= MAX_EQUATIONS}
              onClick={() => addEquation('')}
              aria-label={isTamil ? 'சமன்பாடு சேர்' : 'Add equation'}
              className="h-7 px-2 rounded-lg text-[11px] font-semibold inline-flex items-center gap-1 bg-[var(--draco-brand)] text-white hover:bg-[var(--draco-brand-hover)] disabled:opacity-40 transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>{isTamil ? 'சேர்' : 'Add'}</span>
            </button>
          }
          bodyClassName="p-2.5 flex flex-col gap-2.5 overflow-y-auto min-h-0"
        >
          {/* Editable Equation Rows */}
          <div className="space-y-1.5">
            {equations.map((eq, idx) => {
              const status = sampleResult.statuses[eq.id];
              const hasError = eq.expression.trim().length > 0 && eq.visible && status && !status.ok;
              const isActive = activeEquation?.id === eq.id;
              return (
                <div
                  key={eq.id}
                  onClick={() => setActiveEquationId(eq.id)}
                  className={`rounded-xl border p-1.5 transition-colors cursor-pointer ${
                    hasError
                      ? 'border-red-400/80 dark:border-red-500/60 bg-red-50/70 dark:bg-red-950/25'
                      : isActive
                        ? 'border-[var(--draco-brand)]/70 bg-[var(--draco-brand-soft)]/45'
                        : 'border-slate-200/80 dark:border-slate-700/60 bg-slate-50/80 dark:bg-white/5'
                  }`}
                >
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        cycleColor(eq.id);
                      }}
                      aria-label={`Change color for f${idx + 1}(x)`}
                      title={isTamil ? 'நிறத்தை மாற்று' : 'Click to cycle line color'}
                      className="w-5 h-5 rounded-full shrink-0 border-2 border-white dark:border-slate-900 shadow-xs transition-transform active:scale-90"
                      style={{ backgroundColor: resolvePlotColor(eq.color, dark) }}
                    />
                    <span className="font-mono text-[11px] font-semibold text-slate-500 dark:text-slate-400 shrink-0 select-none">
                      f{idx + 1}(x)=
                    </span>
                    <input
                      type="text"
                      value={eq.expression}
                      onFocus={() => setActiveEquationId(eq.id)}
                      onChange={(e) => updateExpression(eq.id, e.target.value)}
                      placeholder="sin(x), x^2 - 3x..."
                      aria-label={`Equation f${idx + 1}(x)`}
                      className="flex-1 min-w-0 h-8 px-2 rounded-lg bg-white/90 dark:bg-black/25 border border-slate-200/80 dark:border-slate-700/60 font-mono text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[var(--draco-brand)]"
                    />
                    <button
                      type="button"
                      onClick={() => toggleVisibility(eq.id)}
                      aria-label={eq.visible ? `Hide f${idx + 1}(x)` : `Show f${idx + 1}(x)`}
                      title={eq.visible ? 'Hide curve' : 'Show curve'}
                      className="w-7 h-7 rounded-lg flex items-center justify-center text-slate-500 hover:bg-slate-200/70 dark:hover:bg-white/10 shrink-0"
                    >
                      {eq.visible ? (
                        <Eye className="w-3.5 h-3.5" />
                      ) : (
                        <EyeOff className="w-3.5 h-3.5 opacity-50" />
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => removeEquation(eq.id)}
                      aria-label={`Remove f${idx + 1}(x)`}
                      title="Remove equation"
                      className="w-7 h-7 rounded-lg flex items-center justify-center text-slate-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-500/10 shrink-0"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  {hasError && (
                    <div className="mt-1.5 px-2 py-1.5 rounded-lg bg-red-100/80 dark:bg-red-950/50 border border-red-300/60 dark:border-red-500/35 text-[11px] leading-snug space-y-0.5">
                      <div className="font-semibold text-red-700 dark:text-red-300">
                        {status.diagnostic
                          ? isTamil
                            ? status.diagnostic.titleTa
                            : status.diagnostic.title
                          : status.error}
                      </div>
                      {status.diagnostic && (
                        <>
                          <div className="text-red-800/85 dark:text-red-200/85">
                            {isTamil ? status.diagnostic.reasonTa : status.diagnostic.reason}
                          </div>
                          <div className="flex flex-wrap items-center justify-between gap-1.5 pt-0.5">
                            <span className="text-slate-700 dark:text-slate-200">
                              {isTamil ? status.diagnostic.suggestionTa : status.diagnostic.suggestion}
                            </span>
                            {status.diagnostic.suggestedExpression && (
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  updateExpression(eq.id, status.diagnostic!.suggestedExpression!);
                                }}
                                className="px-2 py-0.5 rounded-md bg-[var(--draco-brand)] text-white text-[10px] font-semibold hover:bg-[var(--draco-brand-hover)] shrink-0"
                              >
                                {isTamil
                                  ? status.diagnostic.fixLabelTa ?? 'சரிசெய்'
                                  : status.diagnostic.fixLabel ?? 'Apply fix'}
                              </button>
                            )}
                          </div>
                        </>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Quick Function Presets */}
          <div className="space-y-1.5 pt-1 border-t border-slate-200/70 dark:border-slate-700/60">
            <div className="text-[10px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400 px-0.5">
              {isTamil ? 'எடுத்துக்காட்டுகள்' : 'Presets'}
            </div>
            <div className="flex flex-wrap gap-1.5">
              {GRAPH_PRESETS.map((preset) => (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() => applyPreset(preset.expression)}
                  className="h-7 px-2.5 rounded-lg text-[11px] font-mono font-medium bg-slate-100/90 dark:bg-white/5 hover:bg-[var(--draco-brand-soft)] hover:text-[var(--draco-brand)] text-slate-700 dark:text-slate-300 border border-slate-200/70 dark:border-slate-700/50 transition-colors"
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>

          {/* Viewport Bounds */}
          <div className="space-y-1.5 pt-1 border-t border-slate-200/70 dark:border-slate-700/60 mt-auto">
            <div className="flex items-center justify-between gap-2 px-0.5">
              <span className="text-[10px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                {isTamil ? 'வரைபட எல்லைகள்' : 'Axis Bounds'}
              </span>
              <button
                type="button"
                onClick={handleAutoFitY}
                className="text-[11px] font-semibold text-[var(--draco-brand)] hover:underline inline-flex items-center gap-1"
              >
                <Maximize className="w-3 h-3" />
                <span>{isTamil ? 'Y பொருத்து' : 'Auto Fit Y'}</span>
              </button>
            </div>

            <div className="grid grid-cols-2 gap-1.5">
              {(
                [
                  { key: 'xMin', label: 'X min' },
                  { key: 'xMax', label: 'X max' },
                  { key: 'yMin', label: 'Y min' },
                  { key: 'yMax', label: 'Y max' },
                ] as Array<{ key: keyof GraphViewport; label: string }>
              ).map(({ key, label }) => (
                <label key={key} className="flex items-center justify-between gap-1.5 px-2 h-8 rounded-lg bg-slate-100/80 dark:bg-white/5 border border-slate-200/70 dark:border-slate-700/50">
                  <span className="text-[10px] font-medium text-slate-500 dark:text-slate-400 shrink-0">
                    {label}
                  </span>
                  <input
                    type="number"
                    step="1"
                    value={viewport[key]}
                    onChange={(e) => handleBoundChange(key, e.target.value)}
                    aria-label={label}
                    className="w-full min-w-0 bg-transparent text-right font-mono tabular-nums text-xs font-medium text-slate-900 dark:text-white focus:outline-none"
                  />
                </label>
              ))}
            </div>
          </div>
        </FloatingSection>
      )}

      {/* Right Floating Panel: Live Interactive Recharts Plot */}
      {showPlot && (
        <FloatingSection
          id="graph-plot"
          title={isTamil ? 'வரைபடக் கணிப்பான்' : 'Graphing Plot'}
          isFocused={focusedId === 'graph-plot'}
          onToggleFocus={onToggleFocus}
          expandLabel={expandLabel}
          restoreLabel={restoreLabel}
          className="flex-1 min-w-0 min-h-[250px] h-full"
          headerActions={
            <div className="flex items-center gap-1 mr-1">
              <button
                type="button"
                aria-pressed={showDerivative}
                aria-label={isTamil ? 'வகைக்கெழு வளைவு f\'(x)' : "Toggle derivative f'(x)"}
                title={
                  isTamil
                    ? 'தேர்ந்தெடுத்த சமன்பாட்டின் வகைக்கெழு f\'(x)'
                    : `Plot derivative f${activeEquationIndex + 1}'(x)`
                }
                onClick={() => setShowDerivative((v) => !v)}
                className={`h-7 px-2 rounded-lg text-[11px] font-mono font-semibold transition-colors whitespace-nowrap ${
                  showDerivative
                    ? 'bg-[var(--draco-brand)] text-white shadow-xs'
                    : 'bg-slate-100/90 dark:bg-white/5 text-slate-600 dark:text-slate-300 border border-slate-200/70 dark:border-slate-700/50 hover:bg-slate-200/70 dark:hover:bg-white/10'
                }`}
              >
                f{activeEquationIndex + 1}&apos;(x)
              </button>
              <div className="hidden sm:flex items-center p-0.5 rounded-lg bg-slate-100/90 dark:bg-white/5 border border-slate-200/70 dark:border-slate-700/50 ml-0.5">
                {(['RAD', 'DEG'] as const).map((unit) => (
                  <button
                    key={unit}
                    type="button"
                    onClick={() => setAngleUnit(unit)}
                    className={`px-2 py-0.5 rounded-md text-[10px] font-semibold transition-colors ${
                      angleUnit === unit
                        ? 'bg-[var(--draco-brand)] text-white'
                        : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    {unit}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={() => setViewport((vp) => zoomViewport(vp, 0.75))}
                aria-label={isTamil ? 'பெரிதாக்கு' : 'Zoom in'}
                title={isTamil ? 'பெரிதாக்கு' : 'Zoom in'}
                className="w-7 h-7 rounded-lg flex items-center justify-center text-slate-600 dark:text-slate-300 hover:bg-slate-200/60 dark:hover:bg-white/10"
              >
                <ZoomIn className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setViewport((vp) => zoomViewport(vp, 1.33))}
                aria-label={isTamil ? 'சிறிதாக்கு' : 'Zoom out'}
                title={isTamil ? 'சிறிதாக்கு' : 'Zoom out'}
                className="w-7 h-7 rounded-lg flex items-center justify-center text-slate-600 dark:text-slate-300 hover:bg-slate-200/60 dark:hover:bg-white/10"
              >
                <ZoomOut className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setViewport(DEFAULT_VIEWPORT)}
                aria-label={isTamil ? 'காட்சியை மீட்டமை' : 'Reset view'}
                title={isTamil ? 'காட்சியை மீட்டமை' : 'Reset view'}
                className="w-7 h-7 rounded-lg flex items-center justify-center text-slate-600 dark:text-slate-300 hover:bg-slate-200/60 dark:hover:bg-white/10"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => void handleExportPng()}
                disabled={exportState === 'saving'}
                aria-label={isTamil ? 'PNG படமாக ஏற்றுமதி செய்' : 'Export PNG snapshot'}
                title={isTamil ? 'உயர் தெளிவு PNG (2400×1500) ஏற்றுமதி' : 'Export high-res PNG snapshot (2400×1500)'}
                className={`h-7 px-2 rounded-lg text-[11px] font-semibold inline-flex items-center gap-1 transition-colors whitespace-nowrap ${
                  exportState === 'saved'
                    ? 'bg-emerald-600 text-white'
                    : 'bg-slate-100/90 dark:bg-white/5 text-slate-700 dark:text-slate-200 border border-slate-200/70 dark:border-slate-700/50 hover:bg-[var(--draco-brand-soft)] hover:text-[var(--draco-brand)]'
                }`}
              >
                {exportState === 'saved' ? (
                  <Check className="w-3.5 h-3.5" />
                ) : (
                  <Camera className="w-3.5 h-3.5" />
                )}
                <span className="hidden sm:inline">
                  {exportState === 'saved'
                    ? isTamil
                      ? 'சேமித்தது'
                      : 'Saved'
                    : 'PNG'}
                </span>
              </button>
            </div>
          }
          bodyClassName="p-2.5 sm:p-3 flex flex-col gap-2 min-h-0 overflow-hidden"
        >
          {/* Interactive Pan & Wheel-Zoom Surface wrapping Recharts */}
          <div
            onWheel={handleWheel}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            className={`relative flex-1 min-h-0 w-full rounded-xl bg-slate-50/75 dark:bg-black/25 border border-slate-200/70 dark:border-slate-700/50 select-none overflow-hidden ${
              isPanning ? 'cursor-grabbing' : 'cursor-grab'
            }`}
          >
            <ResponsiveContainer width="100%" height="100%">
              <LineChart
                data={sampleResult.data}
                margin={{ top: 16, right: 20, left: 4, bottom: 10 }}
              >
                <CartesianGrid stroke={gridStroke} strokeDasharray="3 3" />
                <XAxis
                  type="number"
                  dataKey="x"
                  domain={[viewport.xMin, viewport.xMax]}
                  allowDataOverflow
                  tick={{ fill: tickColor, fontSize: 11, fontFamily: 'JetBrains Mono, monospace' }}
                  stroke={gridStroke}
                  tickFormatter={formatTick}
                  minTickGap={26}
                  padding={{ left: 6, right: 6 }}
                />
                <YAxis
                  type="number"
                  domain={[viewport.yMin, viewport.yMax]}
                  allowDataOverflow
                  tick={{ fill: tickColor, fontSize: 11, fontFamily: 'JetBrains Mono, monospace' }}
                  stroke={gridStroke}
                  tickFormatter={formatTick}
                  tickCount={7}
                  minTickGap={18}
                  padding={{ top: 6, bottom: 6 }}
                  width={46}
                />
                <ReferenceLine x={0} stroke={axisStroke} strokeWidth={1.5} />
                <ReferenceLine y={0} stroke={axisStroke} strokeWidth={1.5} />
                <Tooltip
                  cursor={{ stroke: axisStroke, strokeDasharray: '4 4', strokeWidth: 1 }}
                  content={({ active, payload, label }) => {
                    if (!active || !payload || payload.length === 0) return null;
                    return (
                      <div className="draco-floating-surface rounded-xl px-3 py-2 text-xs shadow-lg space-y-1">
                        <div className="font-mono font-semibold text-slate-900 dark:text-white border-b border-slate-200/70 dark:border-slate-700/60 pb-1 tabular-nums">
                          x = {roundCoord(Number(label), 3)}
                        </div>
                        {payload.map((entry) => {
                          if (entry.value === null || entry.value === undefined) return null;
                          const keyStr = String(entry.dataKey ?? '');
                          const isDeriv = keyStr.endsWith('__deriv');
                          const eqId = isDeriv ? keyStr.slice(0, -'__deriv'.length) : keyStr;
                          const eqIdx = equations.findIndex((e) => e.id === eqId);
                          const eq = equations[eqIdx];
                          if (!eq) return null;
                          return (
                            <div
                              key={keyStr}
                              className="flex items-center justify-between gap-3 font-mono tabular-nums"
                            >
                              <span className="inline-flex items-center gap-1.5 text-slate-600 dark:text-slate-300">
                                {isDeriv ? (
                                  <span
                                    className="w-3 border-t-2 border-dashed shrink-0"
                                    style={{ borderColor: resolvePlotColor(eq.color, dark) }}
                                  />
                                ) : (
                                  <span
                                    className="w-2 h-2 rounded-full shrink-0"
                                    style={{ backgroundColor: resolvePlotColor(eq.color, dark) }}
                                  />
                                )}
                                f{eqIdx + 1}{isDeriv ? "'" : ''}(x)
                              </span>
                              <span className="font-semibold text-slate-900 dark:text-white">
                                {roundCoord(Number(entry.value), 4)}
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    );
                  }}
                />
                {visibleEquations.map((eq) => (
                  <Line
                    key={eq.id}
                    type="monotone"
                    dataKey={eq.id}
                    stroke={resolvePlotColor(eq.color, dark)}
                    strokeWidth={2.5}
                    dot={false}
                    activeDot={{ r: 4, strokeWidth: 1.5, stroke: dark ? '#0D1117' : '#FFFFFF' }}
                    isAnimationActive={false}
                    connectNulls={false}
                  />
                ))}
                {activeDerivativeId && activeEquation && (
                  <Line
                    key={derivativeDataKey(activeDerivativeId)}
                    type="monotone"
                    dataKey={derivativeDataKey(activeDerivativeId)}
                    stroke={resolvePlotColor(activeEquation.color, dark)}
                    strokeWidth={2}
                    strokeDasharray="6 4"
                    strokeOpacity={0.9}
                    dot={false}
                    activeDot={{
                      r: 3.5,
                      strokeWidth: 1.5,
                      stroke: dark ? '#0D1117' : '#FFFFFF',
                    }}
                    isAnimationActive={false}
                    connectNulls={false}
                  />
                )}
              </LineChart>
            </ResponsiveContainer>
          </div>

          {/* Bottom Domain & Hint Bar */}
          <div className="flex flex-wrap items-center justify-between gap-2 px-1 text-[11px] text-slate-500 dark:text-slate-400 shrink-0">
            <div className="flex flex-wrap items-center gap-2.5 font-mono tabular-nums">
              <span>
                x ∈ [{roundCoord(viewport.xMin, 2)}, {roundCoord(viewport.xMax, 2)}] · y ∈ [
                {roundCoord(viewport.yMin, 2)}, {roundCoord(viewport.yMax, 2)}]
              </span>
              {activeDerivativeId && activeEquation && (
                <span className="inline-flex items-center gap-1.5 text-slate-700 dark:text-slate-200 font-semibold">
                  <span
                    className="w-3.5 border-t-2 border-dashed inline-block"
                    style={{ borderColor: resolvePlotColor(activeEquation.color, dark) }}
                  />
                  f{activeEquationIndex + 1}&apos;(x)
                </span>
              )}
            </div>
            <div className="flex sm:hidden items-center p-0.5 rounded-lg bg-slate-100/90 dark:bg-white/5 border border-slate-200/70 dark:border-slate-700/50">
              {(['RAD', 'DEG'] as const).map((unit) => (
                <button
                  key={unit}
                  type="button"
                  onClick={() => setAngleUnit(unit)}
                  className={`px-2 py-0.5 rounded-md text-[10px] font-semibold transition-colors ${
                    angleUnit === unit
                      ? 'bg-[var(--draco-brand)] text-white'
                      : 'text-slate-500 dark:text-slate-400'
                  }`}
                >
                  {unit}
                </button>
              ))}
            </div>
            <span className="hidden sm:inline">
              {isTamil
                ? 'உருட்டவும்: பெரிதாக்கு · இழுக்கவும்: நகர்த்து'
                : 'Scroll to zoom · Drag to pan · Hover to trace'}
            </span>
          </div>
        </FloatingSection>
      )}
    </div>
  );
}
