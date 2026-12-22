import type {StoredValue} from '@/utils/stored-value';

import {useSyncExternalStore} from 'react';

/** Reads a stored value and re-renders when any screen changes it. */
export const useStoredValue = <T>(store: StoredValue<T>): T => {
  return useSyncExternalStore(store.subscribe, store.get, store.get);
};
