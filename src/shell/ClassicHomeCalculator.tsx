import React, { useEffect, useRef, useState } from 'react';
import { AlertCircle, Clock, Delete, Lightbulb, X } from 'lucide-react';
import { ExpressionDiagnostic } from '../backend/diagnostics';
import { dracoBackend } from '../backend/engine';
import { formatNumber } from '../backend/evaluator';
import { getTranslations } from '../backend/i18n';
import { dracoPrefs, DracoPreferencesSnapshot } from '../backend/preferences';
import { DracoBackendSnapshot } from '../backend/types';
import { usePresence } from './usePresence';

interface ClassicHomeCalculatorProps {
  focusedId: string | null;
  onToggleFocus: (id: string) => void;
  layoutResetKey: number;
  sciExpanded: boolean;
  showMemory: boolean;
  onOpenHistory: () => void;
}

/**
 * Default Home Screen: Strict non-scrolling open canvas where the display
 * and every individual keypad key float directly over the tiled logo backdrop.
 * Top bar controls (Menu, Profile, Calculator Modes, Expand Scientific,
 * Language, Theme/Mode) live cleanly in the single app header.
 */
export function ClassicHomeCalculator({
  focusedId,
  sciExpanded,
  showMemory,
  onOpenHistory,
}: ClassicHomeCalculatorProps) {
  const [snap, setSnap] = useState<DracoBackendSnapshot>(() => dracoBackend.getSnapshot());
  const [prefs, setPrefs] = useState<DracoPreferencesSnapshot>(() => dracoPrefs.getSnapshot());
  const [invTrig, setInvTrig] = useState(false);
  const [usedSci, setUsedSci] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const sciPresence = usePresence(sciExpanded, 150);
  const memoryPresence = usePresence(showMemory, 170);
  const errorPresence = usePresence(Boolean(snap.errorDetail), 170);
  const lastErrorRef = useRef<ExpressionDiagnostic | null>(null);
  if (snap.errorDetail) {
    lastErrorRef.current = snap.errorDetail;
  }
  const activeDiag = snap.errorDetail ?? lastErrorRef.current;
  const sciKeyAnim = sciPresence.state === 'enter' ? 'draco-key-enter' : 'draco-key-exit';

  useEffect(() => dracoBackend.subscribe(setSnap), []);
  useEffect(() => dracoPrefs.subscribe(setPrefs), []);

  const t = getTranslations(prefs.resolvedLanguage);
  const isTa = prefs.resolvedLanguage === 'ta';

  const appendSci = (token: string) => {
    dracoBackend.appendToken(token);
    setUsedSci(true);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.target instanceof HTMLInputElement || e.target instanceof HTMLSelectElement) return;
    if (e.key === 'Escape') {
      if (!focusedId) {
        e.preventDefault();
        dracoBackend.clearAll();
        setUsedSci(false);
      }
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
      appendSci('^');
    } else if (e.key === '!') {
      e.preventDefault();
      appendSci('!');
    } else if (e.key === '%') {
      e.preventDefault();
      dracoBackend.applyInstantUnary('percent');
    } else if (e.key === 'Enter' || e.key === '=') {
      e.preventDefault();
      dracoBackend.evaluate('web', usedSci ? 'scientific' : 'standard');
    } else if (e.key === 'Backspace') {
      e.preventDefault();
      dracoBackend.backspace();
    }
  };

  const showLiveResult = Boolean(snap.expression && !snap.justEvaluated);
  const primaryText = showLiveResult
    ? snap.expression
    : snap.error
      ? snap.error
      : snap.result;
  const secondaryText = showLiveResult
    ? snap.error ?? snap.livePreview
    : snap.justEvaluated
      ? snap.expression
      : '';

  return (
    <div
      ref={containerRef}
      tabIndex={0}
      onKeyDown={handleKeyDown}
      className="w-full h-full min-h-0 flex justify-center overflow-hidden focus:outline-none"
    >
      {/* Centered non-scrolling open canvas — no outer box; every key floats directly over the tiled backdrop */}
      <div
        role="region"
        aria-label={t.calc.standard}
        className={`relative w-full min-w-0 h-full min-h-0 flex flex-col overflow-hidden ${
          focusedId ? 'max-w-3xl' : 'max-w-[500px]'
        }`}
      >
        {/* Right-Aligned Expression & Result Display (floats directly over backdrop) */}
        <div
          className={`px-4 sm:px-5 [@media(max-height:580px)]:px-3 flex flex-col justify-end text-right overflow-hidden min-h-0 ${
            sciExpanded
              ? 'flex-1 [@media(max-height:580px)]:flex-none [@media(max-height:580px)]:h-[clamp(62px,20dvh,96px)] pb-3 [@media(max-height:580px)]:pb-1.5'
              : 'flex-1 [@media(max-height:580px)]:flex-none [@media(max-height:580px)]:h-[clamp(84px,26dvh,130px)] pb-4 [@media(max-height:580px)]:pb-2'
          }`}
        >
          {snap.justEvaluated && secondaryText && (
            <div className="text-xs sm:text-sm [@media(max-height:580px)]:text-[11px] font-mono text-slate-500 dark:text-slate-400 truncate mb-0.5">
              {secondaryText}
            </div>
          )}

          <div
            className={`font-sans font-bold tracking-tight tabular-nums truncate leading-[1.08] ${
              snap.error && !showLiveResult
                ? 'text-red-600 dark:text-red-400 text-[clamp(1.1rem,min(3vw,4.5dvh),1.75rem)]'
                : sciExpanded
                  ? 'text-slate-900 dark:text-white text-[clamp(1.75rem,min(5.2vw,7.8dvh),3.45rem)]'
                  : 'text-slate-900 dark:text-white text-[clamp(2.1rem,min(6vw,9.2dvh),4rem)]'
            }`}
          >
            {snap.errorDetail &&
            snap.errorDetail.position !== undefined &&
            showLiveResult &&
            snap.errorDetail.position >= 0 &&
            snap.errorDetail.position < snap.expression.length ? (
              <>
                <span>{snap.expression.slice(0, snap.errorDetail.position)}</span>
                <span className="text-red-500 underline decoration-wavy decoration-red-500 underline-offset-4">
                  {snap.expression[snap.errorDetail.position]}
                </span>
                <span>{snap.expression.slice(snap.errorDetail.position + 1)}</span>
              </>
            ) : (
              primaryText
            )}
          </div>

          {showLiveResult ? (
            !snap.errorDetail ? (
              <div
                className={`font-sans font-semibold tabular-nums truncate leading-tight mt-0.5 ${
                  snap.error
                    ? 'text-xs sm:text-sm text-red-600 dark:text-red-400'
                    : sciExpanded
                      ? 'text-slate-500 dark:text-slate-300 text-[clamp(1rem,min(2.8vw,4.2dvh),1.8rem)]'
                      : 'text-slate-500 dark:text-slate-300 text-[clamp(1.2rem,min(3.5vw,5dvh),2.15rem)]'
                }`}
              >
                {secondaryText || '\u00A0'}
              </div>
            ) : null
          ) : (
            <div className="mt-1 flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={onOpenHistory}
                aria-label="Open history"
                className="inline-flex items-center gap-1 text-[10px] font-mono font-semibold text-slate-500 dark:text-slate-400 hover:text-[var(--draco-brand)] transition-colors"
              >
                <Clock className="w-3 h-3" />
                {snap.history.length > 0 && <span>{snap.history.length}</span>}
              </button>
              <button
                type="button"
                onClick={() => dracoBackend.cycleAngleUnit()}
                aria-label="Toggle angle unit"
                className="text-[10px] font-mono font-semibold text-slate-500 dark:text-slate-400 hover:text-[var(--draco-brand)] transition-colors"
              >
                {sciExpanded ? `${snap.angleUnit} · SCI` : snap.angleUnit}
              </button>
            </div>
          )}

          {/* Structured Expression Diagnostic Card (Error + Reason + Suggestion + Auto-Fix) */}
          {errorPresence.mounted && activeDiag && (
            <div
              role="alert"
              className={`mt-2 [@media(max-height:580px)]:absolute [@media(max-height:580px)]:inset-x-2 [@media(max-height:580px)]:top-0 [@media(max-height:580px)]:z-20 [@media(max-height:580px)]:mt-0 text-left rounded-2xl p-2.5 sm:p-3 border border-red-400/55 dark:border-red-500/45 bg-red-50/95 dark:bg-[#231414]/95 backdrop-blur-md shadow-lg ${
                errorPresence.state === 'enter' ? 'draco-pop-enter' : 'draco-pop-exit'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-1.5 min-w-0">
                  <AlertCircle className="w-4 h-4 text-red-600 dark:text-red-400 shrink-0" />
                  <span className="text-xs font-semibold text-red-700 dark:text-red-300 truncate">
                    {isTa ? activeDiag.titleTa : activeDiag.title}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => dracoBackend.dismissError()}
                  aria-label={isTa ? 'பிழையை மூடு' : 'Dismiss error'}
                  className="w-5 h-5 rounded-md flex items-center justify-center text-red-500/80 hover:bg-red-500/15 shrink-0"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>

              <p className="text-[11px] leading-snug text-red-900/85 dark:text-red-100/85 mt-1">
                {isTa ? activeDiag.reasonTa : activeDiag.reason}
              </p>

              <div className="mt-1.5 flex items-center justify-between gap-2 flex-wrap">
                <div className="flex items-start gap-1 text-[11px] leading-snug text-slate-700 dark:text-slate-200 min-w-0 flex-1">
                  <Lightbulb className="w-3.5 h-3.5 text-amber-500 shrink-0 mt-0.5" />
                  <span>{isTa ? activeDiag.suggestionTa : activeDiag.suggestion}</span>
                </div>
                {activeDiag.suggestedExpression && (
                  <button
                    type="button"
                    onClick={() =>
                      dracoBackend.applySuggestedFix(
                        activeDiag.suggestedExpression!,
                        'web',
                        usedSci ? 'scientific' : 'standard',
                      )
                    }
                    className="h-7 px-2.5 rounded-lg bg-[var(--draco-brand)] hover:bg-[var(--draco-brand-hover)] text-white text-[11px] font-semibold whitespace-nowrap shrink-0 transition-colors"
                  >
                    {isTa
                      ? activeDiag.fixLabelTa ?? 'சரிசெய்'
                      : activeDiag.fixLabel ?? 'Apply fix'}
                  </button>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Optional Memory Strip (toggled from top-left Menu drawer) */}
        {memoryPresence.mounted && (
          <div
            className={`mx-3 mb-2 [@media(max-height:580px)]:mb-1 px-2 h-8 [@media(max-height:580px)]:h-7 rounded-full draco-floating-surface flex items-center justify-between gap-1 shrink-0 ${
              memoryPresence.state === 'enter' ? 'draco-pop-enter' : 'draco-pop-exit'
            }`}
          >
            <div className="flex items-center gap-0.5">
              {[
                { label: 'MC', fn: () => dracoBackend.memoryClear(), dis: !snap.hasMemory },
                { label: 'MR', fn: () => dracoBackend.memoryRecall(), dis: !snap.hasMemory },
                { label: 'M+', fn: () => dracoBackend.memoryAdd(), dis: false },
                { label: 'M−', fn: () => dracoBackend.memorySubtract(), dis: false },
                { label: 'MS', fn: () => dracoBackend.memoryStore(), dis: false },
              ].map((m) => (
                <button
                  key={m.label}
                  type="button"
                  disabled={m.dis}
                  onClick={m.fn}
                  className="h-6 px-2 rounded-full text-[10px] font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-200/80 dark:hover:bg-white/10 disabled:opacity-35 transition-colors"
                >
                  {m.label}
                </button>
              ))}
            </div>
            <span className="text-[10px] font-mono tabular-nums text-slate-500 dark:text-slate-400 pr-1 truncate">
              M: <strong className="text-slate-900 dark:text-white">{formatNumber(snap.memory)}</strong>
            </span>
          </div>
        )}

        {/* Floating Pill Keypad — Each key is its own independent floating pill directly over the tiled backdrop */}
        <div
          className={`shrink-0 [@media(max-height:580px)]:flex-1 min-h-0 px-2.5 pb-2.5 pt-1 sm:px-3.5 sm:pb-3.5 [@media(max-height:580px)]:px-2 [@media(max-height:580px)]:pb-1.5 [@media(max-height:580px)]:pt-0.5 grid overflow-visible transition-all duration-200 ease-out ${
            sciPresence.mounted
              ? 'h-[clamp(240px,56dvh,450px)] [@media(max-height:580px)]:h-auto grid-cols-5 grid-rows-7 gap-2 [@media(max-height:580px)]:gap-1'
              : 'h-[clamp(220px,54dvh,425px)] [@media(max-height:580px)]:h-auto grid-cols-4 grid-rows-5 gap-2.5 sm:gap-3 [@media(max-height:580px)]:gap-1.5'
          }`}
        >
          {sciPresence.mounted && (
            <>
              {/* Row 1: sin cos tan rad deg */}
              <PillKey
                label={invTrig ? 'sin⁻¹' : 'sin'}
                size="sci"
                animClass={sciKeyAnim}
                onClick={() => appendSci(invTrig ? 'asin(' : 'sin(')}
              />
              <PillKey
                label={invTrig ? 'cos⁻¹' : 'cos'}
                size="sci"
                animClass={sciKeyAnim}
                onClick={() => appendSci(invTrig ? 'acos(' : 'cos(')}
              />
              <PillKey
                label={invTrig ? 'tan⁻¹' : 'tan'}
                size="sci"
                animClass={sciKeyAnim}
                onClick={() => appendSci(invTrig ? 'atan(' : 'tan(')}
              />
              <PillKey
                label="rad"
                size="sci"
                animClass={sciKeyAnim}
                accentText={snap.angleUnit === 'RAD'}
                ariaPressed={snap.angleUnit === 'RAD'}
                onClick={() => dracoBackend.setAngleUnit('RAD')}
              />
              <PillKey
                label="deg"
                size="sci"
                animClass={sciKeyAnim}
                accentText={snap.angleUnit === 'DEG'}
                ariaPressed={snap.angleUnit === 'DEG'}
                onClick={() => dracoBackend.setAngleUnit('DEG')}
              />

              {/* Row 2: log ln ( ) inv */}
              <PillKey
                label={invTrig ? '10ˣ' : 'log'}
                size="sci"
                animClass={sciKeyAnim}
                onClick={() => appendSci(invTrig ? '10^' : 'log(')}
              />
              <PillKey
                label={invTrig ? 'eˣ' : 'ln'}
                size="sci"
                animClass={sciKeyAnim}
                onClick={() => appendSci(invTrig ? 'exp(' : 'ln(')}
              />
              <PillKey label="(" size="sci" animClass={sciKeyAnim} onClick={() => dracoBackend.appendToken('(')} />
              <PillKey label=")" size="sci" animClass={sciKeyAnim} onClick={() => dracoBackend.appendToken(')')} />
              <PillKey
                label="inv"
                size="sci"
                animClass={sciKeyAnim}
                accentText={invTrig}
                ariaPressed={invTrig}
                onClick={() => setInvTrig((v) => !v)}
              />
            </>
          )}

          {/* Row 3 (or 1 collapsed): [!] AC % ⌫ ÷ */}
          {sciPresence.mounted && <PillKey label="!" size="sci" animClass={sciKeyAnim} onClick={() => appendSci('!')} />}
          <PillKey
            label="AC"
            size={sciPresence.mounted ? 'sci' : 'main'}
            onClick={() => {
              dracoBackend.clearAll();
              setUsedSci(false);
            }}
          />
          <PillKey
            label="%"
            size={sciPresence.mounted ? 'sci' : 'main'}
            onClick={() => dracoBackend.applyInstantUnary('percent')}
          />
          <PillKey
            label={<Delete className={sciPresence.mounted ? 'w-4 h-4 sm:w-5 sm:h-5' : 'w-5 h-5 sm:w-6 sm:h-6'} />}
            ariaLabel="Backspace"
            size={sciPresence.mounted ? 'sci' : 'main'}
            onClick={() => dracoBackend.backspace()}
          />
          <PillKey
            label="÷"
            size={sciPresence.mounted ? 'sciOp' : 'op'}
            onClick={() => dracoBackend.appendToken('÷')}
          />

          {/* Row 4 (or 2 collapsed): [^] 7 8 9 × */}
          {sciPresence.mounted && <PillKey label="^" size="sci" animClass={sciKeyAnim} onClick={() => appendSci('^')} />}
          <PillKey label="7" size={sciPresence.mounted ? 'sciNum' : 'main'} onClick={() => dracoBackend.appendToken('7')} />
          <PillKey label="8" size={sciPresence.mounted ? 'sciNum' : 'main'} onClick={() => dracoBackend.appendToken('8')} />
          <PillKey label="9" size={sciPresence.mounted ? 'sciNum' : 'main'} onClick={() => dracoBackend.appendToken('9')} />
          <PillKey
            label="×"
            size={sciPresence.mounted ? 'sciOp' : 'op'}
            onClick={() => dracoBackend.appendToken('×')}
          />

          {/* Row 5 (or 3 collapsed): [√] 4 5 6 − */}
          {sciPresence.mounted && (
            <PillKey
              label={invTrig ? 'x²' : '√'}
              size="sci"
              animClass={sciKeyAnim}
              onClick={() => {
                if (invTrig) {
                  dracoBackend.applyInstantUnary('square');
                  setUsedSci(true);
                } else {
                  appendSci('sqrt(');
                }
              }}
            />
          )}
          <PillKey label="4" size={sciPresence.mounted ? 'sciNum' : 'main'} onClick={() => dracoBackend.appendToken('4')} />
          <PillKey label="5" size={sciPresence.mounted ? 'sciNum' : 'main'} onClick={() => dracoBackend.appendToken('5')} />
          <PillKey label="6" size={sciPresence.mounted ? 'sciNum' : 'main'} onClick={() => dracoBackend.appendToken('6')} />
          <PillKey
            label="−"
            size={sciPresence.mounted ? 'sciOp' : 'op'}
            onClick={() => dracoBackend.appendToken('−')}
          />

          {/* Row 6 (or 4 collapsed): [π] 1 2 3 + */}
          {sciPresence.mounted && <PillKey label="π" size="sci" animClass={sciKeyAnim} onClick={() => appendSci('π')} />}
          <PillKey label="1" size={sciPresence.mounted ? 'sciNum' : 'main'} onClick={() => dracoBackend.appendToken('1')} />
          <PillKey label="2" size={sciPresence.mounted ? 'sciNum' : 'main'} onClick={() => dracoBackend.appendToken('2')} />
          <PillKey label="3" size={sciPresence.mounted ? 'sciNum' : 'main'} onClick={() => dracoBackend.appendToken('3')} />
          <PillKey
            label="+"
            size={sciPresence.mounted ? 'sciOp' : 'op'}
            onClick={() => dracoBackend.appendToken('+')}
          />

          {/* Row 7 (or 5 collapsed): [e] 00 0 . = */}
          {sciPresence.mounted && <PillKey label="e" size="sci" animClass={sciKeyAnim} onClick={() => appendSci('e')} />}
          <PillKey label="00" size={sciPresence.mounted ? 'sciNum' : 'main'} onClick={() => dracoBackend.appendToken('00')} />
          <PillKey label="0" size={sciPresence.mounted ? 'sciNum' : 'main'} onClick={() => dracoBackend.appendToken('0')} />
          <PillKey label="." size={sciPresence.mounted ? 'sciNum' : 'main'} onClick={() => dracoBackend.appendToken('.')} />
          <PillKey
            label="="
            equals
            size={sciPresence.mounted ? 'sciOp' : 'op'}
            onClick={() => dracoBackend.evaluate('web', usedSci ? 'scientific' : 'standard')}
          />
        </div>
      </div>
    </div>
  );
}

function PillKey({
  label,
  onClick,
  equals,
  accentText,
  size = 'main',
  animClass = '',
  ariaLabel,
  ariaPressed,
}: {
  label: React.ReactNode;
  onClick: () => void;
  equals?: boolean;
  accentText?: boolean;
  size?: 'main' | 'op' | 'sci' | 'sciNum' | 'sciOp';
  animClass?: string;
  ariaLabel?: string;
  ariaPressed?: boolean;
}) {
  const buttonRef = useRef<HTMLButtonElement>(null);
  const rippleLayerRef = useRef<HTMLSpanElement>(null);
  const lastRippleAtRef = useRef(0);

  const fontCls =
    size === 'sci'
      ? 'text-[clamp(0.75rem,min(2vw,2.6dvh),1.15rem)] font-semibold'
      : size === 'sciNum'
        ? 'text-[clamp(0.85rem,min(2.4vw,3.1dvh),1.35rem)] font-semibold'
        : size === 'sciOp'
          ? 'text-[clamp(1rem,min(2.8vw,3.6dvh),1.6rem)] font-medium'
          : size === 'op'
            ? 'text-[clamp(1.25rem,min(3.5vw,4.8dvh),2rem)] font-medium'
            : 'text-[clamp(1.05rem,min(3vw,4.2dvh),1.7rem)] font-semibold';

  const surfaceCls = equals
    ? 'draco-pill-key-eq text-white'
    : `draco-pill-key ${
        accentText
          ? 'text-[var(--draco-brand)]'
          : 'text-slate-900 dark:text-white'
      }`;

  const spawnRipple = (clientX?: number, clientY?: number) => {
    const layer = rippleLayerRef.current;
    const btn = buttonRef.current;
    if (!layer || !btn) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const rect = btn.getBoundingClientRect();
    const x = clientX !== undefined ? clientX - rect.left : rect.width / 2;
    const y = clientY !== undefined ? clientY - rect.top : rect.height / 2;
    const maxDistX = Math.max(x, rect.width - x);
    const maxDistY = Math.max(y, rect.height - y);
    const diameter = Math.hypot(maxDistX, maxDistY) * 2.1;

    const wave = document.createElement('span');
    wave.className = equals ? 'draco-ripple draco-ripple-eq' : 'draco-ripple';
    wave.style.left = `${x}px`;
    wave.style.top = `${y}px`;
    wave.style.width = `${diameter}px`;
    wave.style.height = `${diameter}px`;
    layer.appendChild(wave);

    const anim = wave.animate(
      [
        { transform: 'translate(-50%, -50%) scale(0)', opacity: equals ? 0.85 : 0.72 },
        { transform: 'translate(-50%, -50%) scale(1.05)', opacity: 0 },
      ],
      { duration: 460, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' },
    );
    anim.onfinish = () => wave.remove();
    anim.oncancel = () => wave.remove();
  };

  const triggerBounce = () => {
    const btn = buttonRef.current;
    if (!btn) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    btn.classList.remove('draco-key-bounce');
    // Force reflow so rapid consecutive taps reliably replay the spring bounce
    void btn.offsetWidth;
    btn.classList.add('draco-key-bounce');
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLButtonElement>) => {
    lastRippleAtRef.current = Date.now();
    spawnRipple(e.clientX, e.clientY);
  };

  const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    // Keyboard activation (Enter / Space) skips pointerdown; spawn centered ripple
    if (e.detail === 0 || Date.now() - lastRippleAtRef.current > 600) {
      spawnRipple();
    }
    triggerBounce();
    onClick();
  };

  return (
    <div className={`w-full h-full min-h-0 ${animClass}`}>
      <button
        ref={buttonRef}
        type="button"
        onPointerDown={handlePointerDown}
        onClick={handleClick}
        onAnimationEnd={(e) => {
          if (e.animationName === 'draco-key-bounce') {
            e.currentTarget.classList.remove('draco-key-bounce');
          }
        }}
        aria-label={ariaLabel}
        aria-pressed={ariaPressed}
        className={`relative w-full h-full min-h-0 rounded-full flex items-center justify-center leading-none overflow-hidden select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--draco-brand)] ${fontCls} ${surfaceCls}`}
      >
        <span
          ref={rippleLayerRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-full overflow-hidden"
        />
        <span className="relative z-10 flex items-center justify-center pointer-events-none">
          {label}
        </span>
      </button>
    </div>
  );
}
