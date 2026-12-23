export const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * Retries an async function with exponential backoff and optional jitter.
 * @param {() => Promise<T>} fn
 * @param {{ retries?: number, baseDelayMs?: number, factor?: number, jitter?: boolean, shouldRetry?: (err: unknown, attempt: number) => boolean }} [options]
 * @returns {Promise<T>}
 */
export async function retryAsync(fn, options = {}) {
  const {
    retries = 3,
    baseDelayMs = 100,
    factor = 2,
    jitter = true,
    shouldRetry = () => true,
  } = options;

  let lastError;
  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      return await fn(attempt);
    } catch (err) {
      lastError = err;
      if (attempt === retries || !shouldRetry(err, attempt)) {
        throw err;
      }
      const rawDelay = baseDelayMs * Math.pow(factor, attempt);
      const delay = jitter ? Math.round(rawDelay * (0.5 + Math.random() * 0.5)) : rawDelay;
      await sleep(delay);
    }
  }
  throw lastError;
}
