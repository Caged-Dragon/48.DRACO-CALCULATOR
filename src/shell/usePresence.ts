import { useEffect, useState } from 'react';

/**
 * Keeps an element mounted briefly while closing so exit fade-out animations
 * complete smoothly before unmounting.
 */
export function usePresence(open: boolean, durationMs = 200): {
  mounted: boolean;
  state: 'enter' | 'exit';
} {
  const [mounted, setMounted] = useState(open);

  useEffect(() => {
    if (open) {
      setMounted(true);
      return;
    }
    const timer = window.setTimeout(() => {
      setMounted(false);
    }, durationMs);
    return () => window.clearTimeout(timer);
  }, [open, durationMs]);

  return {
    mounted: open || mounted,
    state: open ? 'enter' : 'exit',
  };
}
