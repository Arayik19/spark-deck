import {newId} from './new-id';
import {storage} from './storage';

const KEY = 'device-id:v1';

/**
 * A random id made once per install, sent with AI deck requests so the
 * endpoint can rate limit per device. It identifies nothing about the user.
 */
export const deviceId = (): string => {
  const saved = storage.get(KEY);

  if (saved) return saved;

  const id = newId('device-');
  storage.set(KEY, id);

  return id;
};
