import {it, expect, describe} from 'vitest';
import {restoreDecks} from './deck';
import {starterDeck} from './starter-deck';

describe('restoreDecks', () => {
  it('restores a saved list of decks', () => {
    expect(restoreDecks([starterDeck])).toEqual([starterDeck]);
  });

  it('returns null when any deck is invalid', () => {
    expect(restoreDecks([starterDeck, {id: 'x', title: '', cards: []}])).toBeNull();
    expect(restoreDecks({})).toBeNull();
  });
});
