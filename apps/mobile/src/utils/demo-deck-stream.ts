import type {DeckRequest, DeckStreamEvent} from '@spark-deck/shared';

import {demoDeckEvents} from '@spark-deck/shared';
import {newId} from './new-id';

const DEAL_INTERVAL_MS = 450;

/** Stands in for `streamDeck` in the web demo: deals a sample deck card by card. */
export const streamDemoDeck = async (
  request: DeckRequest,
  onEvent: (event: DeckStreamEvent) => void,
  signal: AbortSignal,
): Promise<void> => {
  for (const event of demoDeckEvents(request.mode, newId('demo-'))) {
    await new Promise((resolve) => setTimeout(resolve, DEAL_INTERVAL_MS));

    if (signal.aborted) return;

    onEvent(event);
  }
};
