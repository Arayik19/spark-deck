import type {Deck} from '@spark-deck/shared';

import {starterDeck} from '@spark-deck/shared';
import {useStoredValue} from './use-stored-value';
import {aiDecksStore} from '@/utils/ai-decks-store';
import {activeDeckIdStore} from '@/utils/active-deck-store';

/** The deck in play: a saved AI deck, or the starter deck. */
export const useActiveDeck = (): Deck => {
  const id = useStoredValue(activeDeckIdStore);
  const aiDecks = useStoredValue(aiDecksStore);

  return aiDecks.find((deck) => deck.id === id) ?? starterDeck;
};
