import type {DeckRequest, DeckStreamEvent} from '@spark-deck/shared';

import {fetch} from 'expo/fetch';
import {createLineSplitter, parseDeckStreamLine} from '@spark-deck/shared';
import {deviceId} from './device-id';

/**
 * Where the generation endpoint lives. Set `EXPO_PUBLIC_DECK_API_URL` in
 * `.env`; EXPO_PUBLIC_ values are inlined at build time, so never put the
 * model API key in one.
 */
const DECK_API_URL = process.env.EXPO_PUBLIC_DECK_API_URL ?? '/api/deck';

/**
 * Asks the endpoint for a deck and calls `onEvent` for each streamed line.
 * RN difference: the global fetch in React Native buffers the whole body,
 * so `expo/fetch` is used to read the response as it arrives.
 */
export const streamDeck = async (
  request: DeckRequest,
  onEvent: (event: DeckStreamEvent) => void,
  signal: AbortSignal,
): Promise<void> => {
  const response = await fetch(DECK_API_URL, {
    signal,
    method: 'POST',
    body: JSON.stringify(request),
    headers: {'Content-Type': 'application/json', 'x-device-id': deviceId()},
  });

  if (!response.ok || !response.body) {
    const message = response.status === 429 ? 'Too many decks for now. Try again later.' : null;

    onEvent({type: 'error', message: message ?? 'Could not deal a deck. Try again.'});

    return;
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  const splitter = createLineSplitter();

  const emit = (lines: string[]) => {
    for (const line of lines) {
      const event = parseDeckStreamLine(line);

      if (event) onEvent(event);
    }
  };

  for (;;) {
    const {done, value} = await reader.read();

    if (done) break;

    emit(splitter.push(decoder.decode(value, {stream: true})));
  }

  emit(splitter.push(decoder.decode()));
  emit(splitter.flush());
};
