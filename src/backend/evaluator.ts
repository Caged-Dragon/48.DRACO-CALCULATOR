import { diagnoseExpression, diagnoseExpressionStructure } from './diagnostics';
import {
  AngleUnit,
  EvaluationResult,
  NumberBase,
  ProgrammerRepresentation,
  UNIT_CATEGORIES,
  UnitCategoryId,
  WordSize,
} from './types';

type TokenType = 'number' | 'identifier' | 'operator' | 'lparen' | 'rparen' | 'comma';

interface Token {
  type: TokenType;
  value: string;
}

const CONSTANTS: Record<string, number> = {
  pi: Math.PI,
  e: Math.E,
  phi: (1 + Math.sqrt(5)) / 2,
  c: 299792458,
  g: 9.80665,
};

function toRadians(value: number, unit: AngleUnit): number {
  if (unit === 'DEG') return (value * Math.PI) / 180;
  if (unit === 'GRAD') return (value * Math.PI) / 200;
  return value;
}

function fromRadians(value: number, unit: AngleUnit): number {
  if (unit === 'DEG') return (value * 180) / Math.PI;
  if (unit === 'GRAD') return (value * 200) / Math.PI;
  return value;
}

function factorial(n: number): number {
  if (!Number.isFinite(n) || n < 0) {
    throw new Error('Factorial requires a non-negative integer');
  }
  if (Math.floor(n) !== n) {
    throw new Error('Factorial requires an integer');
  }
  if (n > 170) {
    throw new Error('Value overflow');
  }
  let acc = 1;
  for (let i = 2; i <= n; i += 1) {
    acc *= i;
  }
  return acc;
}

/** Normalizes human-friendly math symbols into parser tokens. */
export function normalizeExpression(raw: string): string {
  return raw
    .replace(/\u00d7/g, '*')
    .replace(/\u00f7/g, '/')
    .replace(/\u2212/g, '-')
    .replace(/\u2013/g, '-')
    .replace(/\u03c0/g, 'pi')
    .replace(/\u03c6/g, 'phi')
    .replace(/\u221a/g, 'sqrt')
    .replace(/\u221b/g, 'cbrt')
    .replace(/,/g, '')
    .trim();
}

function tokenize(input: string, variables?: Record<string, number>): Token[] {
  const src = normalizeExpression(input);
  const rawTokens: Token[] = [];
  let i = 0;

  while (i < src.length) {
    const ch = src[i];

    if (/\s/.test(ch)) {
      i += 1;
      continue;
    }

    if (/[0-9.]/.test(ch)) {
      let numStr = '';
      let dotCount = 0;
      while (i < src.length && /[0-9.]/.test(src[i])) {
        if (src[i] === '.') {
          dotCount += 1;
          if (dotCount > 1) {
            throw new Error('Invalid number format');
          }
        }
        numStr += src[i];
        i += 1;
      }
      // Scientific notation e.g. 1.5E-4 or 2e10
      if (i < src.length && (src[i] === 'E' || (src[i] === 'e' && /[0-9+\-]/.test(src[i + 1] ?? '')))) {
        const next = src[i + 1];
        if (next === '+' || next === '-' || /[0-9]/.test(next ?? '')) {
          numStr += src[i];
          i += 1;
          if (src[i] === '+' || src[i] === '-') {
            numStr += src[i];
            i += 1;
          }
          let expDigits = '';
          while (i < src.length && /[0-9]/.test(src[i])) {
            expDigits += src[i];
            i += 1;
          }
          if (!expDigits) {
            throw new Error('Invalid exponent');
          }
          numStr += expDigits;
        }
      }
      rawTokens.push({ type: 'number', value: numStr });
      continue;
    }

    if (/[a-zA-Z_]/.test(ch)) {
      let id = '';
      while (i < src.length && /[a-zA-Z0-9_]/.test(src[i])) {
        id += src[i];
        i += 1;
      }
      rawTokens.push({ type: 'identifier', value: id.toLowerCase() });
      continue;
    }

    if (ch === '(') {
      rawTokens.push({ type: 'lparen', value: ch });
      i += 1;
      continue;
    }

    if (ch === ')') {
      rawTokens.push({ type: 'rparen', value: ch });
      i += 1;
      continue;
    }

    if (ch === ',') {
      rawTokens.push({ type: 'comma', value: ch });
      i += 1;
      continue;
    }

    if ('+-*/^%!'.includes(ch)) {
      rawTokens.push({ type: 'operator', value: ch });
      i += 1;
      continue;
    }

    throw new Error(`Unsupported symbol "${ch}"`);
  }

  // Insert implicit multiplication tokens (e.g. 2pi, 2(3+4), )(, )2, pi(2))
  const tokens: Token[] = [];
  for (let idx = 0; idx < rawTokens.length; idx += 1) {
    const cur = rawTokens[idx];
    const prev = tokens[tokens.length - 1];

    if (prev) {
      const prevIsValue =
        prev.type === 'number' ||
        prev.type === 'rparen' ||
        (prev.type === 'operator' && (prev.value === '!' || prev.value === '%')) ||
        (prev.type === 'identifier' &&
          (prev.value in CONSTANTS || (variables != null && prev.value in variables)));

      const curStartsValue =
        cur.type === 'lparen' || cur.type === 'identifier' || cur.type === 'number';

      if (prevIsValue && curStartsValue) {
        tokens.push({ type: 'operator', value: '*' });
      }
    }

    tokens.push(cur);
  }

  return tokens;
}

function callFunction(name: string, args: number[], angleUnit: AngleUnit): number {
  const x = args[0];
  switch (name) {
    case 'sin':
      return Math.sin(toRadians(x, angleUnit));
    case 'cos':
      return Math.cos(toRadians(x, angleUnit));
    case 'tan': {
      const rad = toRadians(x, angleUnit);
      if (Math.abs(Math.cos(rad)) < 1e-14) {
        throw new Error('Undefined (tan asymptote)');
      }
      return Math.tan(rad);
    }
    case 'asin':
      if (x < -1 || x > 1) throw new Error('Domain error: asin expects [-1, 1]');
      return fromRadians(Math.asin(x), angleUnit);
    case 'acos':
      if (x < -1 || x > 1) throw new Error('Domain error: acos expects [-1, 1]');
      return fromRadians(Math.acos(x), angleUnit);
    case 'atan':
      return fromRadians(Math.atan(x), angleUnit);
    case 'sinh':
      return Math.sinh(x);
    case 'cosh':
      return Math.cosh(x);
    case 'tanh':
      return Math.tanh(x);
    case 'sqrt':
      if (x < 0) throw new Error('Cannot take square root of negative');
      return Math.sqrt(x);
    case 'cbrt':
      return Math.cbrt(x);
    case 'abs':
      return Math.abs(x);
    case 'ln':
      if (x <= 0) throw new Error('Logarithm requires positive input');
      return Math.log(x);
    case 'log':
      if (x <= 0) throw new Error('Logarithm requires positive input');
      return Math.log10(x);
    case 'log2':
      if (x <= 0) throw new Error('Logarithm requires positive input');
      return Math.log2(x);
    case 'exp':
      return Math.exp(x);
    case 'floor':
      return Math.floor(x);
    case 'ceil':
      return Math.ceil(x);
    case 'round':
      return Math.round(x);
    case 'fact':
      return factorial(x);
    case 'pow':
      return Math.pow(args[0], args[1] ?? 2);
    default:
      throw new Error(`Unknown function "${name}"`);
  }
}

export function formatNumber(value: number, maxDecimals = 10): string {
  if (!Number.isFinite(value)) {
    return Number.isNaN(value) ? 'Error' : value > 0 ? '∞' : '-∞';
  }

  // Eliminate IEEE-754 near-zero noise
  const abs = Math.abs(value);
  if (abs === 0) return '0';
  if (abs < 1e-13) return '0';

  if (abs >= 1e12 || (abs > 0 && abs < 1e-7)) {
    const exp = value.toExponential(6);
    return exp.replace(/\.?0+e/, 'e');
  }

  const rounded = Number(value.toPrecision(12));
  const fixed = rounded.toFixed(maxDecimals).replace(/\.?0+$/, '');
  const [intPart, decPart] = fixed.split('.');
  const formattedInt = intPart.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  return decPart ? `${formattedInt}.${decPart}` : formattedInt;
}

/**
 * Smart formatter for unit converter readouts so very small equivalents
 * (e.g. 25 J → kWh = 6.9444e-6) never round down to a misleading "0".
 */
export function formatConverterNumber(value: number, maxDecimals = 4): string {
  if (!Number.isFinite(value)) {
    return Number.isNaN(value) ? '—' : value > 0 ? '∞' : '-∞';
  }
  const abs = Math.abs(value);
  if (abs === 0) return '0';
  if (abs < 10 ** -maxDecimals) {
    return value.toExponential(4).replace(/\.?0+e/, 'e');
  }
  if (abs >= 1e12) {
    return value.toExponential(4).replace(/\.?0+e/, 'e');
  }
  return formatNumber(value, maxDecimals);
}

/**
 * Pure recursive-descent expression evaluator (no eval / Function).
 * Shared directly by Windows, Android, and Web frontends.
 */
export function evaluateExpression(
  raw: string,
  angleUnit: AngleUnit = 'DEG',
  variables?: Record<string, number>,
): EvaluationResult {
  const trimmed = raw.trim();
  if (!trimmed) {
    return { ok: true, value: 0, formatted: '0' };
  }

  const preCheck = diagnoseExpressionStructure(trimmed, variables ? Object.keys(variables) : []);
  if (preCheck) {
    return {
      ok: false,
      formatted: '',
      error: preCheck.title,
      diagnostic: preCheck,
    };
  }

  try {
    const tokens = tokenize(trimmed, variables);
    if (tokens.length === 0) {
      return { ok: true, value: 0, formatted: '0' };
    }

    let pos = 0;

    const peek = (): Token | undefined => tokens[pos];
    const consume = (): Token => tokens[pos++];

    const parseAddSub = (): number => {
      let left = parseMulDiv();
      while (peek()?.type === 'operator' && (peek()?.value === '+' || peek()?.value === '-')) {
        const op = consume().value;
        const right = parseMulDiv();
        left = op === '+' ? left + right : left - right;
      }
      return left;
    };

    const parseMulDiv = (): number => {
      let left = parseUnary();
      while (peek()?.type === 'operator' && (peek()?.value === '*' || peek()?.value === '/')) {
        const op = consume().value;
        const right = parseUnary();
        if (op === '/') {
          if (right === 0) throw new Error('Cannot divide by zero');
          left /= right;
        } else {
          left *= right;
        }
      }
      return left;
    };

    const parseUnary = (): number => {
      if (peek()?.type === 'operator' && peek()?.value === '+') {
        consume();
        return parseUnary();
      }
      if (peek()?.type === 'operator' && peek()?.value === '-') {
        consume();
        return -parseUnary();
      }
      return parsePower();
    };

    const parsePower = (): number => {
      const base = parsePostfix();
      if (peek()?.type === 'operator' && peek()?.value === '^') {
        consume();
        const exponent = parseUnary();
        return Math.pow(base, exponent);
      }
      return base;
    };

    const parsePostfix = (): number => {
      let value = parsePrimary();
      while (peek()?.type === 'operator' && (peek()?.value === '!' || peek()?.value === '%')) {
        const op = consume().value;
        value = op === '!' ? factorial(value) : value / 100;
      }
      return value;
    };

    const parsePrimary = (): number => {
      const tok = peek();
      if (!tok) {
        throw new Error('Incomplete expression');
      }

      if (tok.type === 'number') {
        consume();
        const num = Number(tok.value);
        if (Number.isNaN(num)) throw new Error('Invalid number');
        return num;
      }

      if (tok.type === 'identifier') {
        consume();
        if (peek()?.type === 'lparen') {
          consume(); // '('
          const args: number[] = [];
          if (peek()?.type !== 'rparen') {
            args.push(parseAddSub());
            while (peek()?.type === 'comma') {
              consume();
              args.push(parseAddSub());
            }
          }
          if (peek()?.type !== 'rparen') {
            throw new Error('Missing closing parenthesis');
          }
          consume();
          return callFunction(tok.value, args, angleUnit);
        }
        if (variables && tok.value in variables) {
          return variables[tok.value];
        }
        if (tok.value in CONSTANTS) {
          return CONSTANTS[tok.value];
        }
        throw new Error(`Unknown identifier "${tok.value}"`);
      }

      if (tok.type === 'lparen') {
        consume();
        const inner = parseAddSub();
        if (peek()?.type !== 'rparen') {
          throw new Error('Missing closing parenthesis');
        }
        consume();
        return inner;
      }

      throw new Error(`Unexpected token "${tok.value}"`);
    };

    const value = parseAddSub();
    if (pos < tokens.length) {
      throw new Error(`Unexpected "${tokens[pos].value}"`);
    }
    if (!Number.isFinite(value)) {
      throw new Error('Result is undefined');
    }

    return { ok: true, value, formatted: formatNumber(value) };
  } catch (err) {
    const rawMsg = err instanceof Error ? err.message : 'Syntax error';
    const diagnostic = diagnoseExpression(
      trimmed,
      angleUnit,
      rawMsg,
      variables ? Object.keys(variables) : [],
    );
    return {
      ok: false,
      formatted: '',
      error: diagnostic?.title ?? rawMsg,
      diagnostic: diagnostic ?? undefined,
    };
  }
}

export function maskToWordSize(value: number, wordSize: WordSize): number {
  const int = Math.trunc(value);
  if (wordSize === 8) return (int << 24) >> 24;
  if (wordSize === 16) return (int << 16) >> 16;
  return int | 0;
}

export function formatProgrammerValue(raw: number, wordSize: WordSize): ProgrammerRepresentation {
  const signed = maskToWordSize(raw, wordSize);
  const mask = wordSize === 8 ? 0xff : wordSize === 16 ? 0xffff : 0xffffffff;
  const unsigned = (signed & mask) >>> 0;

  const binRaw = unsigned.toString(2).padStart(wordSize, '0');
  const binaryGrouped = binRaw.replace(/(.{4})/g, '$1 ').trim();

  return {
    value: signed,
    hex: unsigned.toString(16).toUpperCase(),
    dec: signed.toString(10),
    oct: unsigned.toString(8),
    bin: unsigned.toString(2),
    binaryGrouped,
  };
}

export function parseProgrammerInput(input: string, base: NumberBase, wordSize: WordSize): number {
  const cleaned = input.replace(/\s+/g, '');
  if (!cleaned || cleaned === '-') return 0;
  const radix = base === 'HEX' ? 16 : base === 'OCT' ? 8 : base === 'BIN' ? 2 : 10;
  const parsed = Number.parseInt(cleaned, radix);
  if (Number.isNaN(parsed)) return 0;
  return maskToWordSize(parsed, wordSize);
}

export function applyBitwiseOp(
  a: number,
  b: number,
  op: 'AND' | 'OR' | 'XOR' | 'LSH' | 'RSH' | 'NOT',
  wordSize: WordSize,
): number {
  switch (op) {
    case 'AND':
      return maskToWordSize(a & b, wordSize);
    case 'OR':
      return maskToWordSize(a | b, wordSize);
    case 'XOR':
      return maskToWordSize(a ^ b, wordSize);
    case 'LSH':
      return maskToWordSize(a << (b & 31), wordSize);
    case 'RSH':
      return maskToWordSize(a >> (b & 31), wordSize);
    case 'NOT':
      return maskToWordSize(~a, wordSize);
  }
}

export function convertUnit(
  amount: number,
  categoryId: UnitCategoryId,
  fromUnitId: string,
  toUnitId: string,
): number {
  if (!Number.isFinite(amount)) return 0;
  if (fromUnitId === toUnitId) return amount;

  if (categoryId === 'temperature') {
    let celsius = amount;
    if (fromUnitId === 'f') celsius = ((amount - 32) * 5) / 9;
    else if (fromUnitId === 'k') celsius = amount - 273.15;
    else if (fromUnitId === 'r') celsius = ((amount - 491.67) * 5) / 9;

    if (toUnitId === 'f') return (celsius * 9) / 5 + 32;
    if (toUnitId === 'k') return celsius + 273.15;
    if (toUnitId === 'r') return ((celsius + 273.15) * 9) / 5;
    return celsius;
  }

  const category = UNIT_CATEGORIES.find((c) => c.id === categoryId);
  if (!category) return amount;
  const fromUnit = category.units.find((u) => u.id === fromUnitId);
  const toUnit = category.units.find((u) => u.id === toUnitId);
  if (!fromUnit?.toBase || !toUnit?.toBase) return amount;

  const baseValue = amount * fromUnit.toBase;
  return baseValue / toUnit.toBase;
}
