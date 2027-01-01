enum AngleUnit { deg, rad, grad }

enum DracoCalcMode { standard, scientific, programmer, converter }

enum DracoPlatform { windows, android, web }

enum DracoThemeFamily { classic, draco }

enum DracoAppearanceMode { system, light, dark }

enum DracoLanguage { system, en, ta }

enum DracoView {
  home,
  graph,
  temperature,
  pressure,
  area,
  measurements,
  data,
  bmi,
  currency,
  age,
  discount,
  loan,
  percentage,
  settings,
}

enum WordSize {
  bits8(8),
  bits16(16),
  bits32(32);

  final int bits;
  const WordSize(this.bits);
}

enum NumberBase { hex, dec, oct, bin }

enum UnitCategoryId {
  length,
  mass,
  temperature,
  pressure,
  area,
  data,
  time,
  volume,
  energy,
}

class UnitDefinition {
  final String id;
  final String label;
  final String symbol;
  final double? toBase;

  const UnitDefinition({
    required this.id,
    required this.label,
    required this.symbol,
    this.toBase,
  });
}

class UnitCategoryDefinition {
  final UnitCategoryId id;
  final String label;
  final String labelTa;
  final List<UnitDefinition> units;

  const UnitCategoryDefinition({
    required this.id,
    required this.label,
    required this.labelTa,
    required this.units,
  });
}

class HistoryEntry {
  final String id;
  final String expression;
  final String result;
  final DracoCalcMode mode;
  final AngleUnit angleUnit;
  final DracoPlatform origin;
  final DateTime timestamp;

  const HistoryEntry({
    required this.id,
    required this.expression,
    required this.result,
    required this.mode,
    required this.angleUnit,
    required this.origin,
    required this.timestamp,
  });

  Map<String, dynamic> toJson() => {
        'id': id,
        'expression': expression,
        'result': result,
        'mode': mode.name,
        'angleUnit': angleUnit.name,
        'origin': origin.name,
        'timestamp': timestamp.toIso8601String(),
      };

  factory HistoryEntry.fromJson(Map<String, dynamic> json) => HistoryEntry(
        id: json['id'] as String,
        expression: json['expression'] as String,
        result: json['result'] as String,
        mode: DracoCalcMode.values.byName(json['mode'] as String),
        angleUnit: AngleUnit.values.byName(json['angleUnit'] as String),
        origin: DracoPlatform.values.byName(json['origin'] as String),
        timestamp: DateTime.parse(json['timestamp'] as String),
      );
}

class EvaluationResult {
  final bool ok;
  final double? value;
  final String formatted;
  final String? error;
  final ExpressionDiagnostic? diagnostic;

  const EvaluationResult({
    required this.ok,
    this.value,
    required this.formatted,
    this.error,
    this.diagnostic,
  });
}

enum DiagnosticCode {
  unmatchedOpenParen,
  unmatchedCloseParen,
  emptyParens,
  trailingOperator,
  leadingOperator,
  duplicateOperator,
  invalidDecimal,
  invalidExponent,
  unknownFunction,
  unknownSymbol,
  unsupportedChar,
  missingOperand,
  divisionByZero,
  sqrtNegative,
  logDomain,
  invTrigDomain,
  tanAsymptote,
  factorialNegative,
  factorialDecimal,
  overflow,
  syntaxError,
}

class ExpressionDiagnostic {
  final DiagnosticCode code;
  final String title;
  final String titleTa;
  final String reason;
  final String reasonTa;
  final String suggestion;
  final String suggestionTa;
  final String? suggestedExpression;
  final String? fixLabel;
  final String? fixLabelTa;
  final int? position;

  const ExpressionDiagnostic({
    required this.code,
    required this.title,
    required this.titleTa,
    required this.reason,
    required this.reasonTa,
    required this.suggestion,
    required this.suggestionTa,
    this.suggestedExpression,
    this.fixLabel,
    this.fixLabelTa,
    this.position,
  });
}

const List<UnitCategoryDefinition> kUnitCategories = [
  UnitCategoryDefinition(
    id: UnitCategoryId.length,
    label: 'Length',
    labelTa: 'நீளம்',
    units: [
      UnitDefinition(id: 'mm', label: 'Millimeters', symbol: 'mm', toBase: 0.001),
      UnitDefinition(id: 'cm', label: 'Centimeters', symbol: 'cm', toBase: 0.01),
      UnitDefinition(id: 'm', label: 'Meters', symbol: 'm', toBase: 1),
      UnitDefinition(id: 'km', label: 'Kilometers', symbol: 'km', toBase: 1000),
      UnitDefinition(id: 'in', label: 'Inches', symbol: 'in', toBase: 0.0254),
      UnitDefinition(id: 'ft', label: 'Feet', symbol: 'ft', toBase: 0.3048),
      UnitDefinition(id: 'yd', label: 'Yards', symbol: 'yd', toBase: 0.9144),
      UnitDefinition(id: 'mi', label: 'Miles', symbol: 'mi', toBase: 1609.344),
    ],
  ),
  UnitCategoryDefinition(
    id: UnitCategoryId.mass,
    label: 'Mass',
    labelTa: 'நிறை',
    units: [
      UnitDefinition(id: 'mg', label: 'Milligrams', symbol: 'mg', toBase: 0.000001),
      UnitDefinition(id: 'g', label: 'Grams', symbol: 'g', toBase: 0.001),
      UnitDefinition(id: 'kg', label: 'Kilograms', symbol: 'kg', toBase: 1),
      UnitDefinition(id: 't', label: 'Metric Tonnes', symbol: 't', toBase: 1000),
      UnitDefinition(id: 'oz', label: 'Ounces', symbol: 'oz', toBase: 0.028349523125),
      UnitDefinition(id: 'lb', label: 'Pounds', symbol: 'lb', toBase: 0.45359237),
    ],
  ),
  UnitCategoryDefinition(
    id: UnitCategoryId.temperature,
    label: 'Temperature',
    labelTa: 'வெப்பநிலை',
    units: [
      UnitDefinition(id: 'c', label: 'Celsius', symbol: '°C'),
      UnitDefinition(id: 'f', label: 'Fahrenheit', symbol: '°F'),
      UnitDefinition(id: 'k', label: 'Kelvin', symbol: 'K'),
      UnitDefinition(id: 'r', label: 'Rankine', symbol: '°R'),
    ],
  ),
  UnitCategoryDefinition(
    id: UnitCategoryId.pressure,
    label: 'Pressure',
    labelTa: 'அழுத்தம்',
    units: [
      UnitDefinition(id: 'pa', label: 'Pascals', symbol: 'Pa', toBase: 1),
      UnitDefinition(id: 'kpa', label: 'Kilopascals', symbol: 'kPa', toBase: 1000),
      UnitDefinition(id: 'mpa', label: 'Megapascals', symbol: 'MPa', toBase: 1000000),
      UnitDefinition(id: 'bar', label: 'Bar', symbol: 'bar', toBase: 100000),
      UnitDefinition(id: 'atm', label: 'Atmospheres', symbol: 'atm', toBase: 101325),
      UnitDefinition(id: 'psi', label: 'PSI', symbol: 'psi', toBase: 6894.757293168),
      UnitDefinition(id: 'mmhg', label: 'mmHg', symbol: 'mmHg', toBase: 133.322387415),
      UnitDefinition(id: 'torr', label: 'Torr', symbol: 'Torr', toBase: 101325 / 760),
    ],
  ),
  UnitCategoryDefinition(
    id: UnitCategoryId.area,
    label: 'Area',
    labelTa: 'பரப்பளவு',
    units: [
      UnitDefinition(id: 'mm2', label: 'Sq Millimeters', symbol: 'mm²', toBase: 0.000001),
      UnitDefinition(id: 'cm2', label: 'Sq Centimeters', symbol: 'cm²', toBase: 0.0001),
      UnitDefinition(id: 'm2', label: 'Sq Meters', symbol: 'm²', toBase: 1),
      UnitDefinition(id: 'ha', label: 'Hectares', symbol: 'ha', toBase: 10000),
      UnitDefinition(id: 'km2', label: 'Sq Kilometers', symbol: 'km²', toBase: 1000000),
      UnitDefinition(id: 'in2', label: 'Sq Inches', symbol: 'in²', toBase: 0.00064516),
      UnitDefinition(id: 'ft2', label: 'Sq Feet', symbol: 'ft²', toBase: 0.09290304),
      UnitDefinition(id: 'yd2', label: 'Sq Yards', symbol: 'yd²', toBase: 0.83612736),
      UnitDefinition(id: 'ac', label: 'Acres', symbol: 'ac', toBase: 4046.8564224),
      UnitDefinition(id: 'mi2', label: 'Sq Miles', symbol: 'mi²', toBase: 2589988.110336),
    ],
  ),
  UnitCategoryDefinition(
    id: UnitCategoryId.data,
    label: 'Data',
    labelTa: 'தரவு',
    units: [
      UnitDefinition(id: 'b', label: 'Bytes', symbol: 'B', toBase: 1),
      UnitDefinition(id: 'kb', label: 'Kilobytes', symbol: 'KB', toBase: 1024),
      UnitDefinition(id: 'mb', label: 'Megabytes', symbol: 'MB', toBase: 1048576),
      UnitDefinition(id: 'gb', label: 'Gigabytes', symbol: 'GB', toBase: 1073741824),
      UnitDefinition(id: 'tb', label: 'Terabytes', symbol: 'TB', toBase: 1099511627776),
    ],
  ),
  UnitCategoryDefinition(
    id: UnitCategoryId.time,
    label: 'Time',
    labelTa: 'நேரம்',
    units: [
      UnitDefinition(id: 'ms', label: 'Milliseconds', symbol: 'ms', toBase: 0.001),
      UnitDefinition(id: 's', label: 'Seconds', symbol: 's', toBase: 1),
      UnitDefinition(id: 'min', label: 'Minutes', symbol: 'min', toBase: 60),
      UnitDefinition(id: 'h', label: 'Hours', symbol: 'h', toBase: 3600),
      UnitDefinition(id: 'd', label: 'Days', symbol: 'd', toBase: 86400),
      UnitDefinition(id: 'wk', label: 'Weeks', symbol: 'wk', toBase: 604800),
    ],
  ),
  UnitCategoryDefinition(
    id: UnitCategoryId.volume,
    label: 'Volume',
    labelTa: 'கன அளவு',
    units: [
      UnitDefinition(id: 'ml', label: 'Milliliters', symbol: 'mL', toBase: 0.001),
      UnitDefinition(id: 'l', label: 'Liters', symbol: 'L', toBase: 1),
      UnitDefinition(id: 'm3', label: 'Cubic Meters', symbol: 'm³', toBase: 1000),
      UnitDefinition(id: 'cup', label: 'US Cups', symbol: 'cup', toBase: 0.2365882365),
      UnitDefinition(id: 'gal', label: 'US Gallons', symbol: 'gal', toBase: 3.785411784),
    ],
  ),
  UnitCategoryDefinition(
    id: UnitCategoryId.energy,
    label: 'Energy',
    labelTa: 'ஆற்றல்',
    units: [
      UnitDefinition(id: 'j', label: 'Joules', symbol: 'J', toBase: 1),
      UnitDefinition(id: 'kj', label: 'Kilojoules', symbol: 'kJ', toBase: 1000),
      UnitDefinition(id: 'cal', label: 'Calories', symbol: 'cal', toBase: 4.184),
      UnitDefinition(id: 'kcal', label: 'Kilocalories', symbol: 'kcal', toBase: 4184),
      UnitDefinition(id: 'wh', label: 'Watt-hours', symbol: 'Wh', toBase: 3600),
      UnitDefinition(id: 'kwh', label: 'Kilowatt-hours', symbol: 'kWh', toBase: 3600000),
    ],
  ),
];

const Map<String, double> kCurrencyPerUsd = {
  'USD': 1.0,
  'INR': 84.5,
  'EUR': 0.92,
  'GBP': 0.79,
  'JPY': 154.0,
  'AED': 3.67,
  'SGD': 1.34,
  'AUD': 1.53,
  'CAD': 1.40,
  'CHF': 0.88,
};

const Map<String, String> kCurrencySymbols = {
  'USD': r'$',
  'INR': '₹',
  'EUR': '€',
  'GBP': '£',
  'JPY': '¥',
  'AED': 'د.إ',
  'SGD': r'S$',
  'AUD': r'A$',
  'CAD': r'C$',
  'CHF': 'Fr',
};
