import 'package:flutter_test/flutter_test.dart';
import 'package:draco_calculator/backend/draco_graph_engine.dart';
import 'package:draco_calculator/backend/draco_models.dart';

void main() {
  test('strips equation prefix cleanly', () {
    expect(stripEquationPrefix('f(x) = x^2 + 1'), 'x^2 + 1');
    expect(stripEquationPrefix('y = sin(x)'), 'sin(x)');
  });

  test('samples valid curve and computes derivative f\'(x)', () {
    const eq = GraphEquation(id: 'q1', expression: 'x^2', colorValue: 0xFFC2410C);
    final res = sampleEquations([eq], const GraphViewport(), AngleUnit.rad, derivativeEquationId: 'q1');
    expect(res.statuses['q1']?.ok, isTrue);
    expect(res.derivativeSeries, isNotNull);
    expect(evaluateDerivative('x^2', 3, AngleUnit.rad), closeTo(6, 1e-3));
  });

  test('reports structured diagnostic for invalid graph equation', () {
    const eq = GraphEquation(id: 'bad', expression: 'sni(x)', colorValue: 0xFF0284C7);
    final res = sampleEquations([eq], const GraphViewport(), AngleUnit.rad);
    expect(res.statuses['bad']?.ok, isFalse);
    expect(res.statuses['bad']?.diagnostic?.suggestedExpression, 'sin(x)');
  });
}
