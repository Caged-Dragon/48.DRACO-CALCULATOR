import test from 'node:test';
import assert from 'node:assert/strict';
import { evaluateExpression } from './evaluator';
import {
  computeAutoYDomain,
  DEFAULT_VIEWPORT,
  derivativeDataKey,
  evaluateDerivative,
  panViewport,
  sampleEquations,
  stripEquationPrefix,
  zoomViewport,
} from './graphEngine';

test('evaluateExpression supports variables and implicit multiplication', () => {
  const linear = evaluateExpression('2x + 3', 'RAD', { x: 4 });
  assert.equal(linear.ok, true);
  assert.equal(linear.value, 11);

  const quad = evaluateExpression('x^2 - 3x + 2', 'RAD', { x: 5 });
  assert.equal(quad.ok, true);
  assert.equal(quad.value, 12);

  const factored = evaluateExpression('x(x + 1)', 'RAD', { x: 3 });
  assert.equal(factored.ok, true);
  assert.equal(factored.value, 12);

  const trigRad = evaluateExpression('sin(x)', 'RAD', { x: Math.PI / 2 });
  assert.equal(trigRad.ok, true);
  assert.ok(Math.abs((trigRad.value ?? 0) - 1) < 1e-10);

  const trigDeg = evaluateExpression('sin(x)', 'DEG', { x: 90 });
  assert.equal(trigDeg.ok, true);
  assert.ok(Math.abs((trigDeg.value ?? 0) - 1) < 1e-10);
});

test('stripEquationPrefix removes y= and f(x)= prefixes', () => {
  assert.equal(stripEquationPrefix('y = x^2 + 1'), 'x^2 + 1');
  assert.equal(stripEquationPrefix('f(x) = sin(x)'), 'sin(x)');
  assert.equal(stripEquationPrefix('g(x)=2x'), '2x');
  assert.equal(stripEquationPrefix('cos(x)'), 'cos(x)');
});

test('evaluateDerivative matches analytical derivatives accurately', () => {
  const dQuad = evaluateDerivative('x^2', 3, 'RAD');
  assert.ok(dQuad !== null && Math.abs(dQuad - 6) < 1e-4);

  const dSin = evaluateDerivative('sin(x)', 0, 'RAD');
  assert.ok(dSin !== null && Math.abs(dSin - 1) < 1e-4);

  const dCubic = evaluateDerivative('3x^3 - 2x', 2, 'RAD');
  assert.ok(dCubic !== null && Math.abs(dCubic - 34) < 1e-3);

  const dLn = evaluateDerivative('ln(x)', 2, 'RAD');
  assert.ok(dLn !== null && Math.abs(dLn - 0.5) < 1e-4);

  assert.equal(evaluateDerivative('sqrt(x)', -4, 'RAD'), null);
});

test('sampleEquations produces points, breaks asymptotes, and reports invalid syntax', () => {
  const res = sampleEquations(
    [
      { id: 'eq1', expression: 'x^2', color: '#C2410C', visible: true },
      { id: 'eq2', expression: '1/x', color: '#0284C7', visible: true },
      { id: 'eq3', expression: 'sqrt(x)', color: '#059669', visible: true },
      { id: 'bad', expression: '2 + @x', color: '#DB2777', visible: true },
      { id: 'hid', expression: 'x', color: '#7C3AED', visible: false },
    ],
    DEFAULT_VIEWPORT,
    'RAD',
    100,
    'eq1',
  );

  assert.equal(res.data.length, 101);
  assert.equal(res.statuses.eq1.ok, true);
  assert.equal(res.statuses.eq2.ok, true);
  assert.equal(res.statuses.eq3.ok, true);
  assert.equal(res.statuses.bad.ok, false);
  assert.equal(res.statuses.hid.ok, true);

  // At x = -10, sqrt(x) must be null, x^2 must be clamped/null (100 > maxAbsRender=30)
  const negRow = res.data.find((p) => p.x === -10);
  assert.ok(negRow);
  assert.equal(negRow.eq3, null);

  // At x = 4, sqrt(4) = 2, x^2 = 16, and d/dx(x^2) = 8
  const posRow = res.data.find((p) => Math.abs(p.x - 4) < 1e-4);
  assert.ok(posRow);
  assert.equal(posRow.eq1, 16);
  assert.equal(posRow.eq3, 2);
  const dVal = posRow[derivativeDataKey('eq1')];
  assert.ok(typeof dVal === 'number' && Math.abs(dVal - 8) < 1e-3);

  // Non-active equations must not get derivative keys
  assert.equal(posRow[derivativeDataKey('eq2')], undefined);

  // Hidden series values are null
  assert.equal(posRow.hid, null);
});

test('zoomViewport and panViewport preserve geometry cleanly', () => {
  const zoomedIn = zoomViewport(DEFAULT_VIEWPORT, 0.5);
  assert.equal(zoomedIn.xMin, -5);
  assert.equal(zoomedIn.xMax, 5);
  assert.equal(zoomedIn.yMin, -3);
  assert.equal(zoomedIn.yMax, 3);

  const panned = panViewport(DEFAULT_VIEWPORT, 0.25, -0.5);
  assert.equal(panned.xMin, -5);
  assert.equal(panned.xMax, 15);
  assert.equal(panned.yMin, -12);
  assert.equal(panned.yMax, 0);
});

test('computeAutoYDomain computes padded domain ignoring nulls', () => {
  const eqs = [{ id: 's', expression: 'sin(x)', color: '#C2410C', visible: true }];
  const res = sampleEquations(eqs, DEFAULT_VIEWPORT, 'RAD', 200);
  const domain = computeAutoYDomain(res.data, eqs);
  assert.ok(domain);
  assert.ok(domain[0] < -1);
  assert.ok(domain[1] > 1);
  assert.equal(computeAutoYDomain([{ x: 0, s: null }], eqs), null);
});
