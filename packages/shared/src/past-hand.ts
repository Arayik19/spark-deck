import type {Option} from './tournament';

import {z} from 'zod';
import {OptionSchema} from './tournament';

/**
 * A hand put away when the user started a new one. It holds copies of the
 * options and the deck's title, so it outlives the deck it came from.
 */
export const PastHandSchema = z.object({
  id: z.string().min(1),
  savedAt: z.iso.datetime(),
  deckTitle: z.string().min(1),
  options: z.array(OptionSchema).min(1),
});

export type PastHand = z.infer<typeof PastHandSchema>;

/** Puts a hand at the front of the list. An empty hand is not worth saving. */
export const addPastHand = (
  hands: readonly PastHand[],
  {
    id,
    options,
    deckTitle,
    now = new Date(),
  }: {id: string; now?: Date; deckTitle: string; options: readonly Option[]},
): PastHand[] => {
  if (options.length === 0) return [...hands];

  return [{id, deckTitle, options: [...options], savedAt: now.toISOString()}, ...hands];
};

export const removePastHand = (hands: readonly PastHand[], id: string): PastHand[] => {
  return hands.filter((hand) => hand.id !== id);
};

/** Rebuilds the saved list, dropping any hand that is no longer valid. */
export const restorePastHands = (saved: unknown): PastHand[] | null => {
  if (!Array.isArray(saved)) return null;

  return saved.flatMap((entry) => {
    const parsed = PastHandSchema.safeParse(entry);

    return parsed.success ? [parsed.data] : [];
  });
};
