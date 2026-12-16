import type {Deck, SparkSession} from '@spark-deck/shared';

import {useCallback, useEffect, useState} from 'react';
import {
  createSparkSession,
  currentCard,
  discardCard,
  keepCard,
  restoreSparkSession,
  starterDeck,
} from '@spark-deck/shared';
import {storage} from '@/utils/storage';

// Bump the version if the saved shape changes in a way restore can't handle.
const storageKey = (deckId: string) => `spark-session:v1:${deckId}`;

function loadSession(deck: Deck): SparkSession {
  const raw = storage.get(storageKey(deck.id));

  if (raw) {
    try {
      const restored = restoreSparkSession(JSON.parse(raw), deck);

      if (restored) return restored;
    } catch {
      // Corrupt JSON: fall through to a fresh session.
    }
  }

  return createSparkSession(deck);
}

/**
 * Spark screen state: the shuffled pile for a deck and the hand of kept
 * cards. Saved on the device after every change, so killing and reopening
 * the app picks up where the user left off.
 */
export function useSparkSession(deck: Deck = starterDeck) {
  const [session, setSession] = useState(() => loadSession(deck));

  useEffect(() => {
    storage.set(storageKey(deck.id), JSON.stringify(session));
  }, [deck.id, session]);

  const keep = useCallback(
    (idea: string) => setSession((current) => keepCard(current, deck, {idea})),
    [deck],
  );

  const discard = useCallback(() => setSession((current) => discardCard(current, deck)), [deck]);

  return {
    deck,
    card: currentCard(session, deck),
    hand: session.hand,
    position: session.position,
    pileSize: session.order.length,
    keep,
    discard,
  };
}
