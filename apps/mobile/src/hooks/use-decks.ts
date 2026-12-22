import type {Deck} from '@spark-deck/shared';

import {starterDeck} from '@spark-deck/shared';
import {useCallback, useSyncExternalStore} from 'react';
import {useActiveDeck} from './use-active-deck';
import {useStoredValue} from './use-stored-value';
import {aiDecksStore} from '@/utils/ai-decks-store';
import {activeDeckIdStore} from '@/utils/active-deck-store';
import {sparkSessionStore} from '@/utils/spark-session-store';

export type DeckSummary = {
  deck: Deck;
  /** The deck Spark and Hand play with. */
  isActive: boolean;
  keptCount: number;
  /** AI decks can be removed, the starter deck can't. */
  isRemovable: boolean;
};

/** Makes a deck the one Spark and Hand play with. */
const play = (id: string) => {
  activeDeckIdStore.set(id);
};

/** Deletes an AI deck with its pile and kept cards. The starter deck takes over if it was in play. */
const remove = (id: string) => {
  const deck = aiDecksStore.get().find((saved) => saved.id === id);

  if (!deck) return;

  if (activeDeckIdStore.get() === id) activeDeckIdStore.set(starterDeck.id);

  aiDecksStore.set((current) => current.filter((saved) => saved.id !== id));
  sparkSessionStore(deck).clear();
};

/** How many cards are kept from each deck, in the same order as `decks`. */
const useKeptCounts = (decks: Deck[]): number[] => {
  const subscribe = useCallback(
    (listener: () => void) => {
      const stops = decks.map((deck) => sparkSessionStore(deck).subscribe(listener));

      return () => stops.forEach((stop) => stop());
    },
    [decks],
  );
  // A snapshot must compare equal while nothing changed, so it is a string, not a new array.
  const getSnapshot = () =>
    decks.map((deck) => sparkSessionStore(deck).get().hand.length).join(',');

  return useSyncExternalStore(subscribe, getSnapshot, getSnapshot).split(',').map(Number);
};

/** Every deck on the device: AI decks newest first, then the starter deck. */
export const useDecks = () => {
  const active = useActiveDeck();
  const aiDecks = useStoredValue(aiDecksStore);
  const all = [...aiDecks, starterDeck];
  const keptCounts = useKeptCounts(all);

  const decks = all.map((deck, index): DeckSummary => ({
    deck,
    isActive: deck.id === active.id,
    keptCount: keptCounts[index] ?? 0,
    isRemovable: deck.id !== starterDeck.id,
  }));

  return {decks, play, remove};
};
