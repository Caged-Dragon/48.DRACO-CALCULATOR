import React, { useRef } from 'react';
import { Maximize2, Minimize2 } from 'lucide-react';

interface FloatingSectionProps {
  id: string;
  title: string;
  subtitle?: string;
  headerActions?: React.ReactNode;
  isFocused: boolean;
  onToggleFocus: (id: string) => void;
  expandLabel: string;
  restoreLabel: string;
  className?: string;
  bodyClassName?: string;
  children: React.ReactNode;
}

/**
 * Condition 12 & 13: Rounded floating section card with header triple-tap /
 * triple-click focus maximization and explicit Expand / Restore controls.
 */
export function FloatingSection({
  id,
  title,
  subtitle,
  headerActions,
  isFocused,
  onToggleFocus,
  expandLabel,
  restoreLabel,
  className = '',
  bodyClassName = '',
  children,
}: FloatingSectionProps) {
  const tapTimesRef = useRef<number[]>([]);

  const handleHeaderPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    // Do not intercept clicks on interactive buttons/inputs inside the header
    if ((e.target as HTMLElement).closest('button, input, select, a')) {
      return;
    }
    const now = Date.now();
    const recent = tapTimesRef.current.filter((t) => now - t < 550);
    recent.push(now);
    tapTimesRef.current = recent;

    if (recent.length >= 3) {
      tapTimesRef.current = [];
      onToggleFocus(id);
    }
  };

  return (
    <section
      aria-label={title}
      className={`draco-floating-surface rounded-2xl flex flex-col min-w-0 overflow-hidden transition-transform duration-150 ${className}`}
    >
      <header
        onPointerDown={handleHeaderPointerDown}
        title={`${title} · Triple-click or triple-tap to ${isFocused ? restoreLabel.toLowerCase() : expandLabel.toLowerCase()}`}
        className="px-3.5 py-2 [@media(max-height:580px)]:px-3 [@media(max-height:580px)]:py-1 border-b border-slate-200/70 dark:border-slate-700/60 flex items-center justify-between gap-3 select-none shrink-0 cursor-default"
      >
        <div className="min-w-0 flex items-baseline gap-2">
          <h3 className="text-sm [@media(max-height:580px)]:text-xs font-semibold text-slate-900 dark:text-slate-100 truncate">
            {title}
          </h3>
          {subtitle && (
            <span className="text-xs text-slate-500 dark:text-slate-400 truncate hidden sm:inline">
              {subtitle}
            </span>
          )}
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {headerActions}
          <button
            type="button"
            onClick={() => onToggleFocus(id)}
            aria-label={isFocused ? restoreLabel : expandLabel}
            title={isFocused ? restoreLabel : expandLabel}
            className="w-7 h-7 [@media(max-height:580px)]:w-6 [@media(max-height:580px)]:h-6 rounded-lg flex items-center justify-center text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200/60 dark:hover:bg-white/10 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--draco-brand)]"
          >
            {isFocused ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
          </button>
        </div>
      </header>

      <div className={`flex-1 min-h-0 ${bodyClassName}`}>{children}</div>
    </section>
  );
}
