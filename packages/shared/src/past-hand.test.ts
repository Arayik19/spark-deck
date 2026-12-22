import type {Option} from './tournament';
import type {PastHand} from './past-hand';

import {it, expect, describe} from 'vitest';
import {addPastHand, removePastHand, restorePastHands} from './past-hand';

const options: Option[] = [
  {
    id: 'kept:0',
    label: 'A cooking timer',
    card: {id: 'c1', category: 'remix', prompt: 'Mix two tools'},
  },
  {id: 'manual:1', label: 'Typed by hand'},
];
const now = new Date('2026-12-22T12:00:00.000Z');

const add = (hands: PastHand[], id: string) => {
  return addPastHand(hands, {id, now, options, deckTitle: 'Starter deck'});
};

describe('addPastHand', () => {
  it('saves every option with the deck title and the date', () => {
    expect(add([], 'one')).toEqual([
      {id: 'one', options, deckTitle: 'Starter deck', savedAt: '2026-12-22T12:00:00.000Z'},
    ]);
  });

  it('puts the newest hand first', () => {
    expect(add(add([], 'one'), 'two').map((hand) => hand.id)).toEqual(['two', 'one']);
  });

  it('does not save an empty hand', () => {
    const hands = add([], 'one');
    expect(addPastHand(hands, {id: 'two', now, options: [], deckTitle: 'Deck'})).toEqual(hands);
  });
});

describe('removePastHand', () => {
  it('removes only that hand', () => {
    const hands = add(add([], 'one'), 'two');
    expect(removePastHand(hands, 'one').map((hand) => hand.id)).toEqual(['two']);
  });
});

describe('restorePastHands', () => {
  // Saved hands go through JSON on the device.
  const roundTrip = (value: unknown) => JSON.parse(JSON.stringify(value)) as unknown;

  it('restores saved hands as they were', () => {
    const hands = add(add([], 'one'), 'two');
    expect(restorePastHands(roundTrip(hands))).toEqual(hands);
  });

  it('drops a broken hand and keeps the rest', () => {
    const hands = add([], 'one');
    expect(restorePastHands([{id: 'broken'}, ...hands])).toEqual(hands);
  });

  it('returns null when there is no saved list', () => {
    expect(restorePastHands(null)).toBeNull();
  });
});
