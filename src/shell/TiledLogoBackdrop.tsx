import { useMemo } from 'react';
import { ThemeFamily } from '../backend/preferences';

interface TiledLogoBackdropProps {
  themeFamily: ThemeFamily;
  dark: boolean;
}

/**
 * Condition 12: Tile the official Draco emblem across the fixed viewport.
 * Identical tile geometry, scale, and spacing across Classic & DRACO themes
 * and Light & Dark modes. Cached as a lightweight SVG data URI background.
 */
export function TiledLogoBackdrop({ themeFamily, dark }: TiledLogoBackdropProps) {
  const tileUrl = useMemo(() => {
    const stroke =
      themeFamily === 'draco'
        ? dark
          ? '%23F97316'
          : '%23C2410C'
        : dark
          ? '%2394A3B8'
          : '%23475569';
    const opacity = themeFamily === 'draco' ? (dark ? '0.09' : '0.07') : dark ? '0.06' : '0.055';

    // Faceted geometric dragon crest matching /src/assets/images/draco_official_logo
    const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='120' height='120' viewBox='0 0 120 120'>
      <g transform='translate(28,28) rotate(-14 32 32)' fill='none' stroke='${stroke}' stroke-opacity='${opacity}' stroke-width='2' stroke-linejoin='round'>
        <polygon points='32,6 46,18 54,10 52,28 58,40 44,56 30,58 18,46 10,36 20,26 16,14'/>
        <polyline points='20,26 32,32 46,18'/>
        <polyline points='32,32 30,58'/>
        <polyline points='18,46 32,42 52,28'/>
        <circle cx='28' cy='25' r='2' fill='${stroke}' fill-opacity='${opacity}'/>
      </g>
    </svg>`;
    return `url("data:image/svg+xml;utf8,${svg.replace(/\n\s*/g, ' ')}")`;
  }, [themeFamily, dark]);

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 pointer-events-none select-none z-0"
      style={{
        backgroundImage: tileUrl,
        backgroundRepeat: 'repeat',
        backgroundSize: '120px 120px',
      }}
    />
  );
}
