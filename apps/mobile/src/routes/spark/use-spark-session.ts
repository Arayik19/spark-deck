import {useCallback} from 'react';
import {keepCard, clearHand, isHandFull, currentCard, discardCard} from '@spark-deck/shared';
import {useActiveDeck} from '@/hooks/use-active-deck';
import {useStoredValue} from '@/hooks/use-stored-value';
import {useHandOptions} from '@/hooks/use-hand-options';
import {sparkSessionStore} from '@/utils/spark-session-store';
import {manualOptionsStore} from '@/utils/manual-options-store';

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
  const {options, canChoose, startDecision} = useHandOptions();

  const keep = useCallback(
    (idea: string) => store.set((current) => keepCard(current, deck, {idea})),
    [deck, store],
  );

  const discard = useCallback(
    () => store.set((current) => discardCard(current, deck)),
    [deck, store],
  );

  /** Empties the hand, typed-in options included: they are listed with the kept cards. */
  const startNewHand = useCallback(() => {
    store.set(clearHand);
    manualOptionsStore.set([]);
  }, [store]);

  return {
    deck,
    options,
    canChoose,
    keptCount: session.hand.length,
    card: currentCard(session, deck),
    isFull: isHandFull(session),
    position: session.position,
    pileSize: session.order.length,
    keep,
    discard,
    startNewHand,
    startDecision,
  };
};
