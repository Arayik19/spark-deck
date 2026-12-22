import {useCallback} from 'react';
import {
  keepCard,
  clearHand,
  isHandFull,
  currentCard,
  discardCard,
  optionsFromHand,
  createTournament,
} from '@spark-deck/shared';
import {newId} from '@/utils/new-id';
import {useActiveDeck} from '@/hooks/use-active-deck';
import {useStoredValue} from '@/hooks/use-stored-value';
import {tournamentStore} from '@/utils/tournament-store';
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
  const kept = optionsFromHand(session.hand);

  const keep = useCallback(
    (idea: string) => store.set((current) => keepCard(current, deck, {idea})),
    [deck, store],
  );

  const discard = useCallback(
    () => store.set((current) => discardCard(current, deck)),
    [deck, store],
  );

  const startNewHand = useCallback(() => store.set(clearHand), [store]);

  // Only called from a button press, so it needs no stable identity.
  /** Deals a bracket from the kept cards. Returns false with fewer than two. */
  const startDecision = () => {
    if (kept.length < 2) return false;

    tournamentStore.set(createTournament(kept, {id: newId('decision:')}));

    return true;
  };

  return {
    deck,
    kept,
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
