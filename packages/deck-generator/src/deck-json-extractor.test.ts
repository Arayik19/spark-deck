import {it, expect, describe} from 'vitest';
import {createDeckJsonExtractor} from './deck-json-extractor';

const feed = (text: string, size: number) => {
  const extractor = createDeckJsonExtractor();
  const pieces = [];

  for (let at = 0; at < text.length; at += size)
    pieces.push(...extractor.push(text.slice(at, at + size)));

  return pieces;
};

describe('createDeckJsonExtractor', () => {
  const text = JSON.stringify({
    title: 'Gifts: "odd" {ideas}',
    cards: [
      {category: 'remix', prompt: 'Mix {two} hobbies', hint: 'a "quote" \\ here'},
      {category: 'scale', prompt: 'Make it tiny'},
    ],
  });

  it.each([1, 3, 50, text.length])(
    'extracts the title and every card with %i-char chunks',
    (size) => {
      expect(feed(text, size)).toEqual([
        {type: 'title', title: 'Gifts: "odd" {ideas}'},
        {
          type: 'card',
          card: {category: 'remix', prompt: 'Mix {two} hobbies', hint: 'a "quote" \\ here'},
        },
        {type: 'card', card: {category: 'scale', prompt: 'Make it tiny'}},
      ]);
    },
  );

  it('emits a card as soon as it closes, before the deck ends', () => {
    const extractor = createDeckJsonExtractor();

    expect(extractor.push('{"title":"T","cards":[{"category":"remix","prompt":"A"},')).toHaveLength(
      2,
    );
    expect(extractor.push('{"category":"scale"')).toEqual([]);
  });

  it('ignores objects nested under other keys', () => {
    expect(feed('{"meta":{"title":"x"},"title":"Real","cards":[]}', 4)).toEqual([
      {type: 'title', title: 'Real'},
    ]);
  });
});
