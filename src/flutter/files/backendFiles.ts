import type { BlueprintFile } from '../blueprintFiles';

export const BACKEND_FILES: BlueprintFile[] = [
  {
    path: 'FLUTTER/lib/backend/draco_models.dart',
    group: 'backend',
    language: 'dart',
    description: 'Shared immutable models, unit catalogs (Temperature °R, Pressure 8, Area 10, etc.), and preferences enums.',
    content: `enum AngleUnit { deg, rad, grad }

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
`,
  },
  {
    path: 'FLUTTER/lib/backend/draco_diagnostics.dart',
    group: 'backend',
    language: 'dart',
    description: 'Bilingual expression error analyzer with Damerau-Levenshtein typo fixes and domain diagnostics.',
    content: `import 'dart:math' as math;
import 'draco_models.dart';

const List<String> _kFunctions = [
  'sin', 'cos', 'tan', 'asin', 'acos', 'atan',
  'sinh', 'cosh', 'tanh', 'sqrt', 'cbrt', 'abs',
  'ln', 'log', 'log2', 'exp', 'floor', 'ceil', 'round', 'fact', 'pow',
];

const List<String> _kConstants = ['pi', 'e', 'phi', 'c', 'g'];

String _normalizeScan(String raw) => raw
    .replaceAll('\u00d7', '*')
    .replaceAll('\u00f7', '/')
    .replaceAll('\u2212', '-')
    .replaceAll('\u2013', '-');

int _damerauLevenshtein(String a, String b) {
  final dp = List.generate(
    a.length + 1,
    (_) => List<int>.filled(b.length + 1, 0),
  );
  for (var i = 0; i <= a.length; i++) {
    dp[i][0] = i;
  }
  for (var j = 0; j <= b.length; j++) {
    dp[0][j] = j;
  }
  for (var i = 1; i <= a.length; i++) {
    for (var j = 1; j <= b.length; j++) {
      final cost = a[i - 1] == b[j - 1] ? 0 : 1;
      var best = math.min(
        math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1),
        dp[i - 1][j - 1] + cost,
      );
      if (i > 1 && j > 1 && a[i - 1] == b[j - 2] && a[i - 2] == b[j - 1]) {
        best = math.min(best, dp[i - 2][j - 2] + 1);
      }
      dp[i][j] = best;
    }
  }
  return dp[a.length][b.length];
}

String? _closestMatch(String word, List<String> candidates) {
  final lower = word.toLowerCase();
  if (lower == 'sqt' || lower == 'sqr' || lower == 'srt') return 'sqrt';
  if (lower == 'lgn' || lower == 'lg') return 'log';
  if (lower == 'arcsin') return 'asin';
  if (lower == 'arccos') return 'acos';
  if (lower == 'arctan') return 'atan';
  if (lower == 'factorial') return 'fact';

  String? best;
  var bestDist = 999;
  for (final c in candidates) {
    final d = _damerauLevenshtein(lower, c);
    if (d < bestDist) {
      bestDist = d;
      best = c;
    }
  }
  final maxAllowed = lower.length <= 3 ? 1 : 2;
  return (best != null && bestDist <= maxAllowed) ? best : null;
}

String _replaceRange(String src, int start, int end, String replacement) =>
    '\${src.substring(0, start)}\$replacement\${src.substring(end)}';

ExpressionDiagnostic? diagnoseExpressionStructure(
  String raw, {
  List<String> allowedVariables = const [],
}) {
  final trimmed = raw.trim();
  if (trimmed.isEmpty) return null;
  final scan = _normalizeScan(trimmed);
  final allowedVars = allowedVariables.map((e) => e.toLowerCase()).toSet();

  // 1. Unsupported characters
  final validCharRe = RegExp(r'[0-9a-zA-Z_.,+\-*/^%!()\sπφ√∛]');
  for (var i = 0; i < scan.length; i++) {
    final ch = scan[i];
    if (!validCharRe.hasMatch(ch)) {
      final fixed = _replaceRange(trimmed, i, i + 1, '').trim();
      return ExpressionDiagnostic(
        code: DiagnosticCode.unsupportedChar,
        title: 'Unsupported symbol "\$ch"',
        titleTa: 'ஆதரிக்கப்படாத குறியீடு "\$ch"',
        reason: 'The character "\$ch" at position \${i + 1} is not a valid math symbol.',
        reasonTa: 'இடம் \${i + 1}-இல் உள்ள "\$ch" சரியான கணிதக் குறியீடு அல்ல.',
        suggestion: 'Remove "\$ch" or replace it with +, −, ×, ÷, or ^.',
        suggestionTa: '"\$ch" ஐ நீக்கவும் அல்லது +, −, ×, ÷, ^ என மாற்றவும்.',
        suggestedExpression: fixed.isNotEmpty ? fixed : null,
        fixLabel: 'Remove "\$ch"',
        fixLabelTa: '"\$ch" நீக்கு',
        position: i,
      );
    }
  }

  // 2. Multiple decimals in one number
  final badDec = RegExp(r'\d*\.\d*\.[\d.]*').firstMatch(scan);
  if (badDec != null) {
    final tok = badDec.group(0)!;
    final firstDot = tok.indexOf('.');
    final cleaned = tok.substring(0, firstDot + 1) +
        tok.substring(firstDot + 1).replaceAll('.', '');
    return ExpressionDiagnostic(
      code: DiagnosticCode.invalidDecimal,
      title: 'Invalid decimal "\$tok"',
      titleTa: 'தவறான தசம எண் "\$tok"',
      reason: 'A single number can only contain one decimal point.',
      reasonTa: 'ஒரு எண்ணில் ஒரு தசமப் புள்ளி மட்டுமே இருக்க முடியும்.',
      suggestion: 'Remove the extra decimal point so it reads "\$cleaned".',
      suggestionTa: 'கூடுதல் புள்ளியை நீக்கி "\$cleaned" என மாற்றவும்.',
      suggestedExpression: _replaceRange(trimmed, badDec.start, badDec.end, cleaned),
      fixLabel: 'Use \$cleaned',
      fixLabelTa: '\$cleaned பயன்படுத்து',
      position: badDec.start,
    );
  }

  // 3. Empty parentheses ()
  final emptyP = RegExp(r'\(\s*\)').firstMatch(scan);
  if (emptyP != null) {
    final before = scan.substring(0, emptyP.start).trimRight();
    final fn = RegExp(r'([a-zA-Z_√∛]+)$').firstMatch(before)?.group(1);
    final fixed = fn == null
        ? _replaceRange(trimmed, emptyP.start, emptyP.end, '').trim()
        : null;
    return ExpressionDiagnostic(
      code: DiagnosticCode.emptyParens,
      title: fn != null ? 'Missing input for \$fn()' : 'Empty parentheses "()"',
      titleTa: fn != null ? '\$fn() உள்ளீடு இல்லை' : 'வெற்று அடைப்புக்குறி "()"',
      reason: fn != null
          ? 'The function "\$fn" requires a value inside its parentheses.'
          : 'There is no value inside the parentheses.',
      reasonTa: fn != null
          ? '"\$fn" சார்பிற்கு அடைப்புக்குறிக்குள் ஒரு எண் தேவை.'
          : 'அடைப்புக்குறிக்குள் எண் அல்லது கோவை இல்லை.',
      suggestion: fn != null
          ? 'Enter a value inside \$fn(...) — e.g. \$fn(1).'
          : 'Enter a value inside or remove "()".',
      suggestionTa: fn != null
          ? '\$fn(...) உள்ளே ஒரு மதிப்பை உள்ளிடவும்.'
          : 'உள்ளே மதிப்பை உள்ளிடவும் அல்லது "()" நீக்கவும்.',
      suggestedExpression: (fixed != null && fixed.isNotEmpty) ? fixed : null,
      fixLabel: (fixed != null && fixed.isNotEmpty) ? 'Remove "()"' : null,
      fixLabelTa: (fixed != null && fixed.isNotEmpty) ? '"()" நீக்கு' : null,
      position: emptyP.start,
    );
  }

  // 4. Leading binary operator
  if (RegExp(r'^[\*/^%!]').hasMatch(scan)) {
    final sym = trimmed[0];
    final fixed = trimmed.substring(1).trimLeft();
    return ExpressionDiagnostic(
      code: DiagnosticCode.leadingOperator,
      title: 'Unexpected leading "\$sym"',
      titleTa: 'தொடக்கத்தில் தவறான "\$sym"',
      reason: 'The operator "\$sym" requires a number before it.',
      reasonTa: '"\$sym" குறியீட்டிற்கு முன் ஒரு எண் தேவை.',
      suggestion: 'Remove "\$sym" or enter a number before it.',
      suggestionTa: 'முதல் "\$sym" ஐ நீக்கவும் அல்லது முன் எண் இடவும்.',
      suggestedExpression: fixed.isNotEmpty ? fixed : null,
      fixLabel: 'Remove "\$sym"',
      fixLabelTa: '"\$sym" நீக்கு',
      position: 0,
    );
  }

  // 5. Duplicate back-to-back binary operators (allows 5*-2, 2^-3, 8/-4)
  for (var i = 0; i < scan.length - 1; i++) {
    final a = scan[i];
    if (!'+-*/^'.contains(a)) continue;
    var j = i + 1;
    while (j < scan.length && scan[j].trim().isEmpty) {
      j++;
    }
    if (j >= scan.length) break;
    final b = scan[j];
    if (!'+-*/^'.contains(b)) continue;
    if ((a == '*' || a == '/' || a == '^') && (b == '-' || b == '+')) continue;

    final dispA = trimmed[i];
    final dispB = trimmed[j];
    return ExpressionDiagnostic(
      code: DiagnosticCode.duplicateOperator,
      title: 'Duplicate operators "\$dispA\$dispB"',
      titleTa: 'தொடர்ச்சியான குறியீடுகள் "\$dispA\$dispB"',
      reason: 'Two operators appear back-to-back without a number between them.',
      reasonTa: 'இடையில் எண் இல்லாமல் இரண்டு குறியீடுகள் தொடர்ந்து உள்ளன.',
      suggestion: 'Keep only "\$dispB" or insert a number between them.',
      suggestionTa: '"\$dispB" மட்டும் வைக்கவும் அல்லது இடையில் எண் இடவும்.',
      suggestedExpression: _replaceRange(trimmed, i, j, ''),
      fixLabel: 'Keep "\$dispB"',
      fixLabelTa: '"\$dispB" வை',
      position: i,
    );
  }

  // 6. Missing operand before % or !
  final badPost = RegExp(r'([+\-*/^(])\s*([%!])').firstMatch(scan);
  if (badPost != null) {
    final opPos = badPost.start + badPost.group(0)!.length - 1;
    final sym = trimmed[opPos];
    return ExpressionDiagnostic(
      code: DiagnosticCode.missingOperand,
      title: 'Missing number before "\$sym"',
      titleTa: '"\$sym" முன் எண் இல்லை',
      reason: '"\$sym" needs a number directly before it.',
      reasonTa: '"\$sym" குறியீட்டிற்கு முன் ஒரு எண் இருக்க வேண்டும்.',
      suggestion: 'Insert a number before "\$sym" or remove "\$sym".',
      suggestionTa: '"\$sym" முன் எண் இடவும் அல்லது நீக்கவும்.',
      suggestedExpression: _replaceRange(trimmed, opPos, opPos + 1, ''),
      fixLabel: 'Remove "\$sym"',
      fixLabelTa: '"\$sym" நீக்கு',
      position: opPos,
    );
  }

  // 7. Trailing operator
  if (RegExp(r'[+\-*/^]$').hasMatch(scan)) {
    final lastIdx = trimmed.length - 1;
    final sym = trimmed[lastIdx];
    final fixed = trimmed.substring(0, lastIdx).trimRight();
    return ExpressionDiagnostic(
      code: DiagnosticCode.trailingOperator,
      title: 'Incomplete expression ending with "\$sym"',
      titleTa: '"\$sym" உடன் முடிவடையாத கோவை',
      reason: 'The operator "\$sym" is missing a number on its right side.',
      reasonTa: '"\$sym" குறியீட்டின் வலப்பக்கம் எண் இல்லை.',
      suggestion: 'Add a number after "\$sym" or remove the trailing "\$sym".',
      suggestionTa: '"\$sym" க்குப் பின் எண் இடவும் அல்லது கடைசி "\$sym" நீக்கவும்.',
      suggestedExpression: fixed.isNotEmpty ? fixed : null,
      fixLabel: fixed.isNotEmpty ? 'Remove "\$sym"' : null,
      fixLabelTa: fixed.isNotEmpty ? '"\$sym" நீக்கு' : null,
      position: lastIdx,
    );
  }

  // 8. Parenthesis balance
  var depth = 0;
  var firstExtraClose = -1;
  final openStack = <int>[];
  for (var i = 0; i < scan.length; i++) {
    if (scan[i] == '(') {
      depth++;
      openStack.add(i);
    } else if (scan[i] == ')') {
      if (depth == 0) {
        firstExtraClose = i;
        break;
      }
      depth--;
      openStack.removeLast();
    }
  }
  if (firstExtraClose != -1) {
    final fixed = _replaceRange(trimmed, firstExtraClose, firstExtraClose + 1, '').trim();
    return ExpressionDiagnostic(
      code: DiagnosticCode.unmatchedCloseParen,
      title: 'Extra closing parenthesis ")"',
      titleTa: 'கூடுதல் மூடும் அடைப்புக்குறி ")"',
      reason: 'There is a ")" at position \${firstExtraClose + 1} with no matching "(".',
      reasonTa: 'இடம் \${firstExtraClose + 1}-இல் உள்ள ")" க்கு இணையான "(" இல்லை.',
      suggestion: 'Remove the extra ")" or add an opening "(".',
      suggestionTa: 'கூடுதல் ")" ஐ நீக்கவும் அல்லது "(" சேர்க்கவும்.',
      suggestedExpression: fixed.isNotEmpty ? fixed : null,
      fixLabel: 'Remove extra ")"',
      fixLabelTa: '")" நீக்கு',
      position: firstExtraClose,
    );
  }
  if (depth > 0) {
    final closing = ')' * depth;
    return ExpressionDiagnostic(
      code: DiagnosticCode.unmatchedOpenParen,
      title: depth == 1
          ? 'Missing closing parenthesis ")"'
          : 'Missing \$depth closing parentheses',
      titleTa: depth == 1
          ? 'மூடும் அடைப்புக்குறி ")" இல்லை'
          : '\$depth மூடும் அடைப்புக்குறிகள் இல்லை',
      reason: 'Found \$depth unclosed opening "(" bracket\${depth == 1 ? '' : 's'}.',
      reasonTa: 'கோவையில் \$depth திறந்த "(" அடைப்புக்குறிகள் மூடப்படவில்லை.',
      suggestion: 'Add "\$closing" at the end to close the group.',
      suggestionTa: 'குழுவை மூட இறுதியில் "\$closing" சேர்க்கவும்.',
      suggestedExpression: '\$trimmed\$closing',
      fixLabel: 'Add "\$closing"',
      fixLabelTa: '"\$closing" சேர்',
      position: openStack.first,
    );
  }

  // 9. Unknown identifiers / misspelled functions
  final idRe = RegExp(r'[a-zA-Z_][a-zA-Z0-9_]*');
  for (final m in idRe.allMatches(scan)) {
    final word = m.group(0)!;
    final lower = word.toLowerCase();
    final start = m.start;
    final prevCh = start > 0 ? scan[start - 1] : '';
    final nextCh = (start + word.length < scan.length) ? scan[start + word.length] : '';
    if (lower == 'e' &&
        RegExp(r'[0-9.]').hasMatch(prevCh) &&
        (nextCh == '+' || nextCh == '-' || RegExp(r'[0-9]').hasMatch(nextCh))) {
      continue;
    }
    if (_kFunctions.contains(lower) || _kConstants.contains(lower) || allowedVars.contains(lower)) {
      continue;
    }
    final isFn = nextCh == '(';
    final matchWord = _closestMatch(lower, [..._kFunctions, ..._kConstants]);
    if (matchWord != null) {
      return ExpressionDiagnostic(
        code: isFn ? DiagnosticCode.unknownFunction : DiagnosticCode.unknownSymbol,
        title: 'Unknown \${isFn ? 'function' : 'symbol'} "\$word"',
        titleTa: 'தெரியாத \${isFn ? 'சார்பு' : 'குறியீடு'} "\$word"',
        reason: '"\$word" is not recognized by the calculator.',
        reasonTa: '"\$word" கணிப்பானில் அறியப்படவில்லை.',
        suggestion: 'Did you mean "\$matchWord"? Replace "\$word" with "\$matchWord".',
        suggestionTa: '"\$matchWord" எனக் குறிப்பிட விரும்பினீர்களா?',
        suggestedExpression: _replaceRange(trimmed, start, start + word.length, matchWord),
        fixLabel: 'Use "\$matchWord"',
        fixLabelTa: '"\$matchWord" பயன்படுத்து',
        position: start,
      );
    }
    return ExpressionDiagnostic(
      code: isFn ? DiagnosticCode.unknownFunction : DiagnosticCode.unknownSymbol,
      title: 'Unknown \${isFn ? 'function' : 'symbol'} "\$word"',
      titleTa: 'தெரியாத \${isFn ? 'சார்பு' : 'குறியீடு'} "\$word"',
      reason: '"\$word" is not a built-in function or constant.',
      reasonTa: '"\$word" ஆதரிக்கப்படும் சார்பு அல்லது மாறிலி அல்ல.',
      suggestion: 'Use built-in names like sin, cos, tan, log, ln, sqrt, π, or e.',
      suggestionTa: 'sin, cos, tan, log, ln, sqrt, π, e போன்றவற்றைப் பயன்படுத்தவும்.',
      position: start,
    );
  }

  return null;
}

ExpressionDiagnostic? diagnoseExpression(
  String raw, {
  AngleUnit angleUnit = AngleUnit.deg,
  String? evalError,
  List<String> allowedVariables = const [],
}) {
  final structural = diagnoseExpressionStructure(raw, allowedVariables: allowedVariables);
  if (structural != null) return structural;

  final msg = (evalError ?? '').trim();
  if (msg.isEmpty) return null;
  final lower = msg.toLowerCase();

  if (lower.contains('divide by zero')) {
    return const ExpressionDiagnostic(
      code: DiagnosticCode.divisionByZero,
      title: 'Division by zero',
      titleTa: 'பூஜ்ஜியத்தால் வகுத்தல்',
      reason: 'Dividing any number by 0 is mathematically undefined.',
      reasonTa: 'எந்த எண்ணையும் 0 ஆல் வகுப்பது வரையறுக்கப்படவில்லை.',
      suggestion: 'Change the divisor to a non-zero number.',
      suggestionTa: 'வகுக்கும் எண்ணை பூஜ்ஜியமல்லாத எண்ணாக மாற்றவும்.',
    );
  }
  if (lower.contains('square root of negative')) {
    final fixed = raw.replaceFirstMapped(
      RegExp(r'(sqrt|√)\s*\(\s*[−\-]'),
      (m) => '\${m.group(1)}(',
    );
    return ExpressionDiagnostic(
      code: DiagnosticCode.sqrtNegative,
      title: 'Square root of negative number',
      titleTa: 'எதிர்மறை எண்ணின் வர்க்கமூலம்',
      reason: 'Real square roots are only defined for 0 and positive numbers.',
      reasonTa: 'மெய்யெண் வர்க்கமூலம் 0 மற்றும் நேர்மறை எண்களுக்கு மட்டுமே உள்ளது.',
      suggestion: 'Use a positive value inside √(...).',
      suggestionTa: '√(...) உள்ளே நேர்மறை எண்ணைப் பயன்படுத்தவும்.',
      suggestedExpression: fixed != raw ? fixed : null,
      fixLabel: fixed != raw ? 'Make positive' : null,
      fixLabelTa: fixed != raw ? 'நேர்மறையாக்கு' : null,
    );
  }
  if (lower.contains('logarithm requires positive')) {
    final fixed = raw.replaceFirstMapped(
      RegExp(r'\b(log2|log|ln)\s*\(\s*[−\-]', caseSensitive: false),
      (m) => '\${m.group(1)}(',
    );
    return ExpressionDiagnostic(
      code: DiagnosticCode.logDomain,
      title: 'Logarithm domain error',
      titleTa: 'மடக்கை எல்லைப் பிழை',
      reason: 'log() and ln() require strictly positive numbers (> 0).',
      reasonTa: 'log() மற்றும் ln() ஆகியவை பூஜ்ஜியத்தை விடப் பெரிய எண்களுக்கு மட்டுமே.',
      suggestion: 'Enter a number greater than 0.',
      suggestionTa: '0 ஐ விடப் பெரிய எண்ணை உள்ளிடவும்.',
      suggestedExpression: fixed != raw ? fixed : null,
      fixLabel: fixed != raw ? 'Make positive' : null,
      fixLabelTa: fixed != raw ? 'நேர்மறையாக்கு' : null,
    );
  }
  if (lower.contains('asin expects') || lower.contains('acos expects')) {
    final fn = lower.contains('acos') ? 'acos' : 'asin';
    return ExpressionDiagnostic(
      code: DiagnosticCode.invTrigDomain,
      title: '\$fn() out of range',
      titleTa: '\$fn() வரம்புக்கு வெளியே',
      reason: '\$fn() only accepts values between −1 and 1.',
      reasonTa: '\$fn() ஆனது −1 முதல் 1 வரையிலான மதிப்புகளை மட்டுமே ஏற்கும்.',
      suggestion: 'Use a value within [−1, 1], e.g. \$fn(0.5).',
      suggestionTa: '−1 முதல் 1 வரையிலான மதிப்பைப் பயன்படுத்தவும்.',
    );
  }
  if (lower.contains('tan asymptote')) {
    final hint = angleUnit == AngleUnit.deg
        ? '90°, 270°'
        : angleUnit == AngleUnit.grad
            ? '100g, 300g'
            : 'π/2, 3π/2';
    return ExpressionDiagnostic(
      code: DiagnosticCode.tanAsymptote,
      title: 'Undefined tangent value',
      titleTa: 'வரையறுக்கப்படாத tan மதிப்பு',
      reason: 'tan(x) has an asymptote at \$hint where cos(x) = 0.',
      reasonTa: 'cos(x) = 0 ஆகும் \$hint கோணங்களில் tan(x) வரையறுக்கப்படவில்லை.',
      suggestion: 'Choose a slightly different angle or check DEG/RAD.',
      suggestionTa: 'வேறு கோணத்தை உள்ளிடவும் அல்லது DEG/RAD சரிபார்க்கவும்.',
    );
  }
  if (lower.contains('non-negative')) {
    return const ExpressionDiagnostic(
      code: DiagnosticCode.factorialNegative,
      title: 'Factorial of negative number',
      titleTa: 'எதிர்மறை எண்ணின் காரணி',
      reason: 'Factorial (n!) is only defined for non-negative integers.',
      reasonTa: 'காரணி (n!) நேர்மறை முழு எண்களுக்கு மட்டுமே உள்ளது.',
      suggestion: 'Use a whole number ≥ 0 before "!".',
      suggestionTa: '"!" முன் 0 அல்லது நேர்மறை முழு எண்ணை உள்ளிடவும்.',
    );
  }
  if (lower.contains('integer')) {
    return const ExpressionDiagnostic(
      code: DiagnosticCode.factorialDecimal,
      title: 'Factorial requires a whole number',
      titleTa: 'காரணிக்கு முழு எண் தேவை',
      reason: 'Factorial (n!) only works on integers, not decimals.',
      reasonTa: 'காரணி முழு எண்களில் மட்டுமே செயல்படும்.',
      suggestion: 'Round to a whole number before "!".',
      suggestionTa: '"!" முன் முழு எண்ணாக மாற்றவும்.',
    );
  }
  if (lower.contains('overflow') || lower.contains('undefined')) {
    return const ExpressionDiagnostic(
      code: DiagnosticCode.overflow,
      title: 'Result too large or undefined',
      titleTa: 'முடிவு மிகவும் பெரியது',
      reason: 'The calculation exceeded the maximum representable range.',
      reasonTa: 'கணக்கீட்டு முடிவு அதிகபட்ச எண் வரம்பை மீறிவிட்டது.',
      suggestion: 'Use smaller exponents or inputs (≤ 170!).',
      suggestionTa: 'சிறிய அடுக்குகள் அல்லது எண்களைப் பயன்படுத்தவும்.',
    );
  }
  if (lower.contains('exponent')) {
    return const ExpressionDiagnostic(
      code: DiagnosticCode.invalidExponent,
      title: 'Incomplete scientific exponent',
      titleTa: 'முழுமையற்ற அறிவியல் அடுக்கு',
      reason: 'Scientific notation requires digits after "e".',
      reasonTa: '"e" க்குப் பின் எண்கள் தேவை.',
      suggestion: 'Add exponent digits after "e" or remove "e".',
      suggestionTa: '"e" க்குப் பின் எண்களைச் சேர்க்கவும்.',
    );
  }

  return ExpressionDiagnostic(
    code: DiagnosticCode.syntaxError,
    title: 'Expression syntax error',
    titleTa: 'கோவை தொடரியல் பிழை',
    reason: msg,
    reasonTa: msg,
    suggestion: 'Check operators, parentheses, and numbers.',
    suggestionTa: 'குறியீடுகள், அடைப்புக்குறிகள் மற்றும் எண்களைச் சரிபார்க்கவும்.',
  );
}
`,
  },
  {
    path: 'FLUTTER/lib/backend/draco_evaluator.dart',
    group: 'backend',
    language: 'dart',
    description: 'Pure Dart recursive-descent expression parser, unit converter, and smart formatters.',
    content: `import 'dart:math' as math;
import 'draco_diagnostics.dart';
import 'draco_models.dart';

enum _TokenType { number, identifier, operator, lparen, rparen, comma }

class _Token {
  final _TokenType type;
  final String value;
  const _Token(this.type, this.value);
}

const Map<String, double> _kConstants = {
  'pi': math.pi,
  'e': math.e,
  'phi': 1.6180339887498949,
  'c': 299792458.0,
  'g': 9.80665,
};

double _toRad(double v, AngleUnit u) => switch (u) {
      AngleUnit.deg => v * math.pi / 180.0,
      AngleUnit.grad => v * math.pi / 200.0,
      AngleUnit.rad => v,
    };

double _fromRad(double v, AngleUnit u) => switch (u) {
      AngleUnit.deg => v * 180.0 / math.pi,
      AngleUnit.grad => v * 200.0 / math.pi,
      AngleUnit.rad => v,
    };

double _factorial(double n) {
  if (!n.isFinite || n < 0) throw const FormatException('Factorial requires a non-negative integer');
  if (n.floorToDouble() != n) throw const FormatException('Factorial requires an integer');
  if (n > 170) throw const FormatException('Value overflow');
  var acc = 1.0;
  for (var i = 2; i <= n.toInt(); i++) {
    acc *= i;
  }
  return acc;
}

String normalizeExpression(String raw) => raw
    .replaceAll('\u00d7', '*')
    .replaceAll('\u00f7', '/')
    .replaceAll('\u2212', '-')
    .replaceAll('\u2013', '-')
    .replaceAll('\u03c0', 'pi')
    .replaceAll('\u03c6', 'phi')
    .replaceAll('\u221a', 'sqrt')
    .replaceAll('\u221b', 'cbrt')
    .replaceAll(',', '')
    .trim();

List<_Token> _tokenize(String input, Map<String, double>? variables) {
  final src = normalizeExpression(input);
  final raw = <_Token>[];
  var i = 0;

  while (i < src.length) {
    final ch = src[i];
    if (ch.trim().isEmpty) {
      i++;
      continue;
    }
    if (RegExp(r'[0-9.]').hasMatch(ch)) {
      final buf = StringBuffer();
      var dots = 0;
      while (i < src.length && RegExp(r'[0-9.]').hasMatch(src[i])) {
        if (src[i] == '.') {
          dots++;
          if (dots > 1) throw const FormatException('Invalid number format');
        }
        buf.write(src[i]);
        i++;
      }
      if (i < src.length &&
          (src[i] == 'E' ||
              (src[i] == 'e' && i + 1 < src.length && RegExp(r'[0-9+\-]').hasMatch(src[i + 1])))) {
        final next = (i + 1 < src.length) ? src[i + 1] : '';
        if (next == '+' || next == '-' || RegExp(r'[0-9]').hasMatch(next)) {
          buf.write(src[i++]);
          if (i < src.length && (src[i] == '+' || src[i] == '-')) buf.write(src[i++]);
          var digits = 0;
          while (i < src.length && RegExp(r'[0-9]').hasMatch(src[i])) {
            buf.write(src[i++]);
            digits++;
          }
          if (digits == 0) throw const FormatException('Invalid exponent');
        }
      }
      raw.add(_Token(_TokenType.number, buf.toString()));
      continue;
    }
    if (RegExp(r'[a-zA-Z_]').hasMatch(ch)) {
      final buf = StringBuffer();
      while (i < src.length && RegExp(r'[a-zA-Z0-9_]').hasMatch(src[i])) {
        buf.write(src[i++]);
      }
      raw.add(_Token(_TokenType.identifier, buf.toString().toLowerCase()));
      continue;
    }
    if (ch == '(') {
      raw.add(const _Token(_TokenType.lparen, '('));
      i++;
      continue;
    }
    if (ch == ')') {
      raw.add(const _Token(_TokenType.rparen, ')'));
      i++;
      continue;
    }
    if (ch == ',') {
      raw.add(const _Token(_TokenType.comma, ','));
      i++;
      continue;
    }
    if ('+-*/^%!'.contains(ch)) {
      raw.add(_Token(_TokenType.operator, ch));
      i++;
      continue;
    }
    throw FormatException('Unsupported symbol "\$ch"');
  }

  // Insert implicit multiplication (e.g. 2pi, 2(3+4), x(x+1))
  final out = <_Token>[];
  for (final cur in raw) {
    if (out.isNotEmpty) {
      final prev = out.last;
      final prevIsVal = prev.type == _TokenType.number ||
          prev.type == _TokenType.rparen ||
          (prev.type == _TokenType.operator && (prev.value == '!' || prev.value == '%')) ||
          (prev.type == _TokenType.identifier &&
              (_kConstants.containsKey(prev.value) ||
                  (variables != null && variables.containsKey(prev.value))));
      final curStartsVal = cur.type == _TokenType.lparen ||
          cur.type == _TokenType.identifier ||
          cur.type == _TokenType.number;
      if (prevIsVal && curStartsVal) {
        out.add(const _Token(_TokenType.operator, '*'));
      }
    }
    out.add(cur);
  }
  return out;
}

double _callFn(String name, List<double> args, AngleUnit unit) {
  final x = args.isNotEmpty ? args[0] : 0.0;
  switch (name) {
    case 'sin':
      return math.sin(_toRad(x, unit));
    case 'cos':
      return math.cos(_toRad(x, unit));
    case 'tan':
      final rad = _toRad(x, unit);
      if (math.cos(rad).abs() < 1e-14) throw const FormatException('Undefined (tan asymptote)');
      return math.tan(rad);
    case 'asin':
      if (x < -1 || x > 1) throw const FormatException('Domain error: asin expects [-1, 1]');
      return _fromRad(math.asin(x), unit);
    case 'acos':
      if (x < -1 || x > 1) throw const FormatException('Domain error: acos expects [-1, 1]');
      return _fromRad(math.acos(x), unit);
    case 'atan':
      return _fromRad(math.atan(x), unit);
    case 'sinh':
      return (math.exp(x) - math.exp(-x)) / 2;
    case 'cosh':
      return (math.exp(x) + math.exp(-x)) / 2;
    case 'tanh':
      final ep = math.exp(x);
      final em = math.exp(-x);
      return (ep - em) / (ep + em);
    case 'sqrt':
      if (x < 0) throw const FormatException('Cannot take square root of negative');
      return math.sqrt(x);
    case 'cbrt':
      return x < 0 ? -math.pow(-x, 1 / 3).toDouble() : math.pow(x, 1 / 3).toDouble();
    case 'abs':
      return x.abs();
    case 'ln':
      if (x <= 0) throw const FormatException('Logarithm requires positive input');
      return math.log(x);
    case 'log':
      if (x <= 0) throw const FormatException('Logarithm requires positive input');
      return math.log(x) / math.ln10;
    case 'log2':
      if (x <= 0) throw const FormatException('Logarithm requires positive input');
      return math.log(x) / math.ln2;
    case 'exp':
      return math.exp(x);
    case 'floor':
      return x.floorToDouble();
    case 'ceil':
      return x.ceilToDouble();
    case 'round':
      return x.roundToDouble();
    case 'fact':
      return _factorial(x);
    case 'pow':
      return math.pow(x, args.length > 1 ? args[1] : 2).toDouble();
    default:
      throw FormatException('Unknown function "\$name"');
  }
}

String formatNumber(double value, {int maxDecimals = 10}) {
  if (!value.isFinite) {
    return value.isNaN ? 'Error' : (value > 0 ? '∞' : '-∞');
  }
  final abs = value.abs();
  if (abs == 0 || abs < 1e-13) return '0';
  if (abs >= 1e12 || abs < 1e-7) {
    return value.toStringAsExponential(6).replaceFirst(RegExp(r'\.?0+e'), 'e');
  }
  final fixed = value.toStringAsFixed(maxDecimals).replaceFirst(RegExp(r'\.?0+$'), '');
  final parts = fixed.split('.');
  final intPart = parts[0].replaceAllMapped(
    RegExp(r'\B(?=(\d{3})+(?!\d))'),
    (_) => ',',
  );
  return parts.length > 1 ? '\$intPart.\${parts[1]}' : intPart;
}

String formatConverterNumber(double value, {int maxDecimals = 4}) {
  if (!value.isFinite) return value.isNaN ? '—' : (value > 0 ? '∞' : '-∞');
  final abs = value.abs();
  if (abs == 0) return '0';
  if (abs < math.pow(10, -maxDecimals) || abs >= 1e12) {
    return value.toStringAsExponential(4).replaceFirst(RegExp(r'\.?0+e'), 'e');
  }
  return formatNumber(value, maxDecimals: maxDecimals);
}

EvaluationResult evaluateExpression(
  String raw, {
  AngleUnit angleUnit = AngleUnit.deg,
  Map<String, double>? variables,
}) {
  final trimmed = raw.trim();
  if (trimmed.isEmpty) {
    return const EvaluationResult(ok: true, value: 0, formatted: '0');
  }

  final varNames = variables?.keys.toList() ?? const <String>[];
  final preCheck = diagnoseExpressionStructure(trimmed, allowedVariables: varNames);
  if (preCheck != null) {
    return EvaluationResult(
      ok: false,
      formatted: '',
      error: preCheck.title,
      diagnostic: preCheck,
    );
  }

  try {
    final tokens = _tokenize(trimmed, variables);
    if (tokens.isEmpty) {
      return const EvaluationResult(ok: true, value: 0, formatted: '0');
    }
    var pos = 0;

    _Token? peek() => pos < tokens.length ? tokens[pos] : null;
    _Token consume() => tokens[pos++];

    late double Function() parseAddSub;
    late double Function() parseMulDiv;
    late double Function() parseUnary;
    late double Function() parsePower;
    late double Function() parsePostfix;
    late double Function() parsePrimary;

    parsePrimary = () {
      final tok = peek();
      if (tok == null) throw const FormatException('Incomplete expression');
      if (tok.type == _TokenType.number) {
        consume();
        final n = double.tryParse(tok.value);
        if (n == null) throw const FormatException('Invalid number');
        return n;
      }
      if (tok.type == _TokenType.identifier) {
        consume();
        if (peek()?.type == _TokenType.lparen) {
          consume();
          final args = <double>[];
          if (peek()?.type != _TokenType.rparen) {
            args.add(parseAddSub());
            while (peek()?.type == _TokenType.comma) {
              consume();
              args.add(parseAddSub());
            }
          }
          if (peek()?.type != _TokenType.rparen) {
            throw const FormatException('Missing closing parenthesis');
          }
          consume();
          return _callFn(tok.value, args, angleUnit);
        }
        if (variables != null && variables.containsKey(tok.value)) return variables[tok.value]!;
        if (_kConstants.containsKey(tok.value)) return _kConstants[tok.value]!;
        throw FormatException('Unknown identifier "\${tok.value}"');
      }
      if (tok.type == _TokenType.lparen) {
        consume();
        final inner = parseAddSub();
        if (peek()?.type != _TokenType.rparen) {
          throw const FormatException('Missing closing parenthesis');
        }
        consume();
        return inner;
      }
      throw FormatException('Unexpected token "\${tok.value}"');
    };

    parsePostfix = () {
      var v = parsePrimary();
      while (peek()?.type == _TokenType.operator && (peek()!.value == '!' || peek()!.value == '%')) {
        final op = consume().value;
        v = op == '!' ? _factorial(v) : v / 100.0;
      }
      return v;
    };

    parsePower = () {
      final base = parsePostfix();
      if (peek()?.type == _TokenType.operator && peek()!.value == '^') {
        consume();
        return math.pow(base, parseUnary()).toDouble();
      }
      return base;
    };

    parseUnary = () {
      if (peek()?.type == _TokenType.operator && peek()!.value == '+') {
        consume();
        return parseUnary();
      }
      if (peek()?.type == _TokenType.operator && peek()!.value == '-') {
        consume();
        return -parseUnary();
      }
      return parsePower();
    };

    parseMulDiv = () {
      var left = parseUnary();
      while (peek()?.type == _TokenType.operator && (peek()!.value == '*' || peek()!.value == '/')) {
        final op = consume().value;
        final right = parseUnary();
        if (op == '/') {
          if (right == 0) throw const FormatException('Cannot divide by zero');
          left /= right;
        } else {
          left *= right;
        }
      }
      return left;
    };

    parseAddSub = () {
      var left = parseMulDiv();
      while (peek()?.type == _TokenType.operator && (peek()!.value == '+' || peek()!.value == '-')) {
        final op = consume().value;
        final right = parseMulDiv();
        left = op == '+' ? left + right : left - right;
      }
      return left;
    };

    final value = parseAddSub();
    if (pos < tokens.length) throw FormatException('Unexpected "\${tokens[pos].value}"');
    if (!value.isFinite) throw const FormatException('Result is undefined');
    return EvaluationResult(ok: true, value: value, formatted: formatNumber(value));
  } catch (e) {
    final msg = e is FormatException ? e.message : e.toString();
    final diag = diagnoseExpression(
      trimmed,
      angleUnit: angleUnit,
      evalError: msg,
      allowedVariables: varNames,
    );
    return EvaluationResult(
      ok: false,
      formatted: '',
      error: diag?.title ?? msg,
      diagnostic: diag,
    );
  }
}

double convertUnit(double amount, UnitCategoryId categoryId, String fromUnitId, String toUnitId) {
  if (!amount.isFinite) return 0;
  if (fromUnitId == toUnitId) return amount;

  if (categoryId == UnitCategoryId.temperature) {
    var celsius = amount;
    if (fromUnitId == 'f') celsius = (amount - 32) * 5 / 9;
    else if (fromUnitId == 'k') celsius = amount - 273.15;
    else if (fromUnitId == 'r') celsius = (amount - 491.67) * 5 / 9;

    if (toUnitId == 'f') return celsius * 9 / 5 + 32;
    if (toUnitId == 'k') return celsius + 273.15;
    if (toUnitId == 'r') return (celsius + 273.15) * 9 / 5;
    return celsius;
  }

  final cat = kUnitCategories.firstWhere((c) => c.id == categoryId, orElse: () => kUnitCategories.first);
  final from = cat.units.firstWhere((u) => u.id == fromUnitId, orElse: () => cat.units.first);
  final to = cat.units.firstWhere((u) => u.id == toUnitId, orElse: () => cat.units.first);
  if (from.toBase == null || to.toBase == null) return amount;
  return (amount * from.toBase!) / to.toBase!;
}
`,
  },
  {
    path: 'FLUTTER/lib/backend/draco_graph_engine.dart',
    group: 'backend',
    language: 'dart',
    description: 'Pure Dart graphing engine supporting multi-series sampling, derivatives f\'(x), asymptote breaks, and auto-fit Y.',
    content: `import 'dart:math' as math;
import 'draco_evaluator.dart';
import 'draco_models.dart';

class GraphEquation {
  final String id;
  final String expression;
  final int colorValue;
  final bool visible;

  const GraphEquation({
    required this.id,
    required this.expression,
    required this.colorValue,
    this.visible = true,
  });

  GraphEquation copyWith({String? expression, int? colorValue, bool? visible}) =>
      GraphEquation(
        id: id,
        expression: expression ?? this.expression,
        colorValue: colorValue ?? this.colorValue,
        visible: visible ?? this.visible,
      );
}

class GraphViewport {
  final double xMin;
  final double xMax;
  final double yMin;
  final double yMax;

  const GraphViewport({
    this.xMin = -10,
    this.xMax = 10,
    this.yMin = -6,
    this.yMax = 6,
  });
}

class EquationStatus {
  final bool ok;
  final String? error;
  final ExpressionDiagnostic? diagnostic;
  final int validPoints;

  const EquationStatus({
    required this.ok,
    this.error,
    this.diagnostic,
    required this.validPoints,
  });
}

class GraphSeriesResult {
  final Map<String, List<OffsetPoint?>> series;
  final List<OffsetPoint?>? derivativeSeries;
  final Map<String, EquationStatus> statuses;

  const GraphSeriesResult({
    required this.series,
    this.derivativeSeries,
    required this.statuses,
  });
}

class OffsetPoint {
  final double x;
  final double y;
  const OffsetPoint(this.x, this.y);
}

const List<int> kGraphPalette = [
  0xFFC2410C, // Draco Ember
  0xFF0284C7, // Ocean Blue
  0xFF059669, // Emerald
  0xFF7C3AED, // Violet
  0xFFDB2777, // Rose
  0xFFCA8A04, // Amber
];

String stripEquationPrefix(String raw) {
  final trimmed = raw.trim();
  final match = RegExp(r'^(?:[a-zA-Z]\s*\(\s*x\s*\)|[a-zA-Z])\s*=\s*(.+)$').firstMatch(trimmed);
  return match != null ? match.group(1)!.trim() : trimmed;
}

double? evaluateDerivative(String rawExpression, double x, AngleUnit angleUnit) {
  final cleaned = stripEquationPrefix(rawExpression);
  if (cleaned.isEmpty || !x.isFinite) return null;
  final h = 1e-5 * math.max(1.0, x.abs());
  final plus = evaluateExpression(cleaned, angleUnit: angleUnit, variables: {'x': x + h});
  final minus = evaluateExpression(cleaned, angleUnit: angleUnit, variables: {'x': x - h});
  if (!plus.ok || !minus.ok || plus.value == null || minus.value == null) return null;
  final d = (plus.value! - minus.value!) / (2 * h);
  return d.isFinite ? d : null;
}

GraphViewport zoomViewport(GraphViewport vp, double factor) {
  final cx = (vp.xMin + vp.xMax) / 2;
  final cy = (vp.yMin + vp.yMax) / 2;
  final hw = math.max(0.05, math.min(5000.0, (vp.xMax - vp.xMin) * factor / 2));
  final hh = math.max(0.05, math.min(5000.0, (vp.yMax - vp.yMin) * factor / 2));
  return GraphViewport(xMin: cx - hw, xMax: cx + hw, yMin: cy - hh, yMax: cy + hh);
}

GraphViewport panViewport(GraphViewport vp, double dxFrac, double dyFrac) {
  final dx = (vp.xMax - vp.xMin) * dxFrac;
  final dy = (vp.yMax - vp.yMin) * dyFrac;
  return GraphViewport(xMin: vp.xMin + dx, xMax: vp.xMax + dx, yMin: vp.yMin + dy, yMax: vp.yMax + dy);
}

const Set<DiagnosticCode> _kSyntaxCodes = {
  DiagnosticCode.unmatchedOpenParen,
  DiagnosticCode.unmatchedCloseParen,
  DiagnosticCode.emptyParens,
  DiagnosticCode.trailingOperator,
  DiagnosticCode.leadingOperator,
  DiagnosticCode.duplicateOperator,
  DiagnosticCode.invalidDecimal,
  DiagnosticCode.invalidExponent,
  DiagnosticCode.unknownFunction,
  DiagnosticCode.unknownSymbol,
  DiagnosticCode.unsupportedChar,
  DiagnosticCode.missingOperand,
  DiagnosticCode.syntaxError,
};

GraphSeriesResult sampleEquations(
  List<GraphEquation> equations,
  GraphViewport vp,
  AngleUnit angleUnit, {
  int steps = 220,
  String? derivativeEquationId,
}) {
  final series = <String, List<OffsetPoint?>>{};
  final statuses = <String, EquationStatus>{};
  List<OffsetPoint?>? derivPts;

  final spanY = (vp.yMax - vp.yMin).abs();
  final maxAbs = math.max(spanY * 4, 30.0);
  final jumpThreshold = spanY * 1.4;

  for (final eq in equations) {
    final cleaned = stripEquationPrefix(eq.expression);
    if (!eq.visible || cleaned.isEmpty) {
      series[eq.id] = const [];
      statuses[eq.id] = const EquationStatus(ok: true, validPoints: 0);
      continue;
    }

    final pts = <OffsetPoint?>[];
    var valid = 0;
    var syntaxFailed = false;
    ExpressionDiagnostic? diag;
    double? prevY;

    for (var i = 0; i <= steps; i++) {
      final x = vp.xMin + (vp.xMax - vp.xMin) * (i / steps);
      final res = evaluateExpression(cleaned, angleUnit: angleUnit, variables: {'x': x});
      if (!res.ok || res.value == null || !res.value!.isFinite) {
        if (res.diagnostic != null && diag == null) diag = res.diagnostic;
        if (res.diagnostic != null && _kSyntaxCodes.contains(res.diagnostic!.code)) {
          syntaxFailed = true;
          diag = res.diagnostic;
        }
        pts.add(null);
        prevY = null;
        continue;
      }
      final y = res.value!;
      if (y.abs() > maxAbs) {
        pts.add(null);
        prevY = null;
        valid++;
        continue;
      }
      if (prevY != null && (y - prevY).abs() > jumpThreshold && y * prevY < 0) {
        pts.add(null);
        prevY = y;
        valid++;
        continue;
      }
      pts.add(OffsetPoint(x, y));
      prevY = y;
      valid++;
    }

    series[eq.id] = pts;
    if (syntaxFailed || (valid == 0 && diag != null)) {
      statuses[eq.id] = EquationStatus(
        ok: false,
        error: diag?.title ?? 'Invalid equation',
        diagnostic: diag,
        validPoints: valid,
      );
    } else {
      statuses[eq.id] = EquationStatus(ok: true, validPoints: valid);
    }

    if (derivativeEquationId == eq.id && !syntaxFailed) {
      final dList = <OffsetPoint?>[];
      double? prevDy;
      for (var i = 0; i <= steps; i++) {
        final x = vp.xMin + (vp.xMax - vp.xMin) * (i / steps);
        final dy = evaluateDerivative(cleaned, x, angleUnit);
        if (dy == null || dy.abs() > maxAbs) {
          dList.add(null);
          prevDy = null;
          continue;
        }
        if (prevDy != null && (dy - prevDy).abs() > jumpThreshold && dy * prevDy < 0) {
          dList.add(null);
          prevDy = dy;
          continue;
        }
        dList.add(OffsetPoint(x, dy));
        prevDy = dy;
      }
      derivPts = dList;
    }
  }

  return GraphSeriesResult(series: series, derivativeSeries: derivPts, statuses: statuses);
}

GraphViewport? computeAutoY(GraphSeriesResult sampled, GraphViewport vp) {
  var minY = double.infinity;
  var maxY = double.negativeInfinity;
  for (final list in sampled.series.values) {
    for (final p in list) {
      if (p == null) continue;
      if (p.y < minY) minY = p.y;
      if (p.y > maxY) maxY = p.y;
    }
  }
  if (sampled.derivativeSeries != null) {
    for (final p in sampled.derivativeSeries!) {
      if (p == null) continue;
      if (p.y < minY) minY = p.y;
      if (p.y > maxY) maxY = p.y;
    }
  }
  if (!minY.isFinite || !maxY.isFinite) return null;
  final span = math.max(1.0, maxY - minY);
  final pad = span * 0.15;
  return GraphViewport(xMin: vp.xMin, xMax: vp.xMax, yMin: minY - pad, yMax: maxY + pad);
}
`,
  },
  {
    path: 'FLUTTER/lib/backend/draco_i18n.dart',
    group: 'backend',
    language: 'dart',
    description: 'Complete offline English and Tamil localization strings (Condition 27).',
    content: `class DracoStrings {
  final bool isTamil;
  const DracoStrings(this.isTamil);

  String get appName => isTamil ? 'டிராகோ கணிப்பான்' : 'Draco Calculator';
  String get menu => isTamil ? 'பட்டியல்' : 'Menu';
  String get modes => isTamil ? 'கணிப்பான் முறைகள்' : 'Calculator Modes';
  String get expandSci => isTamil ? 'அறிவியல் விசைப்பலகை' : 'Expand scientific keypad';
  String get history => isTamil ? 'வரலாறு' : 'History';
  String get clear => isTamil ? 'அழி' : 'Clear';
  String get undo => isTamil ? 'மீட்டெடு' : 'Undo';
  String get copy => isTamil ? 'நகலெடு' : 'Copy';
  String get copied => isTamil ? 'நகலெடுக்கப்பட்டது' : 'Copied';
  String get memory => isTamil ? 'நினைவகம்' : 'Memory';
  String get settings => isTamil ? 'அமைப்புகள்' : 'Settings';
  String get filterHistory =>
      isTamil ? 'கணக்கீடு அல்லது முடிவைத் தேடு' : 'Filter expressions or results';
  String get noHistory => isTamil
      ? 'கணக்கீடுகள் இல்லை. = அழுத்தும்போது இங்கே சேமிக்கப்படும்.'
      : 'No calculations yet. Evaluated expressions appear here.';
  String get from => isTamil ? 'இருந்து' : 'From';
  String get to => isTamil ? 'வரை' : 'To';
  String get swap => isTamil ? 'மாற்று' : 'Swap';
  String get quick => isTamil ? 'விரைவு' : 'Quick';
  String get allUnits => isTamil ? 'அனைத்து அலகுகள்' : 'All Equivalent Units';
  String get graphingPlot => isTamil ? 'வரைபடம்' : 'Graphing Plot';
  String get equations => isTamil ? 'சமன்பாடுகள்' : 'Equations';
  String get add => isTamil ? 'சேர்' : 'Add';
  String get autoFitY => isTamil ? 'Y சீரமைப்பு' : 'Auto Fit Y';
  String get presets => isTamil ? 'எடுத்துக்காட்டுகள்' : 'Presets';
  String get expand => isTamil ? 'விரிவு' : 'Expand';
  String get restore => isTamil ? 'மீட்டமை' : 'Restore';
  String get resetLayout => isTamil ? 'அமைப்பை மீட்டமை' : 'Reset layout';
  String get appearance => isTamil ? 'தோற்றம்' : 'Appearance';
  String get classicTheme => isTamil ? 'கிளாசிக்' : 'Classic';
  String get dracoTheme => isTamil ? 'டிராகோ' : 'DRACO';
  String get light => isTamil ? 'வெளிச்சம்' : 'Light';
  String get dark => isTamil ? 'இருண்ட' : 'Dark';
  String get followSystem => isTamil ? 'கணினி' : 'System';
  String get language => isTamil ? 'மொழி' : 'Language';
  String get accessibility => isTamil ? 'அணுகல்தன்மை' : 'Accessibility';
  String get reducedMotion => isTamil ? 'குறைந்த அசைவு' : 'Reduced motion';
  String get performance => isTamil ? 'செயல்திறன்' : 'Performance';
  String get storage => isTamil ? 'சேமிப்பகம்' : 'Storage';
  String get clearCache => isTamil ? 'தற்காலிக வரலாறு அழி' : 'Clear local history';
  String get about => isTamil ? 'செயலியைப் பற்றி' : 'About';
  String get searchSettings => isTamil ? 'அமைப்புகளைத் தேடு...' : 'Search settings...';
}
`,
  },
  {
    path: 'FLUTTER/lib/backend/draco_prefs.dart',
    group: 'backend',
    language: 'dart',
    description: 'Device-local theme family, appearance mode, language, and accessibility preferences.',
    content: `import 'package:flutter/material.dart';
import 'package:shared_preferences/shared_preferences.dart';
import 'draco_models.dart';

class DracoPrefs extends ChangeNotifier {
  static const _kThemeFamily = 'draco_pref_theme_family_v2';
  static const _kAppearance = 'draco_pref_appearance_v2';
  static const _kLanguage = 'draco_pref_language_v2';
  static const _kReducedMotion = 'draco_pref_reduced_motion_v2';
  static const _kTextScale = 'draco_pref_text_scale_v2';

  DracoThemeFamily themeFamily = DracoThemeFamily.classic;
  DracoAppearanceMode appearanceMode = DracoAppearanceMode.dark;
  DracoLanguage language = DracoLanguage.en;
  bool reducedMotion = false;
  double textScale = 1.0;

  DracoPrefs() {
    _hydrate();
  }

  Future<void> _hydrate() async {
    try {
      final sp = await SharedPreferences.getInstance();
      final tf = sp.getString(_kThemeFamily);
      final ap = sp.getString(_kAppearance);
      final lg = sp.getString(_kLanguage);
      if (tf != null) themeFamily = DracoThemeFamily.values.byName(tf);
      if (ap != null) appearanceMode = DracoAppearanceMode.values.byName(ap);
      if (lg != null) language = DracoLanguage.values.byName(lg);
      reducedMotion = sp.getBool(_kReducedMotion) ?? false;
      textScale = (sp.getDouble(_kTextScale) ?? 1.0).clamp(0.85, 1.35);
      notifyListeners();
    } catch (_) {
      // Keep safe defaults
    }
  }

  Future<void> _persist() async {
    try {
      final sp = await SharedPreferences.getInstance();
      await sp.setString(_kThemeFamily, themeFamily.name);
      await sp.setString(_kAppearance, appearanceMode.name);
      await sp.setString(_kLanguage, language.name);
      await sp.setBool(_kReducedMotion, reducedMotion);
      await sp.setDouble(_kTextScale, textScale);
    } catch (_) {
      // Ignore persistence errors
    }
  }

  bool isTamil(BuildContext context) {
    if (language == DracoLanguage.ta) return true;
    if (language == DracoLanguage.en) return false;
    return Localizations.localeOf(context).languageCode.toLowerCase().startsWith('ta');
  }

  ThemeMode get themeMode => switch (appearanceMode) {
        DracoAppearanceMode.light => ThemeMode.light,
        DracoAppearanceMode.dark => ThemeMode.dark,
        DracoAppearanceMode.system => ThemeMode.system,
      };

  void setThemeFamily(DracoThemeFamily next) {
    themeFamily = next;
    _persist();
    notifyListeners();
  }

  void setAppearanceMode(DracoAppearanceMode next) {
    appearanceMode = next;
    _persist();
    notifyListeners();
  }

  void setLanguage(DracoLanguage next) {
    language = next;
    _persist();
    notifyListeners();
  }

  void setReducedMotion(bool value) {
    reducedMotion = value;
    _persist();
    notifyListeners();
  }

  void setTextScale(double value) {
    textScale = value.clamp(0.85, 1.35);
    _persist();
    notifyListeners();
  }

  void resetAppearance() {
    themeFamily = DracoThemeFamily.classic;
    appearanceMode = DracoAppearanceMode.dark;
    reducedMotion = false;
    textScale = 1.0;
    _persist();
    notifyListeners();
  }
}
`,
  },
  {
    path: 'FLUTTER/lib/backend/draco_backend.dart',
    group: 'backend',
    language: 'dart',
    description: 'Shared ChangeNotifier calculator service (evaluator, diagnostics, memory, angle unit, history with Undo).',
    content: `import 'dart:convert';
import 'package:flutter/foundation.dart';
import 'package:shared_preferences/shared_preferences.dart';
import 'draco_diagnostics.dart';
import 'draco_evaluator.dart';
import 'draco_models.dart';

class DracoBackend extends ChangeNotifier {
  static const _historyKey = 'draco_calculator_history_v1';
  static const _memoryKey = 'draco_calculator_memory_v1';
  static const _maxHistory = 60;

  String expression = '';
  String result = '0';
  String livePreview = '';
  String? error;
  ExpressionDiagnostic? errorDetail;
  bool justEvaluated = false;
  AngleUnit angleUnit = AngleUnit.deg;
  double memory = 0.0;
  List<HistoryEntry> history = [];

  DracoBackend() {
    _hydrate();
  }

  bool get hasMemory => memory != 0;

  Future<void> _hydrate() async {
    try {
      final prefs = await SharedPreferences.getInstance();
      final rawHistory = prefs.getString(_historyKey);
      if (rawHistory != null) {
        final list = jsonDecode(rawHistory) as List<dynamic>;
        history = list
            .map((e) => HistoryEntry.fromJson(e as Map<String, dynamic>))
            .take(_maxHistory)
            .toList();
      }
      memory = prefs.getDouble(_memoryKey) ?? 0.0;
      notifyListeners();
    } catch (_) {
      // Safe offline fallback
    }
  }

  Future<void> _persist() async {
    try {
      final prefs = await SharedPreferences.getInstance();
      await prefs.setString(
        _historyKey,
        jsonEncode(history.map((e) => e.toJson()).toList()),
      );
      await prefs.setDouble(_memoryKey, memory);
    } catch (_) {
      // Ignore storage failures
    }
  }

  void _recomputePreview() {
    if (expression.trim().isEmpty) {
      livePreview = '';
      error = null;
      errorDetail = null;
      return;
    }
    final evaluated = evaluateExpression(expression, angleUnit: angleUnit);
    if (evaluated.ok) {
      livePreview = evaluated.formatted;
      error = null;
      errorDetail = null;
    } else {
      livePreview = '';
    }
  }

  void appendToken(String token) {
    final isOp = ['+', '-', '×', '÷', '*', '/', '^'].contains(token);
    if (justEvaluated) {
      if (isOp) {
        expression = '\${result.replaceAll(',', '')}\$token';
      } else if (token == '.') {
        expression = '0.';
      } else {
        expression = token;
      }
      justEvaluated = false;
    } else if (token == '.' &&
        (expression.isEmpty || RegExp(r'[+\-×÷*/^(\s]$').hasMatch(expression))) {
      expression += '0.';
    } else if (isOp && expression.isEmpty && token != '-') {
      expression = '\${result.replaceAll(',', '')}\$token';
    } else {
      expression += token;
    }
    error = null;
    errorDetail = null;
    _recomputePreview();
    notifyListeners();
  }

  void backspace() {
    if (justEvaluated) {
      expression = '';
      justEvaluated = false;
      livePreview = '';
      error = null;
      errorDetail = null;
      notifyListeners();
      return;
    }
    final fnMatch = RegExp(
      r'(asin|acos|atan|sinh|cosh|tanh|sqrt|cbrt|log2|floor|ceil|fact|sin|cos|tan|log|abs|exp|ln)\($',
    ).firstMatch(expression);
    if (fnMatch != null) {
      expression = expression.substring(0, expression.length - fnMatch.group(0)!.length);
    } else if (expression.isNotEmpty) {
      expression = expression.substring(0, expression.length - 1);
    }
    error = null;
    errorDetail = null;
    _recomputePreview();
    notifyListeners();
  }

  void clearAll() {
    expression = '';
    result = '0';
    livePreview = '';
    error = null;
    errorDetail = null;
    justEvaluated = false;
    notifyListeners();
  }

  void dismissError() {
    error = null;
    errorDetail = null;
    notifyListeners();
  }

  void applySuggestedFix(
    String suggested, {
    DracoPlatform origin = DracoPlatform.android,
    DracoCalcMode mode = DracoCalcMode.standard,
  }) {
    expression = suggested;
    error = null;
    errorDetail = null;
    justEvaluated = false;
    evaluate(origin: origin, mode: mode);
  }

  void applyPercent() {
    final source = expression.trim().isNotEmpty ? expression.trim() : result.replaceAll(',', '');
    final eval = evaluateExpression(source, angleUnit: angleUnit);
    if (!eval.ok || eval.value == null) {
      error = eval.error ?? 'Invalid input';
      errorDetail = eval.diagnostic ?? diagnoseExpression(source, angleUnit: angleUnit, evalError: error);
      notifyListeners();
      return;
    }
    expression = '\$source%';
    result = formatNumber(eval.value! / 100.0);
    livePreview = '';
    error = null;
    errorDetail = null;
    justEvaluated = true;
    notifyListeners();
  }

  void applySquare() {
    final source = expression.trim().isNotEmpty ? expression.trim() : result.replaceAll(',', '');
    final eval = evaluateExpression(source, angleUnit: angleUnit);
    if (!eval.ok || eval.value == null) {
      error = eval.error ?? 'Invalid input';
      errorDetail = eval.diagnostic;
      notifyListeners();
      return;
    }
    expression = '(\$source)^2';
    result = formatNumber(eval.value! * eval.value!);
    livePreview = '';
    error = null;
    errorDetail = null;
    justEvaluated = true;
    notifyListeners();
  }

  void evaluate({
    DracoPlatform origin = DracoPlatform.android,
    DracoCalcMode mode = DracoCalcMode.standard,
  }) {
    if (expression.trim().isEmpty) return;
    final eval = evaluateExpression(expression, angleUnit: angleUnit);
    if (!eval.ok) {
      final diag = eval.diagnostic ??
          diagnoseExpression(expression, angleUnit: angleUnit, evalError: eval.error);
      error = diag?.title ?? eval.error ?? 'Syntax error';
      errorDetail = diag;
      livePreview = '';
      notifyListeners();
      return;
    }

    final entry = HistoryEntry(
      id: '\${DateTime.now().microsecondsSinceEpoch}',
      expression: expression,
      result: eval.formatted,
      mode: mode,
      angleUnit: angleUnit,
      origin: origin,
      timestamp: DateTime.now(),
    );
    result = eval.formatted;
    livePreview = '';
    error = null;
    errorDetail = null;
    justEvaluated = true;
    history = [entry, ...history].take(_maxHistory).toList();
    _persist();
    notifyListeners();
  }

  void setAngleUnit(AngleUnit unit) {
    angleUnit = unit;
    _recomputePreview();
    notifyListeners();
  }

  void cycleAngleUnit() {
    final next = switch (angleUnit) {
      AngleUnit.deg => AngleUnit.rad,
      AngleUnit.rad => AngleUnit.grad,
      AngleUnit.grad => AngleUnit.deg,
    };
    setAngleUnit(next);
  }

  double _currentValue() {
    if (expression.trim().isNotEmpty) {
      final eval = evaluateExpression(expression, angleUnit: angleUnit);
      if (eval.ok && eval.value != null) return eval.value!;
    }
    return double.tryParse(result.replaceAll(',', '')) ?? 0.0;
  }

  void memoryClear() {
    memory = 0;
    _persist();
    notifyListeners();
  }

  void memoryRecall() {
    final formatted = formatNumber(memory).replaceAll(',', '');
    if (justEvaluated || expression.isEmpty) {
      expression = formatted;
      justEvaluated = false;
    } else {
      expression += formatted;
    }
    _recomputePreview();
    notifyListeners();
  }

  void memoryAdd() {
    memory += _currentValue();
    _persist();
    notifyListeners();
  }

  void memorySubtract() {
    memory -= _currentValue();
    _persist();
    notifyListeners();
  }

  void memoryStore() {
    memory = _currentValue();
    _persist();
    notifyListeners();
  }

  void recallHistory(HistoryEntry entry) {
    expression = entry.expression;
    result = entry.result;
    angleUnit = entry.angleUnit;
    livePreview = '';
    error = null;
    errorDetail = null;
    justEvaluated = true;
    notifyListeners();
  }

  void removeHistoryItem(String id) {
    history = history.where((h) => h.id != id).toList();
    _persist();
    notifyListeners();
  }

  void clearHistory() {
    history = [];
    _persist();
    notifyListeners();
  }

  void restoreHistory(List<HistoryEntry> entries) {
    history = entries.take(_maxHistory).toList();
    _persist();
    notifyListeners();
  }
}
`,
  },
];
