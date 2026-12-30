export function createEmitter() {
  const listeners = new Map();

  function on(event, handler) {
    if (!listeners.has(event)) listeners.set(event, new Set());
    listeners.get(event).add(handler);
    return () => off(event, handler);
  }

  function once(event, handler) {
    const wrapper = (...args) => {
      off(event, wrapper);
      handler(...args);
    };
    return on(event, wrapper);
  }

  function off(event, handler) {
    const set = listeners.get(event);
    if (!set) return;
    set.delete(handler);
    if (set.size === 0) listeners.delete(event);
  }

  function emit(event, ...args) {
    const set = listeners.get(event);
    if (!set || set.size === 0) return false;
    for (const handler of [...set]) {
      handler(...args);
    }
    return true;
  }

  function listenerCount(event) {
    return listeners.get(event)?.size ?? 0;
  }

  function removeAllListeners(event) {
    if (event === undefined) listeners.clear();
    else listeners.delete(event);
  }

  return { on, once, off, emit, listenerCount, removeAllListeners };
}