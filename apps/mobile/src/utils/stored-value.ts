import {storage} from './storage';

export type StoredValue<T> = {
  get: () => T;
  /** Deletes the saved value; the next read gets the fallback. */
  clear: () => void;
  set: (next: T | ((current: T) => T)) => void;
  subscribe: (listener: () => void) => () => void;
};

/**
 * A value saved on the device under `key`, kept in memory once read, that
 * screens can subscribe to. Two screens on the stack (say Spark under Hand)
 * then share one copy, so a change made on the top screen can't be
 * overwritten by a stale copy in the screen below it.
 *
 * `parse` gets the saved JSON and returns null when it is missing or
 * invalid, in which case `fallback` provides the starting value.
 */
export const createStoredValue = <T>(
  key: string,
  parse: (saved: unknown) => T | null,
  fallback: () => T,
): StoredValue<T> => {
  const listeners = new Set<() => void>();
  let loaded = false;
  let value: T;

  const load = (): T => {
    const raw = storage.get(key);

    if (raw) {
      try {
        const parsed = parse(JSON.parse(raw));

        if (parsed !== null) return parsed;
      } catch {
        // Corrupt JSON: use the fallback.
      }
    }

    return fallback();
  };

  const get = () => {
    if (!loaded) {
      value = load();
      loaded = true;
    }

    return value;
  };

  const set = (next: T | ((current: T) => T)) => {
    const resolved = typeof next === 'function' ? (next as (current: T) => T)(get()) : next;

    if (Object.is(resolved, get())) return;

    value = resolved;
    storage.set(key, JSON.stringify(resolved));
    listeners.forEach((listener) => listener());
  };

  const clear = () => {
    loaded = false;
    storage.remove(key);
    listeners.forEach((listener) => listener());
  };

  const subscribe = (listener: () => void) => {
    listeners.add(listener);

    return () => {
      listeners.delete(listener);
    };
  };

  return {get, set, clear, subscribe};
};
