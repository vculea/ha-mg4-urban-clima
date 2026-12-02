import assert from 'node:assert/strict';
import { test } from 'node:test';

import { validTemperature } from '../src/schedule.ts';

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
