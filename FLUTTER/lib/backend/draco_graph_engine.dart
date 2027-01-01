import 'dart:math' as math;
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
