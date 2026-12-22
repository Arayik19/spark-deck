import type {CallModel} from './generate';
import type {RateLimiter} from './rate-limit';

import {DeckRequestSchema, encodeDeckStreamEvent} from '@spark-deck/shared';
import {generateDeckEvents} from './generate';

export type DeckHandlerDeps = {
  callModel: CallModel;
  rateLimiter: RateLimiter;
  newDeckId?: () => string;
  onError?: (error: unknown) => void;
};

const DEVICE_ID = /^[A-Za-z0-9:_-]{8,64}$/;

const json = (status: number, body: object, headers: Record<string, string> = {}) =>
  new Response(JSON.stringify(body), {
    status,
    headers: {'Content-Type': 'application/json', ...headers},
  });

const defaultDeckId = () =>
  `ai-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;

/**
 * POST handler built on the Fetch API Request/Response, so it runs on any
 * host that speaks it (Expo API routes, TanStack Start, Workers, Node 22).
 * Expects a DeckRequest body and an `x-device-id` header for rate limiting,
 * and answers with newline-delimited DeckStreamEvents.
 */
export const handleDeckRequest = async (
  request: Request,
  deps: DeckHandlerDeps,
): Promise<Response> => {
  if (request.method !== 'POST') return json(405, {error: 'Use POST'}, {Allow: 'POST'});

  const deviceId = request.headers.get('x-device-id') ?? '';

  if (!DEVICE_ID.test(deviceId)) return json(400, {error: 'Missing device id'});

  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return json(400, {error: 'Body must be JSON'});
  }

  const parsed = DeckRequestSchema.safeParse(body);

  if (!parsed.success) return json(400, {error: 'Invalid deck request'});

  if (!(await deps.rateLimiter.take(deviceId))) {
    return json(429, {error: 'Too many decks for now'}, {'Retry-After': '3600'});
  }

  const events = generateDeckEvents(parsed.data, {
    callModel: deps.callModel,
    deckId: (deps.newDeckId ?? defaultDeckId)(),
  });
  const encoder = new TextEncoder();

  const stream = new ReadableStream<Uint8Array>({
    async pull(controller) {
      try {
        const {done, value} = await events.next();

        if (done) controller.close();
        else controller.enqueue(encoder.encode(encodeDeckStreamEvent(value)));
      } catch (error) {
        deps.onError?.(error);
        const message = 'The dealer is busy. Try again in a minute.';
        controller.enqueue(encoder.encode(encodeDeckStreamEvent({type: 'error', message})));
        controller.close();
      }
    },
    async cancel() {
      await events.return(undefined);
    },
  });

  return new Response(stream, {
    headers: {'Content-Type': 'application/x-ndjson', 'Cache-Control': 'no-store'},
  });
};
