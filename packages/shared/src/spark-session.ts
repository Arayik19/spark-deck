import type {Card} from './card';
import type {Deck} from './deck';

import {z} from 'zod';
import {CardSchema} from './card';

export const KEPT_IDEA_MAX = 200;

/** Drawing stops at this many kept cards: enough to choose from, few enough to finish. */
export const HAND_LIMIT = 5;

/** A card the user kept, with the idea they jotted down for it. */
export const KeptCardSchema = z.object({
  idea: z.string().trim().max(KEPT_IDEA_MAX),
  card: CardSchema,
  keptAt: z.iso.datetime(),
});

export type KeptCard = z.infer<typeof KeptCardSchema>;

/**
 * Progress through one deck in the Spark screen. `order` holds card ids in
 * draw order and `position` points at the card on top of the pile.
 */
export const SparkSessionSchema = z.object({
  deckId: z.string().min(1),
  position: z.number().int().min(0),
  order: z.array(z.string().min(1)).min(1),
  hand: z.array(KeptCardSchema),
});

export type SparkSession = z.infer<typeof SparkSessionSchema>;

type Random = () => number;

/** Fisher-Yates shuffle that returns a new array. */
export const shuffle = <T>(items: readonly T[], random: Random = Math.random): T[] => {
  const result = [...items];

  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [result[i], result[j]] = [result[j] as T, result[i] as T];
  }

  return result;
};

export const createSparkSession = (deck: Deck, random: Random = Math.random): SparkSession => {
  return {
    deckId: deck.id,
    position: 0,
    order: shuffle(
      deck.cards.map((card) => card.id),
      random,
    ),
    hand: [],
  };
};

/** The card on top of the pile, or undefined if the session and deck disagree. */
export const currentCard = (session: SparkSession, deck: Deck): Card | undefined => {
  const id = session.order[session.position];

  return deck.cards.find((card) => card.id === id);
};

/**
 * Moves to the next card. When the pile runs out it is reshuffled from the
 * cards not yet kept (or the whole deck once every card is kept), never
 * starting with the card that was just on top.
 */
const advance = (session: SparkSession, deck: Deck, random: Random): SparkSession => {
  const next = session.position + 1;

  if (next < session.order.length) return {...session, position: next};

  const keptIds = new Set(session.hand.map((kept) => kept.card.id));
  const remaining = deck.cards.map((card) => card.id).filter((id) => !keptIds.has(id));
  const pool = remaining.length > 0 ? remaining : deck.cards.map((card) => card.id);
  const order = shuffle(pool, random);
  const lastId = session.order[session.position];

  if (order.length > 1 && order[0] === lastId) order.push(order.shift() as string);

  return {...session, position: 0, order};
};

/** Hands saved before the limit existed can hold more than HAND_LIMIT cards. */
export const isHandFull = (session: SparkSession): boolean => session.hand.length >= HAND_LIMIT;

export const discardCard = (
  session: SparkSession,
  deck: Deck,
  random: Random = Math.random,
): SparkSession => {
  return advance(session, deck, random);
};

/** Moves the top card into the hand. A full hand stays as it is. */
export const keepCard = (
  session: SparkSession,
  deck: Deck,
  {idea, now = new Date()}: {idea: string; now?: Date},
  random: Random = Math.random,
): SparkSession => {
  if (isHandFull(session)) return session;

  const card = currentCard(session, deck);

  if (!card) return advance(session, deck, random);

  const kept: KeptCard = {
    idea: idea.trim().slice(0, KEPT_IDEA_MAX),
    card,
    keptAt: now.toISOString(),
  };

  return advance({...session, hand: [...session.hand, kept]}, deck, random);
};

/** Takes the kept card at `index` out of the hand. The pile is not touched. */
export const removeKeptCard = (session: SparkSession, index: number): SparkSession => {
  if (index < 0 || index >= session.hand.length) return session;

  return {...session, hand: session.hand.filter((_, i) => i !== index)};
};

/** Empties the hand for a new round. The pile carries on where it was. */
export const clearHand = (session: SparkSession): SparkSession => ({...session, hand: []});

/**
 * Rebuilds a session saved on the device. Returns null when the saved data is
 * missing, invalid or no longer matches the deck (say, cards were removed in
 * an update), so the caller can start a fresh session instead of crashing.
 * Kept cards are restored even if their card has since left the deck.
 */
export const restoreSparkSession = (saved: unknown, deck: Deck): SparkSession | null => {
  const parsed = SparkSessionSchema.safeParse(saved);

  if (!parsed.success) return null;

  const session = parsed.data;
  const deckIds = new Set(deck.cards.map((card) => card.id));
  const pileMatchesDeck = session.order.every((id) => deckIds.has(id));

  if (session.deckId !== deck.id || !pileMatchesDeck) {
    return {...createSparkSession(deck), hand: session.hand};
  }

  if (session.position >= session.order.length) return {...session, position: 0};

  return session;
};
