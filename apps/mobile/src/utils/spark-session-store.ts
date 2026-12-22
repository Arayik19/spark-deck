import type {Deck, SparkSession} from '@spark-deck/shared';
import type {StoredValue} from './stored-value';

import {createSparkSession, restoreSparkSession} from '@spark-deck/shared';
import {createStoredValue} from './stored-value';

const stores = new Map<string, StoredValue<SparkSession>>();

/**
 * The saved Spark session for a deck: its pile and the hand of kept cards.
 * Spark draws from it and Hand edits the kept cards.
 */
export const sparkSessionStore = (deck: Deck): StoredValue<SparkSession> => {
  let store = stores.get(deck.id);

  if (!store) {
    // Bump the version if the saved shape changes in a way restore can't handle.
    store = createStoredValue(
      `spark-session:v1:${deck.id}`,
      (saved) => restoreSparkSession(saved, deck),
      () => createSparkSession(deck),
    );
    stores.set(deck.id, store);
  }

  return store;
};
