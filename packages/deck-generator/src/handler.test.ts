import {it, expect, describe} from 'vitest';
import {handleDeckRequest} from './handler';
import {createMemoryRateLimiter} from './rate-limit';
import {card, deckJson, fakeModel} from './test-helpers';

const body = {topic: 'Gift for my sister', mode: 'spark', vibe: 'wild'};
const post = (payload: unknown, deviceId = 'device-123') =>
  new Request('http://local/api/deck', {
    method: 'POST',
    body: JSON.stringify(payload),
    headers: {'x-device-id': deviceId},
  });
const deps = (limit = 5) => ({
  newDeckId: () => 'd',
  rateLimiter: createMemoryRateLimiter({limit, windowMs: 60_000}),
  callModel: fakeModel([
    {
      text: deckJson(
        'Gift ideas',
        Array.from({length: 8}, (_, i) => card(i)),
      ),
    },
  ]).callModel,
});

describe('handleDeckRequest', () => {
  it('streams newline-delimited events', async () => {
    const response = await handleDeckRequest(post(body), deps());
    const lines = (await response.text())
      .trim()
      .split('\n')
      .map((line) => JSON.parse(line));

    expect(response.headers.get('content-type')).toBe('application/x-ndjson');
    expect(lines[0]).toEqual({type: 'title', title: 'Gift ideas'});
    expect(lines.at(-1)).toEqual({type: 'done', deck: {id: 'd'}});
  });

  it('rejects bad requests before calling the model', async () => {
    expect((await handleDeckRequest(post({...body, mode: 'rank'}), deps())).status).toBe(400);
    expect((await handleDeckRequest(post(body, ''), deps())).status).toBe(400);
    expect((await handleDeckRequest(new Request('http://local/api/deck'), deps())).status).toBe(
      405,
    );
  });

  it('rate limits per device', async () => {
    const shared = deps(1);

    expect((await handleDeckRequest(post(body), shared)).status).toBe(200);
    expect((await handleDeckRequest(post(body), shared)).status).toBe(429);
    expect((await handleDeckRequest(post(body, 'other-device'), shared)).status).toBe(200);
  });

  it('turns a model failure into an error event', async () => {
    const errors: unknown[] = [];
    const failing = {
      ...deps(),
      onError: (error: unknown) => errors.push(error),
      // eslint-disable-next-line require-yield
      callModel: async function* () {
        throw new Error('overloaded');
      },
    };
    const text = await (await handleDeckRequest(post(body), failing)).text();

    expect(JSON.parse(text.trim())).toMatchObject({type: 'error'});
    expect(errors).toHaveLength(1);
  });
});
