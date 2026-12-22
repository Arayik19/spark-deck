import {optionsFromHand, createTournament} from '@spark-deck/shared';
import {newId} from '@/utils/new-id';
import {useActiveDeck} from './use-active-deck';
import {useStoredValue} from './use-stored-value';
import {tournamentStore} from '@/utils/tournament-store';
import {sparkSessionStore} from '@/utils/spark-session-store';
import {manualOptionsStore} from '@/utils/manual-options-store';

/**
 * Everything in the hand to choose between: the cards kept in Spark, then the
 * options typed in. Shared, so "Pick a winner" plays the same options on the
 * Spark and Hand screens.
 */
export const useHandOptions = () => {
  const session = useStoredValue(sparkSessionStore(useActiveDeck()));
  const manual = useStoredValue(manualOptionsStore);

  const options = [...optionsFromHand(session.hand), ...manual];
  const canChoose = options.length >= 2;

  // Only called from a button press, so it needs no stable identity (and
  // the React Compiler memoizes it anyway).
  /** Deals a fresh bracket from the hand. Returns false with fewer than two options. */
  const startDecision = () => {
    if (!canChoose) return false;

    tournamentStore.set(createTournament(options, {id: newId('decision:')}));

    return true;
  };

  return {options, canChoose, startDecision};
};
