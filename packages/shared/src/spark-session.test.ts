import type {Deck} from './deck';

import {it, expect, describe} from 'vitest';
import {
  shuffle,
  keepCard,
  clearHand,
  HAND_LIMIT,
  isHandFull,
  currentCard,
  discardCard,
  removeKeptCard,
  createSparkSession,
  SparkSessionSchema,
  restoreSparkSession,
} from './spark-session';

const deck: Deck = {
  id: 'test',
  title: 'Test deck',
  cards: ['a', 'b', 'c'].map((id) => ({id, category: 'remix', prompt: `Prompt ${id}`})),
};

// A "random" source that always keeps the order as is.
const keepOrder = () => 0.999999;
const now = new Date('2026-12-14T12:00:00.000Z');

describe('shuffle', () => {
  it('keeps every item exactly once', () => {
    const items = Array.from({length: 20}, (_, i) => i);
    expect(shuffle(items).sort((a, b) => a - b)).toEqual(items);
  });

  it('does not change the input', () => {
    const items = [1, 2, 3];
    shuffle(items);
    expect(items).toEqual([1, 2, 3]);
  });
});

describe('spark session', () => {
  it('starts at the top of a pile holding every card', () => {
    const session = createSparkSession(deck, keepOrder);
    expect(session).toMatchObject({deckId: 'test', position: 0, order: ['a', 'b', 'c'], hand: []});
    expect(currentCard(session, deck)?.id).toBe('a');
  });

  it('discard moves to the next card without keeping it', () => {
    const session = discardCard(createSparkSession(deck, keepOrder), deck, keepOrder);
    expect(currentCard(session, deck)?.id).toBe('b');
    expect(session.hand).toEqual([]);
  });

  it('keep saves the card and the trimmed idea into the hand', () => {
    const start = createSparkSession(deck, keepOrder);
    const session = keepCard(start, deck, {idea: '  a cooking timer  ', now}, keepOrder);
    expect(session.hand).toEqual([
      {idea: 'a cooking timer', card: deck.cards[0], keptAt: '2026-12-14T12:00:00.000Z'},
    ]);
    expect(currentCard(session, deck)?.id).toBe('b');
  });

  it('allows keeping a card with no idea', () => {
    const session = keepCard(createSparkSession(deck, keepOrder), deck, {idea: '', now});
    expect(session.hand[0]?.idea).toBe('');
  });

  it('reshuffles the cards not kept when the pile runs out', () => {
    let session = createSparkSession(deck, keepOrder);
    session = keepCard(session, deck, {idea: 'x', now}, keepOrder);
    session = discardCard(session, deck, keepOrder);
    session = discardCard(session, deck, keepOrder);
    expect(session.position).toBe(0);
    expect([...session.order].sort()).toEqual(['b', 'c']);
  });

  it('never starts a reshuffled pile with the card just shown', () => {
    let session = createSparkSession(deck, keepOrder);
    session = discardCard(session, deck, keepOrder);
    session = discardCard(session, deck, keepOrder);
    expect(currentCard(session, deck)?.id).toBe('c');
    session = discardCard(session, deck, keepOrder);
    expect(session.order).toHaveLength(3);
    expect(currentCard(session, deck)?.id).not.toBe('c');
  });

  it('uses the whole deck again once every card is kept', () => {
    let session = createSparkSession(deck, keepOrder);
    for (let i = 0; i < 3; i++) session = keepCard(session, deck, {idea: '', now}, keepOrder);
    expect(session.hand).toHaveLength(3);
    expect(session.order).toHaveLength(3);
  });

  it('produces sessions that pass SparkSessionSchema', () => {
    const session = keepCard(createSparkSession(deck), deck, {idea: 'idea', now});
    expect(SparkSessionSchema.safeParse(session).success).toBe(true);
  });
});

describe('restoreSparkSession', () => {
  const saved = keepCard(createSparkSession(deck, keepOrder), deck, {idea: 'kept', now}, keepOrder);
  // Saved sessions go through JSON on the device.
  const roundTrip = (value: unknown) => JSON.parse(JSON.stringify(value)) as unknown;

  it('restores a saved session as it was', () => {
    expect(restoreSparkSession(roundTrip(saved), deck)).toEqual(saved);
  });

  it('returns null for missing or broken data', () => {
    expect(restoreSparkSession(null, deck)).toBeNull();
    expect(restoreSparkSession({deckId: 'test', order: []}, deck)).toBeNull();
  });

  it('keeps the hand but deals a new pile when the deck changed', () => {
    const smaller: Deck = {...deck, cards: deck.cards.slice(1)};
    const restored = restoreSparkSession(roundTrip(saved), smaller);
    expect(restored?.hand).toEqual(saved.hand);
    expect([...(restored?.order ?? [])].sort()).toEqual(['b', 'c']);
    expect(restored?.position).toBe(0);
  });

  it('resets a position past the end of the pile', () => {
    const restored = restoreSparkSession({...saved, position: 99}, deck);
    expect(restored?.position).toBe(0);
  });
});

describe('hand limit', () => {
  const fullHand = () => {
    let session = createSparkSession(deck, keepOrder);

    for (let i = 0; i < HAND_LIMIT; i++) {
      expect(isHandFull(session)).toBe(false);
      session = keepCard(session, deck, {now, idea: `idea ${i}`}, keepOrder);
    }

    return session;
  };

  it('is full once HAND_LIMIT cards are kept', () => {
    expect(isHandFull(fullHand())).toBe(true);
  });

  it('does not keep another card or move the pile when full', () => {
    const session = fullHand();
    expect(keepCard(session, deck, {now, idea: 'one too many'})).toBe(session);
  });

  it('has room again after a card is removed', () => {
    expect(isHandFull(removeKeptCard(fullHand(), 0))).toBe(false);
  });

  it('clearHand empties the hand and leaves the pile alone', () => {
    const session = fullHand();
    expect(clearHand(session)).toEqual({...session, hand: []});
  });
});

describe('removeKeptCard', () => {
  const withTwo = () => {
    let session = createSparkSession(deck, keepOrder);
    session = keepCard(session, deck, {idea: 'one', now}, keepOrder);
    return keepCard(session, deck, {idea: 'two', now}, keepOrder);
  };

  it('removes only that card and leaves the pile alone', () => {
    const session = withTwo();
    const next = removeKeptCard(session, 0);

    expect(next.hand.map((kept) => kept.idea)).toEqual(['two']);
    expect(next.order).toEqual(session.order);
    expect(next.position).toBe(session.position);
  });

  it('ignores an index outside the hand', () => {
    const session = withTwo();
    expect(removeKeptCard(session, 2)).toBe(session);
    expect(removeKeptCard(session, -1)).toBe(session);
  });
});
