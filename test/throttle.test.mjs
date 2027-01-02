import test from "node:test";
import assert from "node:assert/strict";
import { throttle } from "../src/throttle.mjs";

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

test("throttle invokes immediately on leading edge and once on trailing edge with latest args", async () => {
  const calls = [];
  const fn = throttle((x) => calls.push(x), 50);

  fn("a");
  fn("b");
  fn("c");
  assert.deepEqual(calls, ["a"]);

  await sleep(75);
  assert.deepEqual(calls, ["a", "c"]);
});

test("throttle supports leading: false", async () => {
  const calls = [];
  const fn = throttle((x) => calls.push(x), 40, { leading: false, trailing: true });

  fn(1);
  fn(2);
  assert.deepEqual(calls, []);

  await sleep(65);
  assert.deepEqual(calls, [2]);
});

test("throttle supports trailing: false", async () => {
  const calls = [];
  const fn = throttle((x) => calls.push(x), 40, { leading: true, trailing: false });

  fn("first");
  fn("ignored");
  await sleep(65);
  assert.deepEqual(calls, ["first"]);
});

test("throttle cancel() drops pending call, flush() runs it immediately, and validates inputs", async () => {
  const calls = [];
  const fn = throttle((x) => calls.push(x), 60);

  fn("start");
  fn("canceled");
  fn.cancel();
  await sleep(80);
  assert.deepEqual(calls, ["start"]);

  fn("go");
  fn("flushed");
  fn.flush();
  assert.deepEqual(calls, ["start", "go", "flushed"]);

  assert.throws(() => throttle(null, 10), TypeError);
  assert.throws(() => throttle(() => {}, -1), RangeError);
});