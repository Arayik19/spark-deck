import type {DeckDraft} from '@spark-deck/shared';

import {emptyDeckDraft, restoreDeckDraft} from '@spark-deck/shared';
import {createStoredValue} from './stored-value';

/**
 * The create-deck form. Saved so the form remembers the last choices, and
 * read by the deal screen to know what to generate.
 */
export const deckDraftStore = createStoredValue<DeckDraft>(
  'deck-draft:v1',
  restoreDeckDraft,
  emptyDeckDraft,
);
