export function createLRUCache(maxSize, { ttlMs = 0 } = {}) {
  if (!Number.isInteger(maxSize) || maxSize <= 0) {
    throw new RangeError("maxSize must be a positive integer");
  }
  if (typeof ttlMs !== "number" || ttlMs < 0) {
    throw new RangeError("ttlMs must be a non-negative number");
  }

  const store = new Map();

  function isExpired(entry) {
    return ttlMs > 0 && Date.now() >= entry.expiresAt;
  }

  function get(key) {
    const entry = store.get(key);
    if (!entry) return undefined;
    if (isExpired(entry)) {
      store.delete(key);
      return undefined;
    }
    store.delete(key);
    store.set(key, entry);
    return entry.value;
  }

  function set(key, value) {
    if (store.has(key)) store.delete(key);
    store.set(key, {
      value,
      expiresAt: ttlMs > 0 ? Date.now() + ttlMs : Infinity,
    });
    if (store.size > maxSize) {
      const oldestKey = store.keys().next().value;
      store.delete(oldestKey);
    }
  }

  function has(key) {
    const entry = store.get(key);
    if (!entry) return false;
    if (isExpired(entry)) {
      store.delete(key);
      return false;
    }
    return true;
  }

  function del(key) {
    return store.delete(key);
  }

  function clear() {
    store.clear();
  }

  return {
    get,
    set,
    has,
    delete: del,
    clear,
    get size() {
      return store.size;
    },
  };
}