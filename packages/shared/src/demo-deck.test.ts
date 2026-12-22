import {it, expect, describe} from 'vitest';
import {DECK_MODES} from './ai-deck';
import {demoDeckEvents} from './demo-deck';
import {dealReducer, initialDealState} from './deck-stream';

describe.each(DECK_MODES)('demoDeckEvents (%s)', (mode) => {
  const deal = (deckId: string) =>
    demoDeckEvents(mode, deckId).reduce(dealReducer, initialDealState);

  it('deals a complete deck through the same reducer as a live one', () => {
    const state = deal('demo-1');

    expect(state.status).toBe('done');
    expect(state.status === 'done' && state.deck.id).toBe('demo-1');
  });

  it('says in the title that the deck is a sample', () => {
    expect(deal('demo-1').title).toMatch(/^Sample: /);
  });

  it('gives each dealt deck its own card ids', () => {
    const first = deal('demo-1').cards.map((card) => card.id);
    const second = deal('demo-2').cards.map((card) => card.id);

    expect(first.filter((id) => second.includes(id))).toEqual([]);
  });
});
