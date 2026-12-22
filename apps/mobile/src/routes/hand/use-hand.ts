import type {Option} from '@spark-deck/shared';

import {useCallback} from 'react';
import {
  isHandFull,
  removeKeptCard,
  restoreOptions,
  optionsFromHand,
  createTournament,
  OPTION_LABEL_MAX,
  handIndexFromOptionId,
} from '@spark-deck/shared';
import {newId} from '@/utils/new-id';
import {useActiveDeck} from '@/hooks/use-active-deck';
import {createStoredValue} from '@/utils/stored-value';
import {useStoredValue} from '@/hooks/use-stored-value';
import {tournamentStore} from '@/utils/tournament-store';
import {sparkSessionStore} from '@/utils/spark-session-store';

/** Options typed in on the Hand screen, for choices that don't start from a prompt. */
const manualOptionsStore = createStoredValue<Option[]>(
  'manual-options:v1',
  restoreOptions,
  () => [],
);

/** Hand screen state: the cards kept in Spark plus options typed in by hand. */
export const useHand = () => {
  const sparkStore = sparkSessionStore(useActiveDeck());
  const session = useStoredValue(sparkStore);
  const manual = useStoredValue(manualOptionsStore);

  const options = [...optionsFromHand(session.hand), ...manual];

  const add = useCallback((label: string) => {
    const trimmed = label.trim().slice(0, OPTION_LABEL_MAX);

    if (!trimmed) return;

    manualOptionsStore.set((current) => [...current, {id: newId('manual:'), label: trimmed}]);
  }, []);

  const remove = useCallback(
    (id: string) => {
      const index = handIndexFromOptionId(id);

      if (index !== undefined) {
        sparkStore.set((current) => removeKeptCard(current, index));
      } else {
        manualOptionsStore.set((current) => current.filter((option) => option.id !== id));
      }
    },
    [sparkStore],
  );

  // Only called from a button press, so it needs no stable identity (and
  // the React Compiler memoizes it anyway).
  /** Deals a fresh bracket from the hand. Returns false with fewer than two options. */
  const startDecision = () => {
    if (options.length < 2) return false;

    tournamentStore.set(createTournament(options, {id: newId('decision:')}));

    return true;
  };

  return {options, isFull: isHandFull(session), add, remove, startDecision};
};
