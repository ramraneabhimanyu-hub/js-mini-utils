/**
 * Creates a throttled function that invokes `fn` at most once per `waitMs`.
 * Supports `leading`, `trailing`, `.cancel()`, and `.flush()`.
 */
export function throttle(fn, waitMs, options = {}) {
  if (typeof fn !== "function") {
    throw new TypeError("throttle expects a function as the first argument");
  }
  if (!Number.isFinite(waitMs) || waitMs < 0) {
    throw new RangeError("waitMs must be a non-negative finite number");
  }

  const { leading = true, trailing = true } = options;
  let timer = null;
  let lastInvokeTime = 0;
  let lastArgs = null;
  let lastThis = null;
  let lastResult;

  function invoke(now) {
    lastInvokeTime = now;
    const args = lastArgs;
    const ctx = lastThis;
    lastArgs = null;
    lastThis = null;
    lastResult = fn.apply(ctx, args);
    return lastResult;
  }

  function scheduleTrailing(remaining) {
    timer = setTimeout(() => {
      timer = null;
      if (trailing && lastArgs !== null) {
        invoke(Date.now());
      } else {
        lastInvokeTime = 0;
      }
    }, remaining);
  }

  function throttled(...args) {
    const now = Date.now();
    if (lastInvokeTime === 0 && !leading) {
      lastInvokeTime = now;
    }

    const remaining = waitMs - (now - lastInvokeTime);
    lastArgs = args;
    lastThis = this;

    if (remaining <= 0 || remaining > waitMs) {
      if (timer !== null) {
        clearTimeout(timer);
        timer = null;
      }
      return invoke(now);
    }

    if (timer === null && trailing) {
      scheduleTrailing(remaining);
    }
    return lastResult;
  }

  throttled.cancel = () => {
    if (timer !== null) {
      clearTimeout(timer);
      timer = null;
    }
    lastInvokeTime = 0;
    lastArgs = null;
    lastThis = null;
  };

  throttled.flush = () => {
    if (timer !== null) {
      clearTimeout(timer);
      timer = null;
      if (lastArgs !== null) {
        return invoke(Date.now());
      }
    }
    return lastResult;
  };

  return throttled;
}