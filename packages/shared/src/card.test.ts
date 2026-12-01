import { describe, expect, it } from 'vitest';
import { CARD_PROMPT_MAX, CardSchema } from './card';

const valid = {
  id: 'c1',
  category: 'constraint',
  prompt: 'Make it work without a screen.',
  hint: 'Sound, paper, touch — what is left?',
};

describe('CardSchema', () => {
  it('accepts a valid card', () => {
    expect(CardSchema.parse(valid)).toEqual(valid);
  });

  it('allows the hint to be omitted', () => {
    const { hint: _hint, ...noHint } = valid;
    expect(CardSchema.safeParse(noHint).success).toBe(true);
  });

  it('rejects an unknown category', () => {
    expect(CardSchema.safeParse({ ...valid, category: 'random' }).success).toBe(false);
  });

  it('rejects prompts over the length cap', () => {
    const prompt = 'x'.repeat(CARD_PROMPT_MAX + 1);
    expect(CardSchema.safeParse({ ...valid, prompt }).success).toBe(false);
  });

  it('rejects an empty prompt after trimming', () => {
    expect(CardSchema.safeParse({ ...valid, prompt: '   ' }).success).toBe(false);
  });
});
