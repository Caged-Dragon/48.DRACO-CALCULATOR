import assert from 'node:assert/strict';
import test from 'node:test';
import { diagnoseExpression } from './diagnostics';
import { evaluateExpression, formatConverterNumber } from './evaluator';

test('diagnostics identify unmatched parentheses and suggest closing fix', () => {
  const open = evaluateExpression('sin(30', 'DEG');
  assert.equal(open.ok, false);
  assert.equal(open.diagnostic?.code, 'UNMATCHED_OPEN_PAREN');
  assert.equal(open.diagnostic?.suggestedExpression, 'sin(30)');
  assert.ok(open.diagnostic?.reason.includes('unclosed'));

  const extra = evaluateExpression('2+3)', 'DEG');
  assert.equal(extra.ok, false);
  assert.equal(extra.diagnostic?.code, 'UNMATCHED_CLOSE_PAREN');
  assert.equal(extra.diagnostic?.suggestedExpression, '2+3');
});

test('diagnostics catch duplicate, trailing, leading operators and invalid decimals', () => {
  const dup = evaluateExpression('5++3', 'DEG');
  assert.equal(dup.ok, false);
  assert.equal(dup.diagnostic?.code, 'DUPLICATE_OPERATOR');
  assert.equal(dup.diagnostic?.suggestedExpression, '5+3');

  const trail = evaluateExpression('12×', 'DEG');
  assert.equal(trail.ok, false);
  assert.equal(trail.diagnostic?.code, 'TRAILING_OPERATOR');
  assert.equal(trail.diagnostic?.suggestedExpression, '12');

  const lead = evaluateExpression('×5', 'DEG');
  assert.equal(lead.ok, false);
  assert.equal(lead.diagnostic?.code, 'LEADING_OPERATOR');
  assert.equal(lead.diagnostic?.suggestedExpression, '5');

  const dec = evaluateExpression('3.14.2+1', 'DEG');
  assert.equal(dec.ok, false);
  assert.equal(dec.diagnostic?.code, 'INVALID_DECIMAL');
  assert.equal(dec.diagnostic?.suggestedExpression, '3.142+1');
});

test('diagnostics suggest closest function names and allow valid unary negative after operators', () => {
  const typo = evaluateExpression('sni(30)', 'DEG');
  assert.equal(typo.ok, false);
  assert.equal(typo.diagnostic?.code, 'UNKNOWN_FUNCTION');
  assert.equal(typo.diagnostic?.suggestedExpression, 'sin(30)');

  const sqt = evaluateExpression('sqt(9)', 'DEG');
  assert.equal(sqt.ok, false);
  assert.equal(sqt.diagnostic?.suggestedExpression, 'sqrt(9)');

  // Valid unary negative after *, /, ^
  const validNeg = evaluateExpression('5*-2', 'DEG');
  assert.equal(validNeg.ok, true);
  assert.equal(validNeg.value, -10);
});

test('diagnostics explain math domain errors clearly in English and Tamil', () => {
  const div0 = evaluateExpression('10÷0', 'DEG');
  assert.equal(div0.ok, false);
  assert.equal(div0.diagnostic?.code, 'DIVISION_BY_ZERO');
  assert.ok(div0.diagnostic?.reasonTa.length);

  const negSqrt = evaluateExpression('sqrt(-9)', 'DEG');
  assert.equal(negSqrt.ok, false);
  assert.equal(negSqrt.diagnostic?.code, 'SQRT_NEGATIVE');
  assert.equal(negSqrt.diagnostic?.suggestedExpression, 'sqrt(9)');

  const badLog = evaluateExpression('ln(-5)', 'DEG');
  assert.equal(badLog.ok, false);
  assert.equal(badLog.diagnostic?.code, 'LOG_DOMAIN');
  assert.equal(badLog.diagnostic?.suggestedExpression, 'ln(5)');

  const badAsin = evaluateExpression('asin(2)', 'DEG');
  assert.equal(badAsin.ok, false);
  assert.equal(badAsin.diagnostic?.code, 'INV_TRIG_DOMAIN');

  const empty = diagnoseExpression('sin()', 'DEG');
  assert.equal(empty?.code, 'EMPTY_PARENS');
});

test('formatConverterNumber preserves tiny non-zero unit conversions', () => {
  assert.equal(formatConverterNumber(0), '0');
  assert.equal(formatConverterNumber(0.025, 4), '0.025');
  assert.equal(formatConverterNumber(25 / 3600000, 4), '6.9444e-6');
  assert.equal(formatConverterNumber(25 / 3600, 4), '0.0069');
});
