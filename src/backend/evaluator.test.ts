import assert from 'node:assert/strict';
import test from 'node:test';
import { convertUnit } from './evaluator';

function assertClose(actual: number, expected: number, eps = 1e-6, message?: string) {
  assert.ok(
    Math.abs(actual - expected) <= eps,
    message ?? `Expected ${actual} to be within ${eps} of ${expected}`,
  );
}

test('temperature conversions across C, F, K, and R', () => {
  assertClose(convertUnit(0, 'temperature', 'c', 'f'), 32);
  assertClose(convertUnit(100, 'temperature', 'c', 'f'), 212);
  assertClose(convertUnit(-40, 'temperature', 'c', 'f'), -40);
  assertClose(convertUnit(25, 'temperature', 'c', 'k'), 298.15);
  assertClose(convertUnit(0, 'temperature', 'k', 'c'), -273.15);
  assertClose(convertUnit(0, 'temperature', 'c', 'r'), 491.67);
  assertClose(convertUnit(491.67, 'temperature', 'r', 'c'), 0);
  assertClose(convertUnit(671.67, 'temperature', 'r', 'f'), 212);
  assertClose(convertUnit(37, 'temperature', 'c', 'f'), 98.6);
});

test('pressure conversions across Pa, kPa, MPa, bar, atm, psi, mmHg, Torr', () => {
  assertClose(convertUnit(1, 'pressure', 'atm', 'pa'), 101325);
  assertClose(convertUnit(1, 'pressure', 'atm', 'kpa'), 101.325);
  assertClose(convertUnit(1, 'pressure', 'atm', 'bar'), 1.01325);
  assertClose(convertUnit(1, 'pressure', 'atm', 'torr'), 760, 1e-5);
  assertClose(convertUnit(1, 'pressure', 'atm', 'mmhg'), 760.0021, 1e-2);
  assertClose(convertUnit(1, 'pressure', 'atm', 'psi'), 14.6959488, 1e-5);
  assertClose(convertUnit(1, 'pressure', 'bar', 'kpa'), 100);
  assertClose(convertUnit(1, 'pressure', 'mpa', 'bar'), 10);
});

test('area conversions across metric and imperial units', () => {
  assertClose(convertUnit(1, 'area', 'm2', 'cm2'), 10000);
  assertClose(convertUnit(1, 'area', 'm2', 'mm2'), 1000000);
  assertClose(convertUnit(1, 'area', 'ha', 'm2'), 10000);
  assertClose(convertUnit(1, 'area', 'km2', 'ha'), 100);
  assertClose(convertUnit(1, 'area', 'm2', 'ft2'), 10.7639104, 1e-5);
  assertClose(convertUnit(1, 'area', 'ft2', 'in2'), 144, 1e-5);
  assertClose(convertUnit(1, 'area', 'yd2', 'ft2'), 9, 1e-5);
  assertClose(convertUnit(1, 'area', 'mi2', 'ac'), 640, 1e-4);
});
