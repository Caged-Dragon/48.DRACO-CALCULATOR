import { diagnoseExpression, ExpressionDiagnostic } from './diagnostics';
import {
  applyBitwiseOp,
  evaluateExpression,
  formatNumber,
  formatProgrammerValue,
  maskToWordSize,
  parseProgrammerInput,
} from './evaluator';
import {
  AngleUnit,
  CalcMode,
  DracoBackendSnapshot,
  HistoryEntry,
  NumberBase,
  PlatformId,
  ProgrammerRepresentation,
  WordSize,
} from './types';

const STORAGE_KEY_HISTORY = 'draco_calculator_history_v1';
const STORAGE_KEY_MEMORY = 'draco_calculator_memory_v1';
const MAX_HISTORY_ITEMS = 60;

type Listener = (snapshot: DracoBackendSnapshot) => void;

/**
 * Shared Draco Calculator Backend Engine.
 * Mirrors lib/backend/draco_engine.dart in the Flutter blueprint.
 * Windows, Android, and Web frontends remain completely isolated from one
 * another and talk only to this shared service API.
 */
export class DracoBackendEngine {
  private expression = '';
  private result = '0';
  private livePreview = '';
  private error: string | null = null;
  private errorDetail: ExpressionDiagnostic | null = null;
  private justEvaluated = false;
  private angleUnit: AngleUnit = 'DEG';
  private memory = 0;
  private history: HistoryEntry[] = [];
  private wordSize: WordSize = 32;
  private activeBase: NumberBase = 'DEC';
  private programmerValue = 0;
  private listeners = new Set<Listener>();

  constructor() {
    this.hydrate();
  }

  private hydrate(): void {
    try {
      const savedHistory = localStorage.getItem(STORAGE_KEY_HISTORY);
      if (savedHistory) {
        const parsed = JSON.parse(savedHistory);
        if (Array.isArray(parsed)) {
          this.history = parsed.slice(0, MAX_HISTORY_ITEMS);
        }
      }
      const savedMemory = localStorage.getItem(STORAGE_KEY_MEMORY);
      if (savedMemory) {
        const num = Number(savedMemory);
        if (Number.isFinite(num)) this.memory = num;
      }
    } catch {
      // Ignore storage restrictions
    }
  }

  private persist(): void {
    try {
      localStorage.setItem(STORAGE_KEY_HISTORY, JSON.stringify(this.history));
      localStorage.setItem(STORAGE_KEY_MEMORY, String(this.memory));
    } catch {
      // Ignore storage restrictions
    }
  }

  public getSnapshot(): DracoBackendSnapshot {
    return {
      expression: this.expression,
      result: this.result,
      livePreview: this.livePreview,
      error: this.error,
      errorDetail: this.errorDetail,
      justEvaluated: this.justEvaluated,
      angleUnit: this.angleUnit,
      memory: this.memory,
      hasMemory: this.memory !== 0,
      history: this.history,
      wordSize: this.wordSize,
      activeBase: this.activeBase,
      programmerValue: this.programmerValue,
    };
  }

  public subscribe(listener: Listener): () => void {
    this.listeners.add(listener);
    listener(this.getSnapshot());
    return () => {
      this.listeners.delete(listener);
    };
  }

  private emit(): void {
    const snap = this.getSnapshot();
    this.listeners.forEach((fn) => fn(snap));
  }

  private recomputePreview(): void {
    if (!this.expression.trim()) {
      this.livePreview = '';
      this.error = null;
      this.errorDetail = null;
      return;
    }
    const evaluated = evaluateExpression(this.expression, this.angleUnit);
    if (evaluated.ok) {
      this.livePreview = evaluated.formatted;
      this.error = null;
      this.errorDetail = null;
    } else {
      this.livePreview = '';
    }
  }

  public setExpression(value: string): void {
    this.expression = value;
    this.justEvaluated = false;
    this.error = null;
    this.errorDetail = null;
    this.recomputePreview();
    this.emit();
  }

  public applySuggestedFix(suggested: string, origin: PlatformId = 'web', mode: CalcMode = 'standard'): void {
    this.expression = suggested;
    this.error = null;
    this.errorDetail = null;
    this.justEvaluated = false;
    this.evaluate(origin, mode);
  }

  public appendToken(token: string): void {
    const isOperator = ['+', '-', '×', '÷', '*', '/', '^'].includes(token);

    if (this.justEvaluated) {
      if (isOperator) {
        const cleanResult = this.result.replace(/,/g, '');
        this.expression = `${cleanResult}${token}`;
      } else if (token === '.') {
        this.expression = '0.';
      } else {
        this.expression = token;
      }
      this.justEvaluated = false;
    } else {
      if (token === '.' && (this.expression === '' || /[\+\-\×\÷\*\/\^\(\s]$/.test(this.expression))) {
        this.expression += '0.';
      } else if (isOperator && this.expression === '' && token !== '-') {
        const cleanResult = this.result.replace(/,/g, '');
        this.expression = `${cleanResult}${token}`;
      } else {
        this.expression += token;
      }
    }

    this.error = null;
    this.errorDetail = null;
    this.recomputePreview();
    this.emit();
  }

  public backspace(): void {
    if (this.justEvaluated) {
      this.expression = '';
      this.justEvaluated = false;
      this.livePreview = '';
      this.error = null;
      this.errorDetail = null;
      this.emit();
      return;
    }
    // Remove whole trailing function token if present (e.g. "sin(")
    const fnMatch = this.expression.match(/(asin|acos|atan|sinh|cosh|tanh|sqrt|cbrt|log2|floor|ceil|fact|sin|cos|tan|log|abs|exp|ln)\($/);
    if (fnMatch) {
      this.expression = this.expression.slice(0, -fnMatch[0].length);
    } else {
      this.expression = this.expression.slice(0, -1);
    }
    this.error = null;
    this.errorDetail = null;
    this.recomputePreview();
    this.emit();
  }

  public dismissError(): void {
    this.error = null;
    this.errorDetail = null;
    this.emit();
  }

  public clearAll(): void {
    this.expression = '';
    this.result = '0';
    this.livePreview = '';
    this.error = null;
    this.errorDetail = null;
    this.justEvaluated = false;
    this.emit();
  }

  public clearEntry(): void {
    this.expression = '';
    this.livePreview = '';
    this.error = null;
    this.errorDetail = null;
    this.justEvaluated = false;
    this.emit();
  }

  public toggleSign(): void {
    if (this.justEvaluated || !this.expression) {
      const current = Number(this.result.replace(/,/g, ''));
      if (Number.isFinite(current) && current !== 0) {
        const negated = -current;
        this.result = formatNumber(negated);
        this.expression = String(negated);
        this.justEvaluated = false;
        this.recomputePreview();
        this.emit();
      }
      return;
    }

    if (this.expression.startsWith('-(') && this.expression.endsWith(')')) {
      this.expression = this.expression.slice(2, -1);
    } else if (this.expression.startsWith('-')) {
      this.expression = this.expression.slice(1);
    } else {
      this.expression = `-(${this.expression})`;
    }
    this.recomputePreview();
    this.emit();
  }

  public applyInstantUnary(fn: 'square' | 'sqrt' | 'reciprocal' | 'percent'): void {
    const source = this.expression.trim() || this.result.replace(/,/g, '');
    const evaluated = evaluateExpression(source, this.angleUnit);
    if (!evaluated.ok || evaluated.value === undefined) {
      const diag =
        evaluated.diagnostic ??
        diagnoseExpression(source, this.angleUnit, evaluated.error ?? 'Invalid input');
      this.error = diag?.title ?? evaluated.error ?? 'Invalid input';
      this.errorDetail = diag;
      this.emit();
      return;
    }
    const x = evaluated.value;
    let next = x;
    let exprLabel = source;

    if (fn === 'square') {
      next = x * x;
      exprLabel = `(${source})^2`;
    } else if (fn === 'sqrt') {
      if (x < 0) {
        const diag = diagnoseExpression(`√(${source})`, this.angleUnit, 'Cannot take square root of negative');
        this.error = diag?.title ?? 'Cannot take square root of negative';
        this.errorDetail = diag;
        this.emit();
        return;
      }
      next = Math.sqrt(x);
      exprLabel = `√(${source})`;
    } else if (fn === 'reciprocal') {
      if (x === 0) {
        const diag = diagnoseExpression(`1/(${source})`, this.angleUnit, 'Cannot divide by zero');
        this.error = diag?.title ?? 'Cannot divide by zero';
        this.errorDetail = diag;
        this.emit();
        return;
      }
      next = 1 / x;
      exprLabel = `1/(${source})`;
    } else if (fn === 'percent') {
      next = x / 100;
      exprLabel = `${source}%`;
    }

    this.expression = exprLabel;
    this.result = formatNumber(next);
    this.livePreview = '';
    this.error = null;
    this.errorDetail = null;
    this.justEvaluated = true;
    this.emit();
  }

  public evaluate(origin: PlatformId, mode: CalcMode = 'standard'): void {
    if (!this.expression.trim()) {
      return;
    }
    const evaluated = evaluateExpression(this.expression, this.angleUnit);
    if (!evaluated.ok) {
      const diag =
        evaluated.diagnostic ??
        diagnoseExpression(this.expression, this.angleUnit, evaluated.error ?? 'Syntax error');
      this.error = diag?.title ?? evaluated.error ?? 'Syntax error';
      this.errorDetail = diag;
      this.livePreview = '';
      this.emit();
      return;
    }

    const entry: HistoryEntry = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      expression: this.expression,
      result: evaluated.formatted,
      mode,
      angleUnit: this.angleUnit,
      origin,
      timestamp: Date.now(),
    };

    this.result = evaluated.formatted;
    this.livePreview = '';
    this.error = null;
    this.errorDetail = null;
    this.justEvaluated = true;
    this.history = [entry, ...this.history].slice(0, MAX_HISTORY_ITEMS);
    this.persist();
    this.emit();
  }

  public setAngleUnit(unit: AngleUnit): void {
    this.angleUnit = unit;
    this.recomputePreview();
    this.emit();
  }

  public cycleAngleUnit(): void {
    const order: AngleUnit[] = ['DEG', 'RAD', 'GRAD'];
    const next = order[(order.indexOf(this.angleUnit) + 1) % order.length];
    this.setAngleUnit(next);
  }

  private currentNumericValue(): number {
    if (this.expression.trim()) {
      const evaluated = evaluateExpression(this.expression, this.angleUnit);
      if (evaluated.ok && evaluated.value !== undefined) {
        return evaluated.value;
      }
    }
    const fallback = Number(this.result.replace(/,/g, ''));
    return Number.isFinite(fallback) ? fallback : 0;
  }

  public memoryClear(): void {
    this.memory = 0;
    this.persist();
    this.emit();
  }

  public memoryRecall(): void {
    const formatted = formatNumber(this.memory).replace(/,/g, '');
    if (this.justEvaluated || !this.expression) {
      this.expression = formatted;
      this.justEvaluated = false;
    } else {
      this.expression += formatted;
    }
    this.recomputePreview();
    this.emit();
  }

  public memoryAdd(): void {
    this.memory += this.currentNumericValue();
    this.persist();
    this.emit();
  }

  public memorySubtract(): void {
    this.memory -= this.currentNumericValue();
    this.persist();
    this.emit();
  }

  public memoryStore(): void {
    this.memory = this.currentNumericValue();
    this.persist();
    this.emit();
  }

  public recallHistory(entry: HistoryEntry): void {
    this.expression = entry.expression;
    this.result = entry.result;
    this.angleUnit = entry.angleUnit;
    this.livePreview = '';
    this.error = null;
    this.errorDetail = null;
    this.justEvaluated = true;
    this.emit();
  }

  public removeHistoryItem(id: string): void {
    this.history = this.history.filter((h) => h.id !== id);
    this.persist();
    this.emit();
  }

  public clearHistory(): void {
    this.history = [];
    this.persist();
    this.emit();
  }

  public restoreHistory(entries: HistoryEntry[]): void {
    this.history = entries.slice(0, MAX_HISTORY_ITEMS);
    this.persist();
    this.emit();
  }

  // Programmer mode shared backend API
  public setWordSize(size: WordSize): void {
    this.wordSize = size;
    this.programmerValue = maskToWordSize(this.programmerValue, size);
    this.emit();
  }

  public setActiveBase(base: NumberBase): void {
    this.activeBase = base;
    this.emit();
  }

  public setProgrammerInput(input: string, base: NumberBase = this.activeBase): void {
    this.programmerValue = parseProgrammerInput(input, base, this.wordSize);
    this.emit();
  }

  public setProgrammerNumber(value: number): void {
    this.programmerValue = maskToWordSize(value, this.wordSize);
    this.emit();
  }

  public toggleProgrammerBit(bitIndex: number): void {
    const toggled = this.programmerValue ^ (1 << bitIndex);
    this.programmerValue = maskToWordSize(toggled, this.wordSize);
    this.emit();
  }

  public runBitwise(op: 'AND' | 'OR' | 'XOR' | 'LSH' | 'RSH' | 'NOT', operand = 1): void {
    this.programmerValue = applyBitwiseOp(this.programmerValue, operand, op, this.wordSize);
    this.emit();
  }

  public getProgrammerRepresentation(): ProgrammerRepresentation {
    return formatProgrammerValue(this.programmerValue, this.wordSize);
  }
}

/** Single shared backend instance consumed independently by Windows, Android, and Web frontends. */
export const dracoBackend = new DracoBackendEngine();
