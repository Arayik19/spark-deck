import type {Card, DeckRequest, DeckStreamEvent} from '@spark-deck/shared';

import {
  GeneratedCardSchema,
  GeneratedDeckSchema,
  GENERATED_DECK_MIN_CARDS,
  GENERATED_DECK_MAX_CARDS,
} from '@spark-deck/shared';
import {buildDeckPrompt, DECK_SYSTEM_PROMPT} from './prompt';
import {createDeckJsonExtractor} from './deck-json-extractor';

export type ModelChunk = {type: 'text'; text: string} | {type: 'stop'; reason: string | null};

/** One streamed model call. The Anthropic adapter is in anthropic.ts; tests pass a fake. */
export type CallModel = (input: {system: string; prompt: string}) => AsyncIterable<ModelChunk>;

export const MESSAGES = {
  refused: 'We could not make a deck for that. Try putting it another way.',
  incomplete: 'The dealer ran out of ideas. Try again.',
} as const;

const normalize = (prompt: string) => prompt.toLowerCase().replace(/\s+/g, ' ').trim();

/**
 * Streams a deck as events. Every card is checked against the shared
 * schema before it is sent, so invalid output never reaches the app.
 * Invalid cards are dropped; if fewer than 8 valid cards came back, the
 * model is asked again for new ones, up to `maxAttempts` calls in total.
 */
export async function* generateDeckEvents(
  request: DeckRequest,
  {
    deckId,
    callModel,
    maxAttempts = 3,
  }: {deckId: string; callModel: CallModel; maxAttempts?: number},
): AsyncGenerator<DeckStreamEvent> {
  const cards: Card[] = [];
  const seen = new Set<string>();
  let title: string | undefined;

  for (
    let attempt = 0;
    attempt < maxAttempts && cards.length < GENERATED_DECK_MIN_CARDS;
    attempt++
  ) {
    const extractor = createDeckJsonExtractor();
    const prompt = buildDeckPrompt(
      request,
      cards.map((card) => card.prompt),
    );

    attempt: for await (const chunk of callModel({system: DECK_SYSTEM_PROMPT, prompt})) {
      if (chunk.type === 'stop') {
        if (chunk.reason === 'refusal' && cards.length === 0) {
          yield {type: 'error', message: MESSAGES.refused};

          return;
        }

        continue;
      }

      for (const piece of extractor.push(chunk.text)) {
        if (piece.type === 'title') {
          if (title !== undefined) continue;

          const parsed = GeneratedDeckSchema.shape.title.safeParse(piece.title);

          // A bad title means a bad attempt: start over before any card is shown.
          if (!parsed.success) break attempt;

          title = parsed.data;
          yield {type: 'title', title};

          continue;
        }

        const parsed = GeneratedCardSchema.safeParse(piece.card);

        if (!title || !parsed.success || cards.length >= GENERATED_DECK_MAX_CARDS) continue;

        const key = normalize(parsed.data.prompt);

        if (seen.has(key)) continue;

        seen.add(key);
        const card = {...parsed.data, id: `${deckId}-${cards.length + 1}`};
        cards.push(card);
        yield {type: 'card', card};
      }
    }
  }

  if (title && cards.length >= GENERATED_DECK_MIN_CARDS) {
    yield {type: 'done', deck: {id: deckId}};
  } else {
    yield {type: 'error', message: MESSAGES.incomplete};
  }
}
