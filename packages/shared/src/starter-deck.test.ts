import {describe, expect, it} from 'vitest';
import {CARD_CATEGORIES} from './card';
import {DeckSchema} from './deck';
import starterDeckJson from './decks/starter.json';
import {starterDeck} from './starter-deck';

describe('starterDeck', () => {
  it('is valid against DeckSchema', () => {
    expect(DeckSchema.safeParse(starterDeckJson).success).toBe(true);
  });

  it('has 40 cards with unique ids', () => {
    expect(starterDeck.cards).toHaveLength(40);
    expect(new Set(starterDeck.cards.map((card) => card.id)).size).toBe(40);
  });

  it.each(CARD_CATEGORIES)('has at least 6 %s cards', (category) => {
    const count = starterDeck.cards.filter((card) => card.category === category).length;
    expect(count).toBeGreaterThanOrEqual(6);
  });

  it('gives every card a hint', () => {
    expect(starterDeck.cards.every((card) => card.hint)).toBe(true);
  });
});

describe('DeckSchema', () => {
  it('rejects duplicate card ids', () => {
    const [first] = starterDeck.cards;
    const deck = {...starterDeck, cards: [first, first]};
    expect(DeckSchema.safeParse(deck).success).toBe(false);
  });
});
