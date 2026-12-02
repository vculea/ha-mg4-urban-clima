import assert from 'node:assert/strict';
import { test } from 'node:test';

import {
  canArm,
  canCancel,
  startProblem,
  toInputValue,
  toIso,
  validTemperature,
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

test('only nonempty temperatures within the car range and on its step are accepted', () => {
  assert.equal(validTemperature('13', 17, 33, 1), false);
  assert.equal(validTemperature('34', 17, 33, 1), false);
  assert.equal(validTemperature('', 17, 33, 1), false);
  assert.equal(validTemperature('21.4', 17, 33, 1), false);
  assert.equal(validTemperature('17', 17, 33, 1), true);
  assert.equal(validTemperature('33', 17, 33, 1), true);
  assert.equal(validTemperature('21.5', 16, 32, 0.5), true);
  assert.equal(validTemperature('0.3', 0.1, 1, 0.1), true);
  assert.equal(validTemperature('13', 10, 33, 1), true);
});

test('a running session can only be cancelled', () => {
  assert.equal(canArm('idle'), true);
  assert.equal(canArm('armed'), true);
  assert.equal(canArm('running'), false);
  assert.equal(canArm('refreshing'), false);
  assert.equal(canCancel('idle'), false);
  assert.equal(canCancel('running'), true);
});
