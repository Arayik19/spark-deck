/**
 * Web version of `storage.ts`. expo-sqlite on web needs WebAssembly and extra
 * server headers, so the browser build uses localStorage instead. Metro picks
 * this file over `storage.ts` when bundling for web.
 */
export const storage = {
  get: (key: string) => globalThis.localStorage?.getItem(key) ?? null,
  set: (key: string, value: string) => globalThis.localStorage?.setItem(key, value),
  remove: (key: string) => globalThis.localStorage?.removeItem(key),
};
