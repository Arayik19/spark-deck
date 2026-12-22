import {useCallback} from 'react';
import {keepCard, currentCard, discardCard} from '@spark-deck/shared';
import {useActiveDeck} from '@/hooks/use-active-deck';
import {useStoredValue} from '@/hooks/use-stored-value';
import {sparkSessionStore} from '@/utils/spark-session-store';

/**
 * Spark screen state: the shuffled pile for a deck and the hand of kept
 * cards. Saved on the device after every change, so killing and reopening
 * the app picks up where the user left off. Plays the active deck: the
 * starter deck, or an AI deck the user picked.
 */
export const useSparkSession = () => {
  const deck = useActiveDeck();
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
};
