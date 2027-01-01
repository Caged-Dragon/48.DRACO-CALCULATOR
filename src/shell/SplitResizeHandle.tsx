import React, { useState } from 'react';

interface SplitResizeHandleProps {
  direction?: 'horizontal' | 'vertical';
  label: string;
  onDelta: (deltaPx: number) => void;
}

/**
 * Condition 13: Draggable section edge for mouse, touch, and keyboard resizing.
 * Shows live visual boundary while dragging without triggering text selection.
 */
export function SplitResizeHandle({
  direction = 'horizontal',
  label,
  onDelta,
}: SplitResizeHandleProps) {
  const [dragging, setDragging] = useState(false);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.preventDefault();
    const target = e.currentTarget;
    target.setPointerCapture(e.pointerId);
    setDragging(true);
    let lastPos = direction === 'horizontal' ? e.clientX : e.clientY;

    const onMove = (ev: PointerEvent) => {
      const current = direction === 'horizontal' ? ev.clientX : ev.clientY;
      const delta = current - lastPos;
      if (delta !== 0) {
        onDelta(delta);
        lastPos = current;
      }
    };

    const onUp = () => {
      setDragging(false);
      target.removeEventListener('pointermove', onMove);
      target.removeEventListener('pointerup', onUp);
      target.removeEventListener('pointercancel', onUp);
    };

    target.addEventListener('pointermove', onMove);
    target.addEventListener('pointerup', onUp);
    target.addEventListener('pointercancel', onUp);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const step = e.shiftKey ? 32 : 12;
    if (direction === 'horizontal') {
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        onDelta(-step);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        onDelta(step);
      }
    } else {
      if (e.key === 'ArrowUp') {
        e.preventDefault();
        onDelta(-step);
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        onDelta(step);
      }
    }
  };

  return (
    <div
      role="separator"
      tabIndex={0}
      aria-orientation={direction === 'horizontal' ? 'vertical' : 'horizontal'}
      aria-label={label}
      onPointerDown={handlePointerDown}
      onKeyDown={handleKeyDown}
      className={`group flex items-center justify-center shrink-0 touch-none focus-visible:outline-none ${
        direction === 'horizontal'
          ? 'w-3 cursor-col-resize hidden lg:flex'
          : 'h-3 cursor-row-resize w-full'
      }`}
    >
      <div
        className={`rounded-full transition-colors ${
          direction === 'horizontal' ? 'w-1 h-16' : 'h-1 w-16'
        } ${
          dragging
            ? 'bg-[var(--draco-brand)]'
            : 'bg-slate-400/35 dark:bg-slate-600/50 group-hover:bg-[var(--draco-brand)]/75 group-focus-visible:bg-[var(--draco-brand)]'
        }`}
      />
    </div>
  );
}
