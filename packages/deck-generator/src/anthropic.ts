import type {CallModel} from './generate';

import Anthropic from '@anthropic-ai/sdk';
import {GeneratedDeckSchema} from '@spark-deck/shared';
import {betaZodOutputFormat} from '@anthropic-ai/sdk/helpers/beta/zod';

// Haiku keeps each deck cheap enough for the AI deck subscription. Pass
// `model: 'claude-opus-5-5'` to createAnthropicModel for richer decks.
export const DEFAULT_DECK_MODEL = 'claude-haiku-5-5';

/**
 * Streams a deck from Claude with structured output, so the text is always
 * JSON shaped like GeneratedDeckSchema. Length caps are re-checked per card
 * in generate.ts, since a schema can't make the model count characters.
 */
export const createAnthropicModel = ({
  client = new Anthropic(),
  model = DEFAULT_DECK_MODEL,
}: {client?: Anthropic; model?: string} = {}): CallModel => {
  // Haiku has no server-side fallback; the other current models re-run a
  // declined request on Anthropic's recommended fallback model.
  const fallback = model.includes('haiku')
    ? {}
    : {betas: ['server-side-fallback-2026-07-01'], fallbacks: 'default' as const};

  return async function* callModel({prompt, system}) {
    const stream = client.beta.messages.stream({
      ...fallback,
      model,
      system,
      max_tokens: 8000,
      output_config: {effort: 'low', format: betaZodOutputFormat(GeneratedDeckSchema)},
      messages: [{role: 'user', content: prompt}],
    });

    for await (const event of stream) {
      if (event.type === 'content_block_delta' && event.delta.type === 'text_delta') {
        yield {type: 'text', text: event.delta.text};
      }
    }

    const message = await stream.finalMessage();
    yield {type: 'stop', reason: message.stop_reason};
  };
};
