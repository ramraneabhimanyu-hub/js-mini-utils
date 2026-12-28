import test from "node:test";
import assert from "node:assert/strict";
import { debounce, throttle } from "../src/debounce.mjs";

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

test("debounce collapses rapid calls into one", async () => {
  const calls = [];
  const fn = debounce((v) => calls.push(v), 30);
  fn(1);
  fn(2);
  fn(3);
  await sleep(60);
  assert.deepEqual(calls, [3]);
});

test("debounce cancel prevents execution and flush runs immediately", () => {
  const calls = [];
  const fn = debounce((v) => calls.push(v), 50);
  fn("a");
  fn.cancel();
  fn("b");
  fn.flush();
  assert.deepEqual(calls, ["b"]);
});

test("throttle limits calls within interval", async () => {
  let count = 0;
  const fn = throttle(() => ++count, 40);
  fn();
  fn();
  fn();
  assert.equal(count, 1);
  await sleep(50);
  fn();
  assert.equal(count, 2);
});