import type {DeckDraft, DeckConstraint} from '@spark-deck/shared';

import {requestFromDraft, toggleConstraint} from '@spark-deck/shared';
import {useStoredValue} from '@/hooks/use-stored-value';
import {deckDraftStore} from '@/utils/deck-draft-store';

/** Create-deck form state, saved as the user types. */
export const useCreateDeck = () => {
  const draft = useStoredValue(deckDraftStore);
  const canDeal = requestFromDraft(draft) !== null;

  const update = (patch: Partial<DeckDraft>) => {
    deckDraftStore.set((current) => ({...current, ...patch}));
  };

  const toggle = (constraint: DeckConstraint) => {
    deckDraftStore.set((current) => toggleConstraint(current, constraint));
  };

  return {draft, canDeal, update, toggle};
};
