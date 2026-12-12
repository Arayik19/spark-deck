import { z } from 'zod';

/** The thinking styles a prompt card can come from. */
export const CARD_CATEGORIES = [
  'constraint',
  'reversal',
  'remix',
  'memory',
  'scale',
  'subtraction',
] as const;

export const CardCategorySchema = z.enum(CARD_CATEGORIES);
export type CardCategory = z.infer<typeof CardCategorySchema>;

/** Length caps keep cards readable at the large card type size. */
export const CARD_PROMPT_MAX = 80;
export const CARD_HINT_MAX = 60;

export const CardSchema = z.object({
  id: z.string().min(1),
  category: CardCategorySchema,
  prompt: z.string().trim().min(1).max(CARD_PROMPT_MAX),
  hint: z.string().trim().max(CARD_HINT_MAX).optional(),
});

export type Card = z.infer<typeof CardSchema>;
