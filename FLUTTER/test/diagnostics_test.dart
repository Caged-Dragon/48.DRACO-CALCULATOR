import 'package:flutter_test/flutter_test.dart';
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
