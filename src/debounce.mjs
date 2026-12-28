export function debounce(fn, waitMs = 100) {
  let timer = null;
  let lastArgs = null;

  function debounced(...args) {
    lastArgs = args;
    if (timer) clearTimeout(timer);
    timer = setTimeout(() => {
      timer = null;
      const callArgs = lastArgs;
      lastArgs = null;
      fn(...callArgs);
    }, waitMs);
  }

  debounced.cancel = () => {
    if (timer) clearTimeout(timer);
    timer = null;
    lastArgs = null;
  };

  debounced.flush = () => {
    if (!timer) return;
    clearTimeout(timer);
    timer = null;
    const callArgs = lastArgs;
    lastArgs = null;
    fn(...callArgs);
  };

  return debounced;
}

export function throttle(fn, intervalMs = 100) {
  let lastRun = 0;
  return function throttled(...args) {
    const now = Date.now();
    if (now - lastRun >= intervalMs) {
      lastRun = now;
      return fn(...args);
    }
  };
}