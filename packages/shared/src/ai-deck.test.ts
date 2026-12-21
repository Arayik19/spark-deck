import {it, expect, describe} from 'vitest';
import {DeckSchema} from './deck';
import {CARD_PROMPT_MAX} from './card';
import {
  DECK_TOPIC_MAX,
  DECK_TITLE_MAX,
  emptyDeckDraft,
  restoreDeckDraft,
  requestFromDraft,
  toggleConstraint,
  deckFromGenerated,
  DeckRequestSchema,
  GeneratedDeckSchema,
  DeckStreamEventSchema,
  GENERATED_DECK_MIN_CARDS,
  GENERATED_DECK_MAX_CARDS,
} from './ai-deck';

const card = {
  category: 'reversal',
  prompt: 'Do the opposite of the obvious fix.',
  hint: 'What if it got worse?',
};
const deckOf = (count: number) => ({
  title: 'Side project ideas',
  cards: Array.from({length: count}, () => card),
});

describe('DeckRequestSchema', () => {
  const request = {topic: 'I want a weekend side project', mode: 'spark', vibe: 'wild'};

  it('defaults constraints to an empty list', () => {
    expect(DeckRequestSchema.parse(request).constraints).toEqual([]);
  });

  it('trims the topic and rejects an empty one', () => {
    expect(DeckRequestSchema.parse({...request, topic: '  x  '}).topic).toBe('x');
    expect(DeckRequestSchema.safeParse({...request, topic: '   '}).success).toBe(false);
  });

  it('rejects a topic over the cap', () => {
    const topic = 'x'.repeat(DECK_TOPIC_MAX + 1);
    expect(DeckRequestSchema.safeParse({...request, topic}).success).toBe(false);
  });

  it('rejects unknown modes, vibes and constraints', () => {
    expect(DeckRequestSchema.safeParse({...request, mode: 'rank'}).success).toBe(false);
    expect(DeckRequestSchema.safeParse({...request, vibe: 'dark'}).success).toBe(false);
    expect(DeckRequestSchema.safeParse({...request, constraints: ['no-money']}).success).toBe(
      false,
    );
  });

  it('rejects repeated constraints', () => {
    const constraints = ['low-budget', 'low-budget'];
    expect(DeckRequestSchema.safeParse({...request, constraints}).success).toBe(false);
  });
});

describe('GeneratedDeckSchema', () => {
  it('accepts 8 to 15 cards', () => {
    expect(GeneratedDeckSchema.safeParse(deckOf(GENERATED_DECK_MIN_CARDS)).success).toBe(true);
    expect(GeneratedDeckSchema.safeParse(deckOf(GENERATED_DECK_MAX_CARDS)).success).toBe(true);
  });

  it('rejects too few or too many cards', () => {
    expect(GeneratedDeckSchema.safeParse(deckOf(GENERATED_DECK_MIN_CARDS - 1)).success).toBe(false);
    expect(GeneratedDeckSchema.safeParse(deckOf(GENERATED_DECK_MAX_CARDS + 1)).success).toBe(false);
  });

  it('rejects a long title, long prompt or unknown category', () => {
    const deck = deckOf(GENERATED_DECK_MIN_CARDS);
    const longTitle = {...deck, title: 'x'.repeat(DECK_TITLE_MAX + 1)};
    const longPrompt = {
      ...deck,
      cards: [{...card, prompt: 'x'.repeat(CARD_PROMPT_MAX + 1)}, ...deck.cards],
    };
    const badCategory = {...deck, cards: [{...card, category: 'random'}, ...deck.cards]};

    expect(GeneratedDeckSchema.safeParse(longTitle).success).toBe(false);
    expect(GeneratedDeckSchema.safeParse(longPrompt).success).toBe(false);
    expect(GeneratedDeckSchema.safeParse(badCategory).success).toBe(false);
  });
});

describe('deckFromGenerated', () => {
  it('assigns unique ids and passes DeckSchema', () => {
    const generated = GeneratedDeckSchema.parse(deckOf(GENERATED_DECK_MIN_CARDS));
    const deck = deckFromGenerated(generated, 'ai-1');

    expect(deck.cards[0]?.id).toBe('ai-1-1');
    expect(DeckSchema.safeParse(deck).success).toBe(true);
  });
});

describe('DeckStreamEventSchema', () => {
  it('parses each event type', () => {
    const events = [
      {type: 'title', title: 'Side project ideas'},
      {type: 'card', card: {...card, id: 'ai-1-1'}},
      {type: 'done', deck: {id: 'ai-1'}},
      {type: 'error', message: 'Try again'},
    ];

    for (const event of events) expect(DeckStreamEventSchema.safeParse(event).success).toBe(true);
  });

  it('rejects a card without an id', () => {
    expect(DeckStreamEventSchema.safeParse({type: 'card', card}).success).toBe(false);
  });
});

describe('deck drafts', () => {
  it('restores a saved draft with an empty topic', () => {
    expect(restoreDeckDraft(emptyDeckDraft())).toEqual(emptyDeckDraft());
  });

  it('returns null for an invalid saved draft', () => {
    expect(restoreDeckDraft({topic: '', mode: 'rank'})).toBeNull();
    expect(restoreDeckDraft('nope')).toBeNull();
  });

  it('only turns a draft into a request once the topic is filled in', () => {
    expect(requestFromDraft(emptyDeckDraft())).toBeNull();
    expect(requestFromDraft({...emptyDeckDraft(), topic: ' Gift for my sister '})?.topic).toBe(
      'Gift for my sister',
    );
  });

  it('toggles constraint chips on and off', () => {
    const on = toggleConstraint(emptyDeckDraft(), 'little-time');
    expect(on.constraints).toEqual(['little-time']);
    expect(toggleConstraint(on, 'little-time').constraints).toEqual([]);
  });
});
