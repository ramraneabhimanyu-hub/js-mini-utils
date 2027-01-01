import test from "node:test";
import assert from "node:assert/strict";
import { createLRUCache } from "../src/lruCache.mjs";

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

test("createLRUCache evicts least recently used key on overflow", () => {
  const cache = createLRUCache(2);
  cache.set("a", 1);
  cache.set("b", 2);
  assert.equal(cache.get("a"), 1); // refreshes "a"
  cache.set("c", 3); // evicts "b"
  assert.equal(cache.has("b"), false);
  assert.equal(cache.get("a"), 1);
  assert.equal(cache.get("c"), 3);
  assert.equal(cache.size, 2);
});

test("createLRUCache expires entries after ttlMs", async () => {
  const cache = createLRUCache(5, { ttlMs: 30 });
  cache.set("token", "xyz");
  assert.equal(cache.get("token"), "xyz");
  await sleep(50);
  assert.equal(cache.has("token"), false);
  assert.equal(cache.get("token"), undefined);
});

test("createLRUCache validates options and supports delete/clear", () => {
  assert.throws(() => createLRUCache(0), RangeError);
  assert.throws(() => createLRUCache(2, { ttlMs: -5 }), RangeError);
  const cache = createLRUCache(3);
  cache.set("k1", 10);
  cache.set("k2", 20);
  assert.equal(cache.delete("k1"), true);
  assert.equal(cache.size, 1);
  cache.clear();
  assert.equal(cache.size, 0);
});