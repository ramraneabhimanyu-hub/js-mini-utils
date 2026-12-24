import test from 'node:test';
import assert from 'node:assert/strict';
import { debounce, throttle } from '../src/debounce.mjs';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

test('debounce runs only once with the latest arguments', async () => {
  const calls = [];
  const fn = debounce((val) => calls.push(val), 40);

  fn('a');
  fn('b');
  fn('c');
  assert.deepEqual(calls, []);

  await sleep(65);
  assert.deepEqual(calls, ['c']);
});

test('debounce supports cancel() and flush()', async () => {
  const calls = [];
  const fn = debounce((val) => calls.push(val), 80);

  fn('x');
  fn.cancel();
  await sleep(100);
  assert.deepEqual(calls, []);

  fn('y');
  fn.flush();
  assert.deepEqual(calls, ['y']);
});

test('throttle limits execution frequency', async () => {
  let count = 0;
  const fn = throttle(() => { count += 1; }, 60);

  fn();
  fn();
  fn();
  assert.equal(count, 1);

  await sleep(75);
  fn();
  assert.equal(count, 2);
});
