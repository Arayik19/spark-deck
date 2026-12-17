import type {Option} from '@spark-deck/shared';

import {useCallback} from 'react';
import {
  starterDeck,
  optionFromCard,
  removeKeptCard,
  restoreOptions,
  createTournament,
  OPTION_LABEL_MAX,
} from '@spark-deck/shared';
import {createStoredValue} from '@/utils/stored-value';
import {useStoredValue} from '@/hooks/use-stored-value';
import {tournamentStore} from '@/utils/tournament-store';
import {sparkSessionStore} from '@/utils/spark-session-store';

const KEPT_PREFIX = 'kept:';

/** Options typed in on the Hand screen, for choices that don't start from a prompt. */
const manualOptionsStore = createStoredValue<Option[]>(
  'manual-options:v1',
  restoreOptions,
  () => [],
);

const newId = (prefix: string) =>
  `${prefix}${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;

/**
 * Hand screen state: the cards kept in Spark plus options typed in by hand.
 * Kept cards are identified by their position in the hand, since the same
 * prompt can be kept twice once the deck runs out.
 */
export function useHand() {
  const sparkStore = sparkSessionStore(starterDeck);
  const session = useStoredValue(sparkStore);
  const manual = useStoredValue(manualOptionsStore);

  const kept = session.hand.map((item, index) =>
    optionFromCard({id: `${KEPT_PREFIX}${index}`, card: item.card, idea: item.idea}),
  );
  const options = [...kept, ...manual];

  const add = useCallback((label: string) => {
    const trimmed = label.trim().slice(0, OPTION_LABEL_MAX);

    if (!trimmed) return;

    manualOptionsStore.set((current) => [...current, {id: newId('manual:'), label: trimmed}]);
  }, []);

  const remove = useCallback(
    (id: string) => {
      if (id.startsWith(KEPT_PREFIX)) {
        const index = Number(id.slice(KEPT_PREFIX.length));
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

  return {options, add, remove, startDecision};
}
