import 'dart:math' as math;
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
    .replaceAll('×', '*')
    .replaceAll('÷', '/')
    .replaceAll('−', '-')
    .replaceAll('–', '-')
    .replaceAll('π', 'pi')
    .replaceAll('φ', 'phi')
    .replaceAll('√', 'sqrt')
    .replaceAll('∛', 'cbrt')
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
    throw FormatException('Unsupported symbol "$ch"');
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
      throw FormatException('Unknown function "$name"');
  }
}

String formatNumber(double value, {int maxDecimals = 10}) {
  if (!value.isFinite) {
    return value.isNaN ? 'Error' : (value > 0 ? '∞' : '-∞');
  }
  final abs = value.abs();
  if (abs == 0 || abs < 1e-13) return '0';
  if (abs >= 1e15 || abs < 1e-7) {
    return value.toStringAsExponential(6).replaceFirst(RegExp(r'\.?0+e'), 'e');
  }
  // Above 1e12 a double no longer carries more than a few decimals.
  final decimals = abs >= 1e12 ? math.min(maxDecimals, 2) : maxDecimals;
  final fixed = value.toStringAsFixed(decimals).replaceFirst(RegExp(r'\.?0+$'), '');
  final parts = fixed.split('.');
  final intPart = parts[0].replaceAllMapped(
    RegExp(r'\B(?=(\d{3})+(?!\d))'),
    (_) => ',',
  );
  return parts.length > 1 ? '$intPart.${parts[1]}' : intPart;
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
        throw FormatException('Unknown identifier "${tok.value}"');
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
      throw FormatException('Unexpected token "${tok.value}"');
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
    if (pos < tokens.length) throw FormatException('Unexpected "${tokens[pos].value}"');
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
    if (fromUnitId == 'f') {
      celsius = (amount - 32) * 5 / 9;
    } else if (fromUnitId == 'k') {
      celsius = amount - 273.15;
    } else if (fromUnitId == 'r') {
      celsius = (amount - 491.67) * 5 / 9;
    }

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
