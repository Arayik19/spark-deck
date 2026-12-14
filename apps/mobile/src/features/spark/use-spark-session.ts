import type {Deck} from '@spark-deck/shared';

import {useCallback, useState} from 'react';
import {
  createSparkSession,
  currentCard,
  discardCard,
  keepCard,
  starterDeck,
} from '@spark-deck/shared';

/**
 * Spark screen state: the shuffled pile for a deck and the hand of kept cards.
 * Lives in memory for now; #12 persists it on the device.
 */
export function useSparkSession(deck: Deck = starterDeck) {
  const [session, setSession] = useState(() => createSparkSession(deck));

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
