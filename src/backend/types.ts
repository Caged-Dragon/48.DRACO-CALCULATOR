import type { ExpressionDiagnostic } from './diagnostics';

export type AngleUnit = 'DEG' | 'RAD' | 'GRAD';

export type CalcMode = 'standard' | 'scientific' | 'programmer' | 'converter';

export type WordSize = 8 | 16 | 32;

export type NumberBase = 'HEX' | 'DEC' | 'OCT' | 'BIN';

export type PlatformId = 'windows' | 'android' | 'web';

export type UnitCategoryId =
  | 'length'
  | 'mass'
  | 'temperature'
  | 'pressure'
  | 'area'
  | 'data'
  | 'time'
  | 'volume'
  | 'energy';

export interface UnitDefinition {
  id: string;
  label: string;
  symbol: string;
  /** Factor relative to category base unit (unused for temperature). */
  toBase?: number;
}

export interface UnitCategoryDefinition {
  id: UnitCategoryId;
  label: string;
  units: UnitDefinition[];
}

export interface HistoryEntry {
  id: string;
  expression: string;
  result: string;
  mode: CalcMode;
  angleUnit: AngleUnit;
  origin: PlatformId;
  timestamp: number;
}

export interface EvaluationResult {
  ok: boolean;
  value?: number;
  formatted: string;
  error?: string;
  diagnostic?: ExpressionDiagnostic;
}

export interface ProgrammerRepresentation {
  value: number;
  hex: string;
  dec: string;
  oct: string;
  bin: string;
  binaryGrouped: string;
}

export interface DracoBackendSnapshot {
  expression: string;
  result: string;
  livePreview: string;
  error: string | null;
  errorDetail: ExpressionDiagnostic | null;
  justEvaluated: boolean;
  angleUnit: AngleUnit;
  memory: number;
  hasMemory: boolean;
  history: HistoryEntry[];
  wordSize: WordSize;
  activeBase: NumberBase;
  programmerValue: number;
}

export const MATH_CONSTANTS: Record<string, { symbol: string; label: string; value: number }> = {
  pi: { symbol: 'π', label: 'Pi', value: Math.PI },
  e: { symbol: 'e', label: 'Euler', value: Math.E },
  phi: { symbol: 'φ', label: 'Golden Ratio', value: (1 + Math.sqrt(5)) / 2 },
  c: { symbol: 'c', label: 'Light (m/s)', value: 299792458 },
  g: { symbol: 'g', label: 'Gravity (m/s²)', value: 9.80665 },
};

export const UNIT_CATEGORIES: UnitCategoryDefinition[] = [
  {
    id: 'length',
    label: 'Length',
    units: [
      { id: 'mm', label: 'Millimeters', symbol: 'mm', toBase: 0.001 },
      { id: 'cm', label: 'Centimeters', symbol: 'cm', toBase: 0.01 },
      { id: 'm', label: 'Meters', symbol: 'm', toBase: 1 },
      { id: 'km', label: 'Kilometers', symbol: 'km', toBase: 1000 },
      { id: 'in', label: 'Inches', symbol: 'in', toBase: 0.0254 },
      { id: 'ft', label: 'Feet', symbol: 'ft', toBase: 0.3048 },
      { id: 'yd', label: 'Yards', symbol: 'yd', toBase: 0.9144 },
      { id: 'mi', label: 'Miles', symbol: 'mi', toBase: 1609.344 },
    ],
  },
  {
    id: 'mass',
    label: 'Mass',
    units: [
      { id: 'mg', label: 'Milligrams', symbol: 'mg', toBase: 0.000001 },
      { id: 'g', label: 'Grams', symbol: 'g', toBase: 0.001 },
      { id: 'kg', label: 'Kilograms', symbol: 'kg', toBase: 1 },
      { id: 't', label: 'Metric Tonnes', symbol: 't', toBase: 1000 },
      { id: 'oz', label: 'Ounces', symbol: 'oz', toBase: 0.028349523125 },
      { id: 'lb', label: 'Pounds', symbol: 'lb', toBase: 0.45359237 },
    ],
  },
  {
    id: 'temperature',
    label: 'Temperature',
    units: [
      { id: 'c', label: 'Celsius', symbol: '°C' },
      { id: 'f', label: 'Fahrenheit', symbol: '°F' },
      { id: 'k', label: 'Kelvin', symbol: 'K' },
      { id: 'r', label: 'Rankine', symbol: '°R' },
    ],
  },
  {
    id: 'pressure',
    label: 'Pressure',
    units: [
      { id: 'pa', label: 'Pascals', symbol: 'Pa', toBase: 1 },
      { id: 'kpa', label: 'Kilopascals', symbol: 'kPa', toBase: 1000 },
      { id: 'mpa', label: 'Megapascals', symbol: 'MPa', toBase: 1000000 },
      { id: 'bar', label: 'Bar', symbol: 'bar', toBase: 100000 },
      { id: 'atm', label: 'Atmospheres', symbol: 'atm', toBase: 101325 },
      { id: 'psi', label: 'PSI', symbol: 'psi', toBase: 6894.757293168 },
      { id: 'mmhg', label: 'mmHg', symbol: 'mmHg', toBase: 133.322387415 },
      { id: 'torr', label: 'Torr', symbol: 'Torr', toBase: 101325 / 760 },
    ],
  },
  {
    id: 'data',
    label: 'Data',
    units: [
      { id: 'b', label: 'Bytes', symbol: 'B', toBase: 1 },
      { id: 'kb', label: 'Kilobytes', symbol: 'KB', toBase: 1024 },
      { id: 'mb', label: 'Megabytes', symbol: 'MB', toBase: 1024 ** 2 },
      { id: 'gb', label: 'Gigabytes', symbol: 'GB', toBase: 1024 ** 3 },
      { id: 'tb', label: 'Terabytes', symbol: 'TB', toBase: 1024 ** 4 },
    ],
  },
  {
    id: 'time',
    label: 'Time',
    units: [
      { id: 'ms', label: 'Milliseconds', symbol: 'ms', toBase: 0.001 },
      { id: 's', label: 'Seconds', symbol: 's', toBase: 1 },
      { id: 'min', label: 'Minutes', symbol: 'min', toBase: 60 },
      { id: 'h', label: 'Hours', symbol: 'h', toBase: 3600 },
      { id: 'd', label: 'Days', symbol: 'd', toBase: 86400 },
      { id: 'wk', label: 'Weeks', symbol: 'wk', toBase: 604800 },
    ],
  },
  {
    id: 'area',
    label: 'Area',
    units: [
      { id: 'mm2', label: 'Sq Millimeters', symbol: 'mm²', toBase: 0.000001 },
      { id: 'cm2', label: 'Sq Centimeters', symbol: 'cm²', toBase: 0.0001 },
      { id: 'm2', label: 'Sq Meters', symbol: 'm²', toBase: 1 },
      { id: 'ha', label: 'Hectares', symbol: 'ha', toBase: 10000 },
      { id: 'km2', label: 'Sq Kilometers', symbol: 'km²', toBase: 1000000 },
      { id: 'in2', label: 'Sq Inches', symbol: 'in²', toBase: 0.00064516 },
      { id: 'ft2', label: 'Sq Feet', symbol: 'ft²', toBase: 0.09290304 },
      { id: 'yd2', label: 'Sq Yards', symbol: 'yd²', toBase: 0.83612736 },
      { id: 'ac', label: 'Acres', symbol: 'ac', toBase: 4046.8564224 },
      { id: 'mi2', label: 'Sq Miles', symbol: 'mi²', toBase: 2589988.110336 },
    ],
  },
  {
    id: 'volume',
    label: 'Volume',
    units: [
      { id: 'ml', label: 'Milliliters', symbol: 'mL', toBase: 0.001 },
      { id: 'l', label: 'Liters', symbol: 'L', toBase: 1 },
      { id: 'm3', label: 'Cubic Meters', symbol: 'm³', toBase: 1000 },
      { id: 'cup', label: 'US Cups', symbol: 'cup', toBase: 0.2365882365 },
      { id: 'gal', label: 'US Gallons', symbol: 'gal', toBase: 3.785411784 },
    ],
  },
  {
    id: 'energy',
    label: 'Energy',
    units: [
      { id: 'j', label: 'Joules', symbol: 'J', toBase: 1 },
      { id: 'kj', label: 'Kilojoules', symbol: 'kJ', toBase: 1000 },
      { id: 'cal', label: 'Calories', symbol: 'cal', toBase: 4.184 },
      { id: 'kcal', label: 'Kilocalories', symbol: 'kcal', toBase: 4184 },
      { id: 'wh', label: 'Watt-hours', symbol: 'Wh', toBase: 3600 },
      { id: 'kwh', label: 'Kilowatt-hours', symbol: 'kWh', toBase: 3600000 },
    ],
  },
];
