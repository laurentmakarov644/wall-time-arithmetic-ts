import { test } from 'node:test';
import assert from 'node:assert/strict';
import { addMinutes, addHours, formatTime, parseTime, WallTimeError } from '../src/core.js';

test('parseTime accepts valid times', () => {
  assert.equal(parseTime('00:00'), 0);
  assert.equal(parseTime('09:30'), 9 * 60 + 30);
  assert.equal(parseTime('23:59'), 23 * 60 + 59);
  assert.equal(parseTime('9:05'), 9 * 60 + 5);
});

test('parseTime rejects malformed times', () => {
  assert.throws(() => parseTime('24:00'), WallTimeError);
  assert.throws(() => parseTime('12:60'), WallTimeError);
  assert.throws(() => parseTime('12'), WallTimeError);
  assert.throws(() => parseTime('12:5'), WallTimeError);
  assert.throws(() => parseTime(123), WallTimeError);
  assert.throws(() => parseTime(''), WallTimeError);
});

test('formatTime pads and wraps', () => {
  assert.equal(formatTime(0), '00:00');
  assert.equal(formatTime(9 * 60 + 5), '09:05');
  assert.equal(formatTime(23 * 60 + 59), '23:59');
  assert.equal(formatTime(24 * 60), '00:00');
  assert.equal(formatTime(-1), '23:59');
  assert.equal(formatTime(-24 * 60), '00:00');
});

test('addMinutes carries across midnight', () => {
  assert.equal(addMinutes('23:30', 45), '00:15');
  assert.equal(addMinutes('00:15', -45), '23:30');
});

test('addMinutes wraps past 24 hours', () => {
  assert.equal(addMinutes('10:00', 24 * 60), '10:00');
  assert.equal(addMinutes('10:00', 25 * 60), '11:00');
  assert.equal(addMinutes('10:00', -25 * 60), '09:00');
});

test('addHours is equivalent to 60 minutes', () => {
  assert.equal(addHours('23:30', 1), '00:30');
  assert.equal(addHours('00:30', -1), '23:30');
  assert.equal(addHours('12:00', 36), '00:00');
});

test('addMinutes rejects non-integer deltas', () => {
  assert.throws(() => addMinutes('12:00', 1.5), WallTimeError);
  assert.throws(() => addMinutes('12:00', NaN), WallTimeError);
  assert.throws(() => addMinutes('12:00', Infinity), WallTimeError);
});

test('addHours rejects non-integer deltas', () => {
  assert.throws(() => addHours('12:00', 1.5), WallTimeError);
  assert.throws(() => addHours('12:00', NaN), WallTimeError);
  assert.throws(() => addHours('12:00', Infinity), WallTimeError);
});

test('addMinutes validates base time', () => {
  assert.throws(() => addMinutes('25:00', 1), WallTimeError);
  assert.throws(() => addMinutes('12:60', 1), WallTimeError);
});

test('addHours validates base time', () => {
  assert.throws(() => addHours('25:00', 1), WallTimeError);
  assert.throws(() => addHours('12:60', 1), WallTimeError);
});

test('addMinutes handles large positive and negative deltas', () => {
  assert.equal(addMinutes('00:00', 100000), formatTime(100000));
  assert.equal(addMinutes('00:00', -100000), formatTime(-100000));
});
