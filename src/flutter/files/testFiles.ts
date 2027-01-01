import type { BlueprintFile } from '../blueprintFiles';

export const TEST_FILES: BlueprintFile[] = [
  {
    path: 'FLUTTER/test/evaluator_test.dart',
    group: 'tests',
    language: 'dart',
    description: 'Unit tests for expression parser, trig angle modes, unit converter, and scientific formatting.',
    content: `import 'package:flutter_test/flutter_test.dart';
import 'package:draco_calculator/backend/draco_evaluator.dart';
import 'package:draco_calculator/backend/draco_models.dart';

void main() {
  test('basic arithmetic and precedence', () {
    expect(evaluateExpression('2+3×4').value, 14);
    expect(evaluateExpression('(2+3)×4').value, 20);
    expect(evaluateExpression('28×28').formatted, '784');
  });

  test('trigonometry respects DEG and RAD', () {
    expect(evaluateExpression('sin(30)', angleUnit: AngleUnit.deg).value, closeTo(0.5, 1e-9));
    expect(evaluateExpression('sin(pi/2)', angleUnit: AngleUnit.rad).value, closeTo(1.0, 1e-9));
  });

  test('implicit multiplication and factorial', () {
    expect(evaluateExpression('2(3+4)').value, 14);
    expect(evaluateExpression('5!').value, 120);
  });

  test('temperature, pressure, area, and energy conversions', () {
    expect(convertUnit(0, UnitCategoryId.temperature, 'c', 'f'), closeTo(32, 1e-9));
    expect(convertUnit(0, UnitCategoryId.temperature, 'c', 'r'), closeTo(491.67, 1e-6));
    expect(convertUnit(1, UnitCategoryId.pressure, 'atm', 'kpa'), closeTo(101.325, 1e-6));
    expect(convertUnit(1, UnitCategoryId.area, 'ha', 'm2'), closeTo(10000, 1e-6));
    final kwh = convertUnit(25, UnitCategoryId.energy, 'j', 'kwh');
    expect(formatConverterNumber(kwh), '6.9444e-6');
  });
}
`,
  },
  {
    path: 'FLUTTER/test/diagnostics_test.dart',
    group: 'tests',
    language: 'dart',
    description: 'Unit tests for Damerau-Levenshtein typo suggestions, syntax checks, and domain error auto-fixes.',
    content: `import 'package:flutter_test/flutter_test.dart';
import 'package:draco_calculator/backend/draco_evaluator.dart';
import 'package:draco_calculator/backend/draco_models.dart';

void main() {
  test('detects transposed function typo sni(30)', () {
    final res = evaluateExpression('sni(30)');
    expect(res.ok, isFalse);
    expect(res.diagnostic?.code, DiagnosticCode.unknownFunction);
    expect(res.diagnostic?.suggestedExpression, 'sin(30)');
  });

  test('detects duplicate operator 5++3', () {
    final res = evaluateExpression('5++3');
    expect(res.ok, isFalse);
    expect(res.diagnostic?.code, DiagnosticCode.duplicateOperator);
    expect(res.diagnostic?.suggestedExpression, '5+3');
  });

  test('detects unmatched parenthesis and suggests closing', () {
    final res = evaluateExpression('sin(30');
    expect(res.ok, isFalse);
    expect(res.diagnostic?.code, DiagnosticCode.unmatchedOpenParen);
    expect(res.diagnostic?.suggestedExpression, 'sin(30)');
  });

  test('detects sqrt negative and offers positive auto-fix', () {
    final res = evaluateExpression('sqrt(-9)');
    expect(res.ok, isFalse);
    expect(res.diagnostic?.code, DiagnosticCode.sqrtNegative);
    expect(res.diagnostic?.suggestedExpression, 'sqrt(9)');
  });

  test('detects division by zero', () {
    final res = evaluateExpression('9/0');
    expect(res.ok, isFalse);
    expect(res.diagnostic?.code, DiagnosticCode.divisionByZero);
  });
}
`,
  },
  {
    path: 'FLUTTER/test/graph_engine_test.dart',
    group: 'tests',
    language: 'dart',
    description: 'Unit tests for equation sampling, numerical derivatives, asymptote breaks, and structured errors.',
    content: `import 'package:flutter_test/flutter_test.dart';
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
`,
  },
  {
    path: 'FLUTTER/test/widget_test.dart',
    group: 'tests',
    language: 'dart',
    description: 'Flutter widget smoke test verifying keypad interaction and display output.',
    content: `import 'package:flutter_test/flutter_test.dart';
import 'package:draco_calculator/backend/draco_backend.dart';
import 'package:draco_calculator/backend/draco_prefs.dart';
import 'package:draco_calculator/frontends/android/android_app.dart';

void main() {
  testWidgets('renders Classic Home and evaluates 7+8', (tester) async {
    final backend = DracoBackend();
    final prefs = DracoPrefs();
    await tester.pumpWidget(DracoAndroidApp(backend: backend, prefs: prefs));
    await tester.pumpAndSettle();

    await tester.tap(find.text('7'));
    await tester.pump();
    await tester.tap(find.text('+'));
    await tester.pump();
    await tester.tap(find.text('8'));
    await tester.pump();
    await tester.tap(find.text('='));
    await tester.pumpAndSettle();

    expect(backend.result, '15');
  });
}
`,
  },
];
