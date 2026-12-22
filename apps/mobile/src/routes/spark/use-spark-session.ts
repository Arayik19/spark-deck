import {useCallback} from 'react';
import {
  keepCard,
  clearHand,
  isHandFull,
  addPastHand,
  currentCard,
  discardCard,
  optionsFromHand,
} from '@spark-deck/shared';
import {newId} from '@/utils/new-id';
import {useActiveDeck} from '@/hooks/use-active-deck';
import {useStoredValue} from '@/hooks/use-stored-value';
import {useHandOptions} from '@/hooks/use-hand-options';
import {pastHandsStore} from '@/utils/past-hands-store';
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

  /**
   * Puts the hand away with the past hands and starts an empty one. Typed-in
   * options go with it: they are listed with the kept cards. Reads the stores
   * directly, so a double tap finds the hand already empty and saves nothing.
   */
  const startNewHand = useCallback(() => {
    const hand = [...optionsFromHand(store.get().hand), ...manualOptionsStore.get()];

    pastHandsStore.set((current) =>
      addPastHand(current, {options: hand, id: newId('hand:'), deckTitle: deck.title}),
    );
    store.set(clearHand);
    manualOptionsStore.set([]);
  }, [deck.title, store]);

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
