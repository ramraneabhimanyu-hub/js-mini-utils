import test from 'node:test';
import assert from 'node:assert/strict';
import { LRUCache } from '../src/lruCache.mjs';

test('LRUCache evicts the least recently used entry when full', () => {
  const cache = new LRUCache(2);
  cache.set('a', 1);
  cache.set('b', 2);

  // Access 'a' so 'b' becomes the oldest
  assert.equal(cache.get('a'), 1);

  cache.set('c', 3);
  assert.equal(cache.has('b'), false);
  assert.equal(cache.get('a'), 1);
  assert.equal(cache.get('c'), 3);
  assert.equal(cache.size, 2);
});

test('LRUCache updates existing keys and handles delete/clear', () => {
  const cache = new LRUCache(2);
  cache.set('x', 10);
  cache.set('x', 20);
  assert.equal(cache.get('x'), 20);
  assert.equal(cache.size, 1);

  assert.equal(cache.delete('x'), true);
  assert.equal(cache.get('x'), undefined);

  cache.set('y', 30);
  cache.clear();
  assert.equal(cache.size, 0);
});

test('LRUCache validates maxSize', () => {
  assert.throws(() => new LRUCache(0), RangeError);
  assert.throws(() => new LRUCache(-3), RangeError);
});
