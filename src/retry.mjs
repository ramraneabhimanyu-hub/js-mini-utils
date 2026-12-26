export async function retry(fn, options = {}) {
  if (typeof fn !== 'function') throw new TypeError('fn must be a function');
  const {
    retries = 3,
    delayMs = 20,
    factor = 2,
    maxDelayMs = 1000,
    shouldRetry = () => true,
  } = options;
  if (!Number.isInteger(retries) || retries < 0) {
    throw new RangeError('retries must be a non-negative integer');
  }

  let lastErr;
  for (let attempt = 1; attempt <= retries + 1; attempt++) {
    try {
      return await fn(attempt);
    } catch (err) {
      lastErr = err;
      if (attempt > retries || !shouldRetry(err, attempt)) throw err;
      const wait = Math.min(maxDelayMs, delayMs * factor ** (attempt - 1));
      if (wait > 0) await new Promise((r) => setTimeout(r, wait));
    }
  }
  throw lastErr;
}

export async function withTimeout(promiseOrFn, ms, message = 'Operation timed out') {
  if (typeof ms !== 'number' || ms <= 0) throw new RangeError('ms must be a positive number');
  const target = typeof promiseOrFn === 'function' ? promiseOrFn() : promiseOrFn;
  let timer;
  try {
    return await Promise.race([
      Promise.resolve(target),
      new Promise((_, reject) => {
        timer = setTimeout(() => reject(new Error(message)), ms);
      }),
    ]);
  } finally {
    clearTimeout(timer);
  }
}