import type {DeckMode, GeneratedDeck, DeckStreamEvent} from './ai-deck';

import demoSparkJson from './decks/demo-spark.json';
import demoChooseJson from './decks/demo-choose.json';
import {deckFromGenerated, GeneratedDeckSchema} from './ai-deck';

/** Ready-made decks for the web demo, which has no AI endpoint. */
export const demoDecks: Record<DeckMode, GeneratedDeck> = {
  spark: GeneratedDeckSchema.parse(demoSparkJson),
  choose: GeneratedDeckSchema.parse(demoChooseJson),
};

/** The events the endpoint would stream for a sample deck, in order. */
export const demoDeckEvents = (mode: DeckMode, deckId: string): DeckStreamEvent[] => {
  const deck = deckFromGenerated(demoDecks[mode], deckId);

  return [
    {type: 'title', title: deck.title},
    ...deck.cards.map((card): DeckStreamEvent => ({type: 'card', card})),
    {type: 'done', deck: {id: deck.id}},
  ];
};
