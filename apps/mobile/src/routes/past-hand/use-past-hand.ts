import type {PastHand} from '@spark-deck/shared';

import {useState} from 'react';
import {removePastHand, createTournament} from '@spark-deck/shared';
import {newId} from '@/utils/new-id';
import {useStoredValue} from '@/hooks/use-stored-value';
import {pastHandsStore} from '@/utils/past-hands-store';
import {tournamentStore} from '@/utils/tournament-store';

/** One past hand: play it again or delete it. The hand in play is not touched. */
export const usePastHand = (id?: string) => {
  const hands = useStoredValue(pastHandsStore);
  // Kept after deleting, so the screen doesn't turn empty while it slides away.
  const [deleted, setDeleted] = useState<PastHand>();

  const hand = deleted ?? hands.find((saved) => saved.id === id);
  const canChoose = hand !== undefined && hand.options.length >= 2;

  /** Deals a fresh bracket from the hand. Returns false with fewer than two options. */
  const startDecision = () => {
    if (!canChoose) return false;

    tournamentStore.set(createTournament(hand.options, {id: newId('decision:')}));

    return true;
  };

  const remove = () => {
    if (!hand) return;

    setDeleted(hand);
    pastHandsStore.set((current) => removePastHand(current, hand.id));
  };

  return {hand, canChoose, remove, startDecision};
};
