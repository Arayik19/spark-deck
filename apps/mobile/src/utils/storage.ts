import {Storage} from 'expo-sqlite/kv-store';

/**
 * Small synchronous key-value store on the device, backed by SQLite.
 * Synchronous reads let screens start from saved state on the first render,
 * with no loading flash. Values are JSON strings.
 */
export const storage = {
  get: (key: string) => Storage.getItemSync(key),
  set: (key: string, value: string) => Storage.setItemSync(key, value),
  remove: (key: string) => Storage.removeItemSync(key),
};
