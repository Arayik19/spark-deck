import type {DeckStreamEvent} from './ai-deck';

import {it, expect, describe} from 'vitest';
import {
  endDeal,
  dealReducer,
  initialDealState,
  createLineSplitter,
  parseDeckStreamLine,
  encodeDeckStreamEvent,
} from './deck-stream';

const card = (n: number) => ({id: `d-${n}`, category: 'remix' as const, prompt: `Prompt ${n}`});
const cardEvents = (count: number): DeckStreamEvent[] =>
  Array.from({length: count}, (_, index) => ({type: 'card', card: card(index + 1)}));
const run = (events: DeckStreamEvent[]) => events.reduce(dealReducer, initialDealState);

describe('createLineSplitter', () => {
  it('keeps a line split across chunks until it is complete', () => {
    const splitter = createLineSplitter();

    expect(splitter.push('{"a":1}\n{"b"')).toEqual(['{"a":1}']);
    expect(splitter.push(':2}\n\n')).toEqual(['{"b":2}']);
    expect(splitter.flush()).toEqual([]);
  });

  it('returns an unterminated last line on flush', () => {
    const splitter = createLineSplitter();
    splitter.push('{"a":1}');

    expect(splitter.flush()).toEqual(['{"a":1}']);
  });
});

describe('parseDeckStreamLine', () => {
  it('round-trips an encoded event', () => {
    const event: DeckStreamEvent = {type: 'title', title: 'Gift ideas'};

    expect(parseDeckStreamLine(encodeDeckStreamEvent(event))).toEqual(event);
  });

  it('returns null for junk and unknown events', () => {
    expect(parseDeckStreamLine('not json')).toBeNull();
    expect(parseDeckStreamLine('{"type":"surprise"}')).toBeNull();
  });
});

describe('dealReducer', () => {
  it('collects the title and cards, then finishes with a deck', () => {
    const state = run([
      {type: 'title', title: 'Gift ideas'},
      ...cardEvents(8),
      {type: 'done', deck: {id: 'd'}},
    ]);

    expect(state.status).toBe('done');
    expect(state.status === 'done' && state.deck.cards).toHaveLength(8);
  });

  it('fails a done with too few cards or no title', () => {
    expect(
      run([{type: 'title', title: 'T'}, ...cardEvents(3), {type: 'done', deck: {id: 'd'}}]).status,
    ).toBe('error');
    expect(run([...cardEvents(8), {type: 'done', deck: {id: 'd'}}]).status).toBe('error');
  });

  it('keeps the cards so far on an error and ignores later events', () => {
    const state = run([...cardEvents(2), {type: 'error', message: 'Busy'}, ...cardEvents(1)]);

    expect(state).toMatchObject({status: 'error', message: 'Busy'});
    expect(state.cards).toHaveLength(2);
  });

  it('turns a stream that just ends into an error', () => {
    expect(endDeal(run(cardEvents(2))).status).toBe('error');
    expect(endDeal(initialDealState)).toMatchObject({status: 'error'});
  });
});
