import type {Deck} from './deck';

import {z} from 'zod';
import {CardSchema} from './card';

/** Spark widens the options; choose narrows them down. */
export const DECK_MODES = ['spark', 'choose'] as const;
export const DeckModeSchema = z.enum(DECK_MODES);
export type DeckMode = z.infer<typeof DeckModeSchema>;

export const DECK_VIBES = ['practical', 'wild', 'playful'] as const;
export const DeckVibeSchema = z.enum(DECK_VIBES);
export type DeckVibe = z.infer<typeof DeckVibeSchema>;

/** Tappable constraint chips on the create-deck screen. */
export const DECK_CONSTRAINTS = ['low-budget', 'little-time', 'beginner-skills'] as const;
export const DeckConstraintSchema = z.enum(DECK_CONSTRAINTS);
export type DeckConstraint = z.infer<typeof DeckConstraintSchema>;

export const DECK_TOPIC_MAX = 140;
export const DECK_TITLE_MAX = 40;
export const GENERATED_DECK_MIN_CARDS = 8;
export const GENERATED_DECK_MAX_CARDS = 15;

/** What the app sends to the generation endpoint. */
export const DeckRequestSchema = z.object({
  topic: z.string().trim().min(1).max(DECK_TOPIC_MAX),
  mode: DeckModeSchema,
  vibe: DeckVibeSchema,
  constraints: z
    .array(DeckConstraintSchema)
    .default([])
    .refine((list) => new Set(list).size === list.length, {
      message: 'Constraints must not repeat',
    }),
});

export type DeckRequest = z.infer<typeof DeckRequestSchema>;
export type DeckRequestInput = z.input<typeof DeckRequestSchema>;

/** The create-deck form while the user fills it in: the topic may still be empty. */
export const DeckDraftSchema = DeckRequestSchema.extend({
  topic: z.string().max(DECK_TOPIC_MAX),
});

export type DeckDraft = z.infer<typeof DeckDraftSchema>;

export const emptyDeckDraft = (): DeckDraft => ({
  topic: '',
  mode: 'spark',
  vibe: 'practical',
  constraints: [],
});

/** Reads a saved draft back, or null when it is missing or no longer valid. */
export const restoreDeckDraft = (saved: unknown): DeckDraft | null => {
  return DeckDraftSchema.safeParse(saved).data ?? null;
};

/** The request to send for a draft, or null while the topic is still empty. */
export const requestFromDraft = (draft: DeckDraft): DeckRequest | null => {
  return DeckRequestSchema.safeParse(draft).data ?? null;
};

/** Turns a constraint chip on or off. */
export const toggleConstraint = (draft: DeckDraft, constraint: DeckConstraint): DeckDraft => {
  const constraints = draft.constraints.includes(constraint)
    ? draft.constraints.filter((item) => item !== constraint)
    : [...draft.constraints, constraint];

  return {...draft, constraints};
};

/** A card as the model writes it. The server assigns ids, never the model. */
export const GeneratedCardSchema = CardSchema.omit({id: true});
export type GeneratedCard = z.infer<typeof GeneratedCardSchema>;

/** The full model output. Anything that fails this is retried or rejected. */
export const GeneratedDeckSchema = z.object({
  title: z.string().trim().min(1).max(DECK_TITLE_MAX),
  cards: z.array(GeneratedCardSchema).min(GENERATED_DECK_MIN_CARDS).max(GENERATED_DECK_MAX_CARDS),
});

export type GeneratedDeck = z.infer<typeof GeneratedDeckSchema>;

/**
 * Turns validated model output into a regular deck, so AI decks work
 * everywhere a starter deck does.
 */
export const deckFromGenerated = (
  generated: GeneratedDeck,
  deckId: string,
  cardId: (index: number) => string = (index) => `${deckId}-${index + 1}`,
): Deck => ({
  id: deckId,
  title: generated.title,
  cards: generated.cards.map((card, index) => ({...card, id: cardId(index)})),
});

/**
 * One line of the streamed response (newline-delimited JSON). The server
 * only sends a card after it passed `GeneratedCardSchema`, and ends with
 * `done` once the whole deck passed `GeneratedDeckSchema`.
 */
export const DeckStreamEventSchema = z.discriminatedUnion('type', [
  z.object({type: z.literal('title'), title: GeneratedDeckSchema.shape.title}),
  z.object({type: z.literal('card'), card: CardSchema}),
  z.object({type: z.literal('done'), deck: z.object({id: z.string().min(1)})}),
  z.object({type: z.literal('error'), message: z.string()}),
]);

export type DeckStreamEvent = z.infer<typeof DeckStreamEventSchema>;
