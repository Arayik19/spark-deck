import type {Deck} from '@spark-deck/shared';

import {useCallback} from 'react';
import {currentCard, discardCard, keepCard, starterDeck} from '@spark-deck/shared';
import {useStoredValue} from '@/hooks/use-stored-value';
import {sparkSessionStore} from '@/utils/spark-session-store';

/**
 * Spark screen state: the shuffled pile for a deck and the hand of kept
 * cards. Saved on the device after every change, so killing and reopening
 * the app picks up where the user left off.
 */
export function useSparkSession(deck: Deck = starterDeck) {
  const store = sparkSessionStore(deck);
  const session = useStoredValue(store);

  const keep = useCallback(
    (idea: string) => store.set((current) => keepCard(current, deck, {idea})),
    [deck, store],
  );

  const discard = useCallback(
    () => store.set((current) => discardCard(current, deck)),
    [deck, store],
  );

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
