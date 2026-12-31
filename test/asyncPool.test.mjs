import test from "node:test";
import assert from "node:assert/strict";
import { asyncPool, chunk } from "../src/asyncPool.mjs";

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

test("chunk splits array into fixed-size batches", () => {
  assert.deepEqual(chunk([1, 2, 3, 4, 5], 2), [[1, 2], [3, 4], [5]]);
  assert.throws(() => chunk([1, 2], 0), RangeError);
});

test("asyncPool preserves output order and respects concurrency limit", async () => {
  let active = 0;
  let maxActive = 0;
  const items = [30, 10, 25, 5, 15];

  const results = await asyncPool(2, items, async (ms, idx) => {
    active++;
    if (active > maxActive) maxActive = active;
    await sleep(ms);
    active--;
    return `${idx}:${ms}`;
  });

  assert.equal(maxActive, 2);
  assert.deepEqual(results, ["0:30", "1:10", "2:25", "3:5", "4:15"]);
});

test("asyncPool validates limit", async () => {
  await assert.rejects(() => asyncPool(0, [1], async (x) => x), RangeError);
});