import {
  derivativeDataKey,
  GraphEquation,
  GraphViewport,
  roundCoord,
  sampleEquations,
} from '../backend/graphEngine';
import { AngleUnit } from '../backend/types';

function resolvePlotColor(color: string, dark: boolean): string {
  if (dark && color === '#C2410C') return '#F97316';
  return color;
}

function niceTickStep(span: number, targetTicks: number): number {
  const rough = Math.abs(span) / Math.max(2, targetTicks);
  const mag = Math.pow(10, Math.floor(Math.log10(rough)));
  const norm = rough / mag;
  if (norm < 1.5) return 1 * mag;
  if (norm < 3) return 2 * mag;
  if (norm < 7) return 5 * mag;
  return 10 * mag;
}

function formatTick(val: number): string {
  if (!Number.isFinite(val)) return '';
  if (Math.abs(val) < 1e-10) return '0';
  if (Math.abs(val) >= 10000 || Math.abs(val) < 0.01) {
    return val.toExponential(1);
  }
  return String(roundCoord(val, 2));
}

export interface GraphExportOptions {
  equations: GraphEquation[];
  viewport: GraphViewport;
  angleUnit: AngleUnit;
  activeDerivativeId: string | null;
  dark: boolean;
  isTamil: boolean;
  width?: number;
  height?: number;
}

/**
 * Renders the current graphing viewport at high resolution (default 2400×1500)
 * onto an offscreen HTML canvas and returns a PNG Blob.
 */
export async function renderGraphSnapshotBlob({
  equations,
  viewport,
  angleUnit,
  activeDerivativeId,
  dark,
  isTamil,
  width = 2400,
  height = 1500,
}: GraphExportOptions): Promise<Blob> {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Could not initialize 2D canvas context for PNG export.');
  }

  const visibleEquations = equations.filter((eq) => eq.visible && eq.expression.trim().length > 0);
  const sampled = sampleEquations(equations, viewport, angleUnit, 1200, activeDerivativeId);

  // Palette matching active Light / Dark mode
  const bg = dark ? '#0D1117' : '#F8FAFC';
  const cardBg = dark ? '#141923' : '#FFFFFF';
  const border = dark ? 'rgba(148, 163, 184, 0.22)' : 'rgba(15, 23, 42, 0.14)';
  const gridColor = dark ? 'rgba(148, 163, 184, 0.16)' : 'rgba(15, 23, 42, 0.09)';
  const axisColor = dark ? 'rgba(226, 232, 240, 0.65)' : 'rgba(15, 23, 42, 0.55)';
  const textPrimary = dark ? '#F8FAFC' : '#0F172A';
  const textMuted = dark ? '#94A3B8' : '#475569';
  const brand = dark ? '#F97316' : '#C2410C';

  // Full background
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, width, height);

  // Header metadata
  const padX = 88;
  const headerH = 112;
  const legendRows = Math.max(1, Math.ceil((visibleEquations.length + (activeDerivativeId ? 1 : 0)) / 3));
  const footerH = 72 + legendRows * 42;

  // Title
  ctx.fillStyle = brand;
  ctx.beginPath();
  ctx.arc(padX + 12, 54, 10, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = textPrimary;
  ctx.font = '700 34px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';
  ctx.fillText(
    isTamil ? 'டிராகோ கணிப்பான் — வரைபடம்' : 'Draco Calculator — Graphing Snapshot',
    padX + 36,
    54,
  );

  // Right header domain summary
  const domainLabel = `x ∈ [${roundCoord(viewport.xMin, 2)}, ${roundCoord(viewport.xMax, 2)}]   y ∈ [${roundCoord(viewport.yMin, 2)}, ${roundCoord(viewport.yMax, 2)}]   ${angleUnit}`;
  ctx.fillStyle = textMuted;
  ctx.font = '500 22px "JetBrains Mono", ui-monospace, monospace';
  ctx.textAlign = 'right';
  ctx.fillText(domainLabel, width - padX, 54);

  // Plot card frame
  const plotX = padX;
  const plotY = headerH;
  const plotW = width - padX * 2;
  const plotH = height - headerH - footerH;

  ctx.fillStyle = cardBg;
  ctx.strokeStyle = border;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(plotX, plotY, plotW, plotH, 24);
  ctx.fill();
  ctx.stroke();

  const innerPadL = 96;
  const innerPadR = 44;
  const innerPadT = 40;
  const innerPadB = 64;
  const gx = plotX + innerPadL;
  const gy = plotY + innerPadT;
  const gw = plotW - innerPadL - innerPadR;
  const gh = plotH - innerPadT - innerPadB;

  const toScreenX = (x: number) => gx + ((x - viewport.xMin) / (viewport.xMax - viewport.xMin)) * gw;
  const toScreenY = (y: number) => gy + (1 - (y - viewport.yMin) / (viewport.yMax - viewport.yMin)) * gh;

  // Grid lines & ticks
  const xStep = niceTickStep(viewport.xMax - viewport.xMin, 10);
  const yStep = niceTickStep(viewport.yMax - viewport.yMin, 8);

  ctx.save();
  ctx.beginPath();
  ctx.rect(gx, gy, gw, gh);
  ctx.clip();

  ctx.strokeStyle = gridColor;
  ctx.lineWidth = 1.5;
  ctx.setLineDash([6, 6]);
  for (let x = Math.ceil(viewport.xMin / xStep) * xStep; x <= viewport.xMax; x += xStep) {
    const sx = toScreenX(x);
    ctx.beginPath();
    ctx.moveTo(sx, gy);
    ctx.lineTo(sx, gy + gh);
    ctx.stroke();
  }
  for (let y = Math.ceil(viewport.yMin / yStep) * yStep; y <= viewport.yMax; y += yStep) {
    const sy = toScreenY(y);
    ctx.beginPath();
    ctx.moveTo(gx, sy);
    ctx.lineTo(gx + gw, sy);
    ctx.stroke();
  }
  ctx.setLineDash([]);

  // Primary axes (x = 0, y = 0)
  ctx.strokeStyle = axisColor;
  ctx.lineWidth = 2.5;
  if (viewport.xMin <= 0 && viewport.xMax >= 0) {
    const sx = toScreenX(0);
    ctx.beginPath();
    ctx.moveTo(sx, gy);
    ctx.lineTo(sx, gy + gh);
    ctx.stroke();
  }
  if (viewport.yMin <= 0 && viewport.yMax >= 0) {
    const sy = toScreenY(0);
    ctx.beginPath();
    ctx.moveTo(gx, sy);
    ctx.lineTo(gx + gw, sy);
    ctx.stroke();
  }

  // Curves
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  for (const eq of visibleEquations) {
    ctx.strokeStyle = resolvePlotColor(eq.color, dark);
    ctx.lineWidth = 4.5;
    ctx.setLineDash([]);
    ctx.beginPath();
    let drawing = false;
    for (const pt of sampled.data) {
      const yVal = pt[eq.id];
      if (yVal === null || yVal === undefined || !Number.isFinite(yVal)) {
        drawing = false;
        continue;
      }
      const sx = toScreenX(pt.x);
      const sy = toScreenY(yVal);
      if (!drawing) {
        ctx.moveTo(sx, sy);
        drawing = true;
      } else {
        ctx.lineTo(sx, sy);
      }
    }
    ctx.stroke();
  }

  // Dashed derivative curve f'(x)
  if (activeDerivativeId) {
    const eq = equations.find((e) => e.id === activeDerivativeId);
    if (eq) {
      const dKey = derivativeDataKey(activeDerivativeId);
      ctx.strokeStyle = resolvePlotColor(eq.color, dark);
      ctx.lineWidth = 3.5;
      ctx.globalAlpha = 0.88;
      ctx.setLineDash([14, 10]);
      ctx.beginPath();
      let drawing = false;
      for (const pt of sampled.data) {
        const yVal = pt[dKey];
        if (yVal === null || yVal === undefined || !Number.isFinite(yVal)) {
          drawing = false;
          continue;
        }
        const sx = toScreenX(pt.x);
        const sy = toScreenY(yVal);
        if (!drawing) {
          ctx.moveTo(sx, sy);
          drawing = true;
        } else {
          ctx.lineTo(sx, sy);
        }
      }
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.globalAlpha = 1;
    }
  }
  ctx.restore();

  // Plot border box
  ctx.strokeStyle = border;
  ctx.lineWidth = 2;
  ctx.strokeRect(gx, gy, gw, gh);

  // Tick labels
  ctx.fillStyle = textMuted;
  ctx.font = '500 20px "JetBrains Mono", ui-monospace, monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';
  for (let x = Math.ceil(viewport.xMin / xStep) * xStep; x <= viewport.xMax; x += xStep) {
    const sx = toScreenX(x);
    ctx.fillText(formatTick(x), sx, gy + gh + 14);
  }
  ctx.textAlign = 'right';
  ctx.textBaseline = 'middle';
  for (let y = Math.ceil(viewport.yMin / yStep) * yStep; y <= viewport.yMax; y += yStep) {
    const sy = toScreenY(y);
    ctx.fillText(formatTick(y), gx - 16, sy);
  }

  // Legend below plot
  const legendItems: Array<{ label: string; color: string; dashed?: boolean }> = visibleEquations.map(
    (eq) => {
      const idx = equations.findIndex((item) => item.id === eq.id);
      return {
        label: `f${idx + 1}(x) = ${eq.expression}`,
        color: resolvePlotColor(eq.color, dark),
      };
    },
  );
  if (activeDerivativeId) {
    const idx = equations.findIndex((item) => item.id === activeDerivativeId);
    const eq = equations[idx];
    if (eq) {
      legendItems.push({
        label: `f${idx + 1}'(x) (${isTamil ? 'வகைக்கெழு' : 'derivative'})`,
        color: resolvePlotColor(eq.color, dark),
        dashed: true,
      });
    }
  }

  const colW = (width - padX * 2) / 3;
  const legendStartY = plotY + plotH + 40;
  ctx.font = '600 24px "JetBrains Mono", ui-monospace, monospace';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';

  legendItems.forEach((item, i) => {
    const col = i % 3;
    const row = Math.floor(i / 3);
    const lx = padX + col * colW;
    const ly = legendStartY + row * 42;

    if (item.dashed) {
      ctx.strokeStyle = item.color;
      ctx.lineWidth = 4;
      ctx.setLineDash([8, 6]);
      ctx.beginPath();
      ctx.moveTo(lx, ly);
      ctx.lineTo(lx + 36, ly);
      ctx.stroke();
      ctx.setLineDash([]);
    } else {
      ctx.fillStyle = item.color;
      ctx.beginPath();
      ctx.roundRect(lx, ly - 5, 34, 10, 5);
      ctx.fill();
    }

    ctx.fillStyle = textPrimary;
    const truncated = item.label.length > 36 ? `${item.label.slice(0, 35)}…` : item.label;
    ctx.fillText(truncated, lx + 48, ly);
  });

  // Timestamp footer
  ctx.fillStyle = textMuted;
  ctx.font = '500 18px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText(
    `${width}×${height} PNG · ${new Date().toISOString().slice(0, 16).replace('T', ' ')} UTC`,
    width - padX,
    height - 26,
  );

  return await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (blob) resolve(blob);
        else reject(new Error('Failed to encode graph PNG snapshot.'));
      },
      'image/png',
      1.0,
    );
  });
}

export async function downloadGraphSnapshotPng(options: GraphExportOptions): Promise<string> {
  const blob = await renderGraphSnapshotBlob(options);
  const url = URL.createObjectURL(blob);
  const stamp = new Date().toISOString().replace(/[:T]/g, '-').slice(0, 19);
  const filename = `draco-graph-${stamp}.png`;
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  return filename;
}
