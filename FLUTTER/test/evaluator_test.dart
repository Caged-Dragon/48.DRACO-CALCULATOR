import 'package:flutter_test/flutter_test.dart';
import 'package:draco_calculator/backend/draco_evaluator.dart';
import 'package:draco_calculator/backend/draco_models.dart';

void main() {
  test('large whole results are shown in full', () {
    expect(evaluateExpression('358312+29643436643455').formatted, '29,643,437,001,767');
  });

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
