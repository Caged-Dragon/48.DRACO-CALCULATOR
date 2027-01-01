import { DiagnosticCode, ExpressionDiagnostic } from './diagnostics';
import { evaluateExpression } from './evaluator';
import { AngleUnit } from './types';

const SYNTAX_ERROR_CODES = new Set<DiagnosticCode>([
  'UNMATCHED_OPEN_PAREN',
  'UNMATCHED_CLOSE_PAREN',
  'EMPTY_PARENS',
  'TRAILING_OPERATOR',
  'LEADING_OPERATOR',
  'DUPLICATE_OPERATOR',
  'INVALID_DECIMAL',
  'INVALID_EXPONENT',
  'UNKNOWN_FUNCTION',
  'UNKNOWN_SYMBOL',
  'UNSUPPORTED_CHAR',
  'MISSING_OPERAND',
  'SYNTAX_ERROR',
]);

export interface GraphEquation {
  id: string;
  expression: string;
  color: string;
  visible: boolean;
}

export interface GraphViewport {
  xMin: number;
  xMax: number;
  yMin: number;
  yMax: number;
}

export interface GraphSamplePoint {
  x: number;
  [equationId: string]: number | null;
}

export interface EquationStatus {
  ok: boolean;
  error?: string;
  diagnostic?: ExpressionDiagnostic;
  validPoints: number;
}

export interface GraphSampleResult {
  data: GraphSamplePoint[];
  statuses: Record<string, EquationStatus>;
}

export const GRAPH_COLORS = [
  '#C2410C', // Ember Orange (Draco Brand)
  '#0284C7', // Ocean Blue
  '#059669', // Emerald Green
  '#7C3AED', // Violet
  '#DB2777', // Rose
  '#CA8A04', // Amber
];

export const DEFAULT_VIEWPORT: GraphViewport = {
  xMin: -10,
  xMax: 10,
  yMin: -6,
  yMax: 6,
};

export const GRAPH_PRESETS: Array<{ label: string; expression: string }> = [
  { label: 'sin(x)', expression: 'sin(x)' },
  { label: 'cos(x)', expression: 'cos(x)' },
  { label: 'x²', expression: 'x^2' },
  { label: 'x³ − 3x', expression: 'x^3 - 3x' },
  { label: '1 / x', expression: '1/x' },
  { label: '√x', expression: 'sqrt(x)' },
  { label: '|x|', expression: 'abs(x)' },
  { label: 'Bell', expression: '5 * exp(-x^2 / 4)' },
  { label: 'tan(x)', expression: 'tan(x)' },
  { label: 'ln(x)', expression: 'ln(x)' },
];

const MIN_SPAN = 1e-3;
const MAX_SPAN = 1e5;

/** Strips leading "y =" or "f(x) =" style prefixes so users can paste full equations. */
export function stripEquationPrefix(raw: string): string {
  const trimmed = raw.trim();
  const match = trimmed.match(/^(?:[a-zA-Z]\s*\(\s*x\s*\)|[a-zA-Z])\s*=\s*(.+)$/);
  return match ? match[1].trim() : trimmed;
}

/** Normalizes viewport bounds so min < max and spans stay numerically safe. */
export function normalizeViewport(vp: GraphViewport): GraphViewport {
  let { xMin, xMax, yMin, yMax } = vp;
  if (!Number.isFinite(xMin) || !Number.isFinite(xMax) || xMax <= xMin) {
    xMin = DEFAULT_VIEWPORT.xMin;
    xMax = DEFAULT_VIEWPORT.xMax;
  }
  if (!Number.isFinite(yMin) || !Number.isFinite(yMax) || yMax <= yMin) {
    yMin = DEFAULT_VIEWPORT.yMin;
    yMax = DEFAULT_VIEWPORT.yMax;
  }
  return { xMin, xMax, yMin, yMax };
}

/** Rounds a floating point coordinate cleanly for chart axes/tooltips. */
export function roundCoord(value: number, decimals = 4): number {
  const factor = 10 ** decimals;
  return Math.round(value * factor) / factor;
}

/** Key used in GraphSamplePoint rows for an equation's derivative series. */
export function derivativeDataKey(equationId: string): string {
  return `${equationId}__deriv`;
}

/** Computes f'(x) using central finite difference (O(h^2) accuracy). */
export function evaluateDerivative(
  rawExpression: string,
  x: number,
  angleUnit: AngleUnit = 'RAD',
): number | null {
  const cleaned = stripEquationPrefix(rawExpression);
  if (!cleaned || !Number.isFinite(x)) return null;

  const h = 1e-5 * Math.max(1, Math.abs(x));
  const plus = evaluateExpression(cleaned, angleUnit, { x: x + h });
  const minus = evaluateExpression(cleaned, angleUnit, { x: x - h });

  if (
    !plus.ok ||
    !minus.ok ||
    plus.value === undefined ||
    minus.value === undefined ||
    !Number.isFinite(plus.value) ||
    !Number.isFinite(minus.value)
  ) {
    return null;
  }

  const slope = (plus.value - minus.value) / (2 * h);
  if (!Number.isFinite(slope)) return null;
  return slope;
}

/** Samples one or more equations (and optional active derivative) over the viewport range, breaking lines cleanly at asymptotes. */
export function sampleEquations(
  equations: GraphEquation[],
  viewport: GraphViewport,
  angleUnit: AngleUnit = 'RAD',
  sampleCount = 240,
  activeDerivativeId?: string | null,
): GraphSampleResult {
  const vp = normalizeViewport(viewport);
  const count = Math.max(20, Math.min(800, Math.floor(sampleCount)));
  const xSpan = vp.xMax - vp.xMin;
  const ySpan = vp.yMax - vp.yMin;
  const maxAbsRender = Math.max(Math.abs(vp.yMin), Math.abs(vp.yMax)) + ySpan * 4;
  const jumpThreshold = ySpan * 3.5;

  const data: GraphSamplePoint[] = Array.from({ length: count + 1 }, (_, i) => ({
    x: roundCoord(vp.xMin + (xSpan * i) / count, 5),
  }));

  const statuses: Record<string, EquationStatus> = {};

  for (const eq of equations) {
    const cleaned = stripEquationPrefix(eq.expression);
    if (!cleaned) {
      statuses[eq.id] = { ok: true, validPoints: 0 };
      for (const row of data) row[eq.id] = null;
      continue;
    }

    if (!eq.visible) {
      statuses[eq.id] = { ok: true, validPoints: 0 };
      for (const row of data) row[eq.id] = null;
      continue;
    }

    let validPoints = 0;
    let lastError: string | undefined;
    let lastDiagnostic: ExpressionDiagnostic | undefined;
    let prevValue: number | null = null;
    let syntaxFailed = false;

    for (let i = 0; i <= count; i += 1) {
      const x = data[i].x;
      const res = evaluateExpression(cleaned, angleUnit, { x });

      if (!res.ok || res.value === undefined || !Number.isFinite(res.value)) {
        lastError = res.error;
        if (res.diagnostic && !lastDiagnostic) {
          lastDiagnostic = res.diagnostic;
        }
        if (res.diagnostic && SYNTAX_ERROR_CODES.has(res.diagnostic.code)) {
          syntaxFailed = true;
          lastDiagnostic = res.diagnostic;
        }
        data[i][eq.id] = null;
        prevValue = null;
        continue;
      }

      const y = res.value;
      if (Math.abs(y) > maxAbsRender) {
        data[i][eq.id] = null;
        prevValue = null;
        validPoints += 1;
        continue;
      }

      // Break vertical asymptotes (e.g. tan(x), 1/x) when sign flips with a massive jump
      if (prevValue !== null && Math.abs(y - prevValue) > jumpThreshold && y * prevValue < 0) {
        data[i][eq.id] = null;
        prevValue = y;
        validPoints += 1;
        continue;
      }

      data[i][eq.id] = roundCoord(y, 5);
      prevValue = y;
      validPoints += 1;
    }

    if (syntaxFailed || (validPoints === 0 && lastError)) {
      statuses[eq.id] = {
        ok: false,
        error: lastDiagnostic?.title ?? lastError ?? 'Invalid equation',
        diagnostic: lastDiagnostic,
        validPoints,
      };
    } else {
      statuses[eq.id] = { ok: true, validPoints };
    }

    // Sample derivative curve f'(x) when this equation is the active derivative target
    if (activeDerivativeId && eq.id === activeDerivativeId) {
      const dKey = derivativeDataKey(eq.id);
      if (!statuses[eq.id].ok) {
        for (const row of data) row[dKey] = null;
      } else {
        let prevDeriv: number | null = null;
        for (let i = 0; i <= count; i += 1) {
          const x = data[i].x;
          const slope = evaluateDerivative(cleaned, x, angleUnit);
          if (slope === null || Math.abs(slope) > maxAbsRender) {
            data[i][dKey] = null;
            prevDeriv = null;
            continue;
          }
          if (
            prevDeriv !== null &&
            Math.abs(slope - prevDeriv) > jumpThreshold &&
            slope * prevDeriv < 0
          ) {
            data[i][dKey] = null;
            prevDeriv = slope;
            continue;
          }
          data[i][dKey] = roundCoord(slope, 5);
          prevDeriv = slope;
        }
      }
    }
  }

  return { data, statuses };
}

/** Zooms the viewport around its center point (factor < 1 zooms in, > 1 zooms out). */
export function zoomViewport(viewport: GraphViewport, factor: number): GraphViewport {
  const vp = normalizeViewport(viewport);
  const safeFactor = Number.isFinite(factor) && factor > 0 ? factor : 1;

  const xCenter = (vp.xMin + vp.xMax) / 2;
  const yCenter = (vp.yMin + vp.yMax) / 2;
  const nextXHalf = Math.min(MAX_SPAN / 2, Math.max(MIN_SPAN / 2, ((vp.xMax - vp.xMin) / 2) * safeFactor));
  const nextYHalf = Math.min(MAX_SPAN / 2, Math.max(MIN_SPAN / 2, ((vp.yMax - vp.yMin) / 2) * safeFactor));

  return {
    xMin: roundCoord(xCenter - nextXHalf, 4),
    xMax: roundCoord(xCenter + nextXHalf, 4),
    yMin: roundCoord(yCenter - nextYHalf, 4),
    yMax: roundCoord(yCenter + nextYHalf, 4),
  };
}

/** Pans the viewport by fractions of its current width and height. */
export function panViewport(
  viewport: GraphViewport,
  dxFraction: number,
  dyFraction: number,
): GraphViewport {
  const vp = normalizeViewport(viewport);
  const dx = (vp.xMax - vp.xMin) * dxFraction;
  const dy = (vp.yMax - vp.yMin) * dyFraction;
  return {
    xMin: roundCoord(vp.xMin + dx, 4),
    xMax: roundCoord(vp.xMax + dx, 4),
    yMin: roundCoord(vp.yMin + dy, 4),
    yMax: roundCoord(vp.yMax + dy, 4),
  };
}

/** Computes a padded Y domain from currently plotted finite values (ignoring extreme outliers). */
export function computeAutoYDomain(
  data: GraphSamplePoint[],
  equations: GraphEquation[],
  activeDerivativeId?: string | null,
): [number, number] | null {
  const values: number[] = [];
  const activeIds = equations.filter((e) => e.visible).map((e) => e.id);
  if (activeDerivativeId && activeIds.includes(activeDerivativeId)) {
    activeIds.push(derivativeDataKey(activeDerivativeId));
  }
  for (const row of data) {
    for (const id of activeIds) {
      const val = row[id];
      if (typeof val === 'number' && Number.isFinite(val)) {
        values.push(val);
      }
    }
  }
  if (values.length === 0) return null;

  values.sort((a, b) => a - b);
  const lowIdx = Math.floor(values.length * 0.02);
  const highIdx = Math.min(values.length - 1, Math.ceil(values.length * 0.98));
  let yMin = values[lowIdx];
  let yMax = values[highIdx];

  if (yMin === yMax) {
    yMin -= 5;
    yMax += 5;
  } else {
    const pad = (yMax - yMin) * 0.15;
    yMin -= pad;
    yMax += pad;
  }

  return [roundCoord(yMin, 2), roundCoord(yMax, 2)];
}
