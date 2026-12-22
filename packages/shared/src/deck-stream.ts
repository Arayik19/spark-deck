import type {Card} from './card';
import type {Deck} from './deck';
import type {DeckStreamEvent} from './ai-deck';

import {DeckSchema} from './deck';
import {DeckStreamEventSchema, GENERATED_DECK_MIN_CARDS} from './ai-deck';

/** One event as a line of newline-delimited JSON. */
export const encodeDeckStreamEvent = (event: DeckStreamEvent): string => {
  return `${JSON.stringify(event)}\n`;
};

/**
 * Splits streamed text into whole lines. Network chunks can end mid-line,
 * so the unfinished tail is kept until the next chunk (or `flush`).
 */
export const createLineSplitter = () => {
  let buffer = '';

  return {
    push(chunk: string): string[] {
      buffer += chunk;
      const lines = buffer.split('\n');
      buffer = lines.pop() ?? '';

      return lines.filter((line) => line.trim() !== '');
    },
    flush(): string[] {
      const rest = buffer.trim();
      buffer = '';

      return rest ? [rest] : [];
    },
  };
};

/** Parses one line, or returns null for anything that isn't a valid event. */
export const parseDeckStreamLine = (line: string): DeckStreamEvent | null => {
  try {
    return DeckStreamEventSchema.safeParse(JSON.parse(line)).data ?? null;
  } catch {
    return null;
  }
};

export type DealState =
  | {status: 'dealing'; title?: string; cards: Card[]}
  | {status: 'done'; title: string; cards: Card[]; deck: Deck}
  | {status: 'error'; title?: string; cards: Card[]; message: string};

export const initialDealState: DealState = {status: 'dealing', cards: []};

const failed = (state: DealState, message: string): DealState => ({
  status: 'error',
  title: state.title,
  cards: state.cards,
  message,
});

/**
 * Folds stream events into what the deal screen shows. Events after
 * `done` or `error` are ignored. `done` only counts when the cards
 * received make a valid deck, so a half-dealt deck is never saved.
 */
export const dealReducer = (state: DealState, event: DeckStreamEvent): DealState => {
  if (state.status !== 'dealing') return state;

  switch (event.type) {
    case 'title':
      return {...state, title: event.title};
    case 'card':
      return {...state, cards: [...state.cards, event.card]};
    case 'error':
      return failed(state, event.message);
    case 'done': {
      const deck = DeckSchema.safeParse({
        id: event.deck.id,
        title: state.title,
        cards: state.cards,
      }).data;

      if (!deck || deck.cards.length < GENERATED_DECK_MIN_CARDS) {
        return failed(state, 'The deck came back incomplete.');
      }

      return {status: 'done', title: deck.title, cards: deck.cards, deck};
    }
  }
};

/** For a connection that ends without `done` or `error`. */
export const endDeal = (state: DealState): DealState => {
  return state.status === 'dealing' ? failed(state, 'The connection dropped.') : state;
};
