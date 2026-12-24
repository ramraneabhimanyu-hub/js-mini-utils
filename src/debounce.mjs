/**
 * Creates a debounced version of fn that delays execution until waitMs
 * have elapsed since the last invocation. Supports cancel() and flush().
 */
export function debounce(fn, waitMs = 100) {
  let timer = null;
  let lastArgs = null;
  let lastThis = null;

  function debounced(...args) {
    lastArgs = args;
    lastThis = this;
    if (timer !== null) clearTimeout(timer);
    timer = setTimeout(() => {
      timer = null;
      const a = lastArgs;
      const ctx = lastThis;
      lastArgs = null;
      lastThis = null;
      fn.apply(ctx, a);
    }, waitMs);
  }

  debounced.cancel = () => {
    if (timer !== null) {
      clearTimeout(timer);
      timer = null;
    }
    lastArgs = null;
    lastThis = null;
  };

  debounced.flush = () => {
    if (timer !== null) {
      clearTimeout(timer);
      timer = null;
      const a = lastArgs;
      const ctx = lastThis;
      lastArgs = null;
      lastThis = null;
      return fn.apply(ctx, a);
    }
    return undefined;
  };

  return debounced;
}

/**
 * Creates a throttled version of fn that executes at most once per intervalMs.
 */
export function throttle(fn, intervalMs = 100) {
  let lastRun = 0;

  return function throttled(...args) {
    const now = Date.now();
    if (now - lastRun >= intervalMs) {
      lastRun = now;
      return fn.apply(this, args);
    }
    return undefined;
  };
}
