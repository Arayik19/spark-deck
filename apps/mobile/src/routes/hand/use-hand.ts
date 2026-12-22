import {useCallback} from 'react';
import {
  isHandFull,
  removeKeptCard,
  OPTION_LABEL_MAX,
  handIndexFromOptionId,
} from '@spark-deck/shared';
import {newId} from '@/utils/new-id';
import {useActiveDeck} from '@/hooks/use-active-deck';
import {useStoredValue} from '@/hooks/use-stored-value';
import {useHandOptions} from '@/hooks/use-hand-options';
import {sparkSessionStore} from '@/utils/spark-session-store';
import {manualOptionsStore} from '@/utils/manual-options-store';

/** Hand screen state: the cards kept in Spark plus options typed in by hand. */
export const useHand = () => {
  const sparkStore = sparkSessionStore(useActiveDeck());
  const session = useStoredValue(sparkStore);
  const {options, canChoose, startDecision} = useHandOptions();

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

  return {options, canChoose, isFull: isHandFull(session), add, remove, startDecision};
};
