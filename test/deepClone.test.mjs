import test from "node:test";
import assert from "node:assert/strict";
import { deepClone, deepEqual } from "../src/deepClone.mjs";

test("deepClone clones nested objects, arrays, Date, Map, and Set", () => {
  const orig = { a: [1, { b: 2 }], d: new Date("2026-12-29T00:00:00Z"), m: new Map([["k", { x: 1 }]]), s: new Set([1, 2]) };
  const copy = deepClone(orig);
  copy.a[1].b = 99;
  copy.m.get("k").x = 42;
  assert.equal(orig.a[1].b, 2);
  assert.equal(orig.m.get("k").x, 1);
  assert.equal(copy.d.getTime(), orig.d.getTime());
  assert.deepEqual([...copy.s], [1, 2]);
});

test("deepClone handles circular references without crashing", () => {
  const obj = { name: "root" };
  obj.self = obj;
  const copy = deepClone(obj);
  assert.notEqual(copy, obj);
  assert.equal(copy.self, copy);
});

test("deepEqual compares nested structures accurately", () => {
  assert.equal(deepEqual({ a: [1, { b: 2 }] }, { a: [1, { b: 2 }] }), true);
  assert.equal(deepEqual({ a: [1, { b: 2 }] }, { a: [1, { b: 3 }] }), false);
  assert.equal(deepEqual(NaN, NaN), true);
});