import test from 'node:test';
import assert from 'node:assert/strict';
import { retryAsync } from '../src/retry.mjs';

test('retryAsync succeeds after transient failures', async () => {
  let calls = 0;
  const result = await retryAsync(
    async () => {
      calls++;
      if (calls < 3) throw new Error('temporary failure');
      return 'ok';
    },
    { retries: 3, baseDelayMs: 5, jitter: false }
  );
  assert.equal(result, 'ok');
  assert.equal(calls, 3);
});

test('retryAsync stops immediately when shouldRetry returns false', async () => {
  let calls = 0;
  await assert.rejects(
    () =>
      retryAsync(
        async () => {
          calls++;
          throw new Error('fatal');
        },
        { retries: 3, baseDelayMs: 5, shouldRetry: () => false }
      ),
    /fatal/
  );
  assert.equal(calls, 1);
});
