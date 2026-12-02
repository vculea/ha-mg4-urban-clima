import assert from 'node:assert/strict';
import { test } from 'node:test';

import {
  canArm,
  canCancel,
  clampTemperature,
  startProblem,
  toInputValue,
  toIso,
} from '../src/schedule.ts';

test('an instant round-trips through the local input value to the same minute', () => {
  const iso = new Date(2026, 11, 3, 7, 30).toISOString();
  const input = toInputValue(iso);
  assert.equal(input, '2026-12-03T07:30');
  assert.equal(toIso(input), iso);
});

test('empty or invalid input is not a time', () => {
  assert.equal(toInputValue(null), '');
  assert.equal(toInputValue('nonsense'), '');
  assert.equal(toIso(''), null);
  assert.equal(toIso('nonsense'), null);
});

test('a start must be set and in the future', () => {
  const now = new Date(2026, 11, 3, 7, 0).getTime();
  assert.equal(startProblem('', now), 'missing');
  assert.equal(startProblem('2026-12-03T06:59', now), 'past');
  assert.equal(startProblem('2026-12-03T07:00', now), 'past');
  assert.equal(startProblem('2026-12-03T07:01', now), null);
});

test('temperature stays within the car range and on its step', () => {
  assert.equal(clampTemperature(40, 17, 33, 1), 33);
  assert.equal(clampTemperature(10, 17, 33, 1), 17);
  assert.equal(clampTemperature(21.4, 17, 33, 1), 21);
  assert.equal(clampTemperature(21.5, 16, 32, 0.5), 21.5);
});

test('a running session can only be cancelled', () => {
  assert.equal(canArm('idle'), true);
  assert.equal(canArm('armed'), true);
  assert.equal(canArm('running'), false);
  assert.equal(canArm('refreshing'), false);
  assert.equal(canCancel('idle'), false);
  assert.equal(canCancel('running'), true);
});
