import {z} from 'zod';
import {CardSchema} from './card';

/** A titled set of prompt cards. Card ids must be unique within a deck. */
export const DeckSchema = z
  .object({
    id: z.string().min(1),
    title: z.string().trim().min(1),
    cards: z.array(CardSchema).min(1),
  })
  .refine((deck) => new Set(deck.cards.map((card) => card.id)).size === deck.cards.length, {
    message: 'Card ids must be unique within a deck',
    path: ['cards'],
  });

export type Deck = z.infer<typeof DeckSchema>;

/** Reads saved decks back, or null when the saved value is not a valid list. */
export const restoreDecks = (saved: unknown): Deck[] | null => {
  return z.array(DeckSchema).safeParse(saved).data ?? null;
};
