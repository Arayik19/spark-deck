import type {DeckRequest} from '@spark-deck/shared';

import {it, expect, describe} from 'vitest';
import {MESSAGES, generateDeckEvents} from './generate';
import {card, collect, deckJson, fakeModel} from './test-helpers';

const request: DeckRequest = {
  topic: 'Gift for my sister',
  mode: 'spark',
  vibe: 'wild',
  constraints: [],
};
const cards = (from: number, count: number) =>
  Array.from({length: count}, (_, i) => card(from + i));
const run = (model: ReturnType<typeof fakeModel>) =>
  collect(generateDeckEvents(request, {deckId: 'd', callModel: model.callModel}));

describe('generateDeckEvents', () => {
  it('streams the title, each card with an id, then done', async () => {
    const events = await run(fakeModel([{text: deckJson('Gift ideas', cards(1, 8))}]));

    expect(events[0]).toEqual({type: 'title', title: 'Gift ideas'});
    expect(events[1]).toMatchObject({type: 'card', card: {id: 'd-1'}});
    expect(events.filter((event) => event.type === 'card')).toHaveLength(8);
    expect(events.at(-1)).toEqual({type: 'done', deck: {id: 'd'}});
  });

  it('drops invalid and duplicate cards and asks again for the missing ones', async () => {
    const first = [
      ...cards(1, 6),
      card(1),
      card(99, {category: 'random'}),
      card(98, {prompt: 'x'.repeat(81)}),
    ];
    const model = fakeModel([
      {text: deckJson('Gift ideas', first)},
      {text: deckJson('Again', cards(7, 8))},
    ]);
    const events = await run(model);
    const dealt = events.filter((event) => event.type === 'card');

    expect(model.calls()).toBe(2);
    expect(model.prompts[1]).toContain('already in the deck');
    expect(dealt).toHaveLength(14);
    expect(events.filter((event) => event.type === 'title')).toHaveLength(1);
    expect(events.at(-1)?.type).toBe('done');
  });

  it('stops at 15 cards', async () => {
    const events = await run(fakeModel([{text: deckJson('Many', cards(1, 20))}]));

    expect(events.filter((event) => event.type === 'card')).toHaveLength(15);
  });

  it('retries an attempt with an invalid title without showing anything', async () => {
    const model = fakeModel([
      {text: deckJson('x'.repeat(41), cards(1, 8))},
      {text: deckJson('Ok', cards(1, 8))},
    ]);
    const events = await run(model);

    expect(events[0]).toEqual({type: 'title', title: 'Ok'});
    expect(events.at(-1)?.type).toBe('done');
  });

  it('gives up with an error after the last attempt', async () => {
    const events = await run(fakeModel([{text: deckJson('Few', cards(1, 2))}]));

    expect(events.at(-1)).toEqual({type: 'error', message: MESSAGES.incomplete});
  });

  it('reports a refusal', async () => {
    const events = await run(fakeModel([{text: '', reason: 'refusal'}]));

    expect(events).toEqual([{type: 'error', message: MESSAGES.refused}]);
  });
});
