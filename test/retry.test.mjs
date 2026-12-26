import test from 'node:test';
import assert from 'node:assert/strict';
import { retry, withTimeout } from '../src/retry.mjs';

test('retry returns immediately on first success', async () => {
  let calls = 0;
  const res = await retry(async (attempt) => {
    calls++;
    assert.equal(attempt, 1);
    return 'ok';
  });
  assert.equal(res, 'ok');
  assert.equal(calls, 1);
});

test('retry recovers after transient failures', async () => {
  const attempts = [];
  const res = await retry(
    async (attempt) => {
      attempts.push(attempt);
      if (attempt < 3) throw new Error('flaky');
      return 42;
    },
    { retries: 3, delayMs: 5 }
  );
  assert.equal(res, 42);
  assert.deepEqual(attempts, [1, 2, 3]);
});

test('retry throws last error when retries exhausted', async () => {
  let calls = 0;
  await assert.rejects(
    () =>
      retry(
        async () => {
          calls++;
          throw new Error(`fail-${calls}`);
        },
        { retries: 2, delayMs: 1 }
      ),
    /fail-3/
  );
  assert.equal(calls, 3);
});

test('retry stops early when shouldRetry returns false', async () => {
  let calls = 0;
  await assert.rejects(
    () =>
      retry(
        async () => {
          calls++;
          throw new Error('fatal-400');
        },
        { retries: 4, delayMs: 1, shouldRetry: (e) => !e.message.includes('400') }
      ),
    /fatal-400/
  );
  assert.equal(calls, 1);
});

test('withTimeout resolves when promise finishes in time', async () => {
  const val = await withTimeout(
    new Promise((r) => setTimeout(() => r('fast'), 5)),
    200
  );
  assert.equal(val, 'fast');
});

test('withTimeout rejects when operation exceeds timeout', async () => {
  await assert.rejects(
    () => withTimeout(new Promise((r) => setTimeout(() => r('slow'), 100)), 10, 'RPC timeout'),
    /RPC timeout/
  );
});