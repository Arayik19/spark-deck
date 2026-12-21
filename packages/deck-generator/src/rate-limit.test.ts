import {it, expect} from 'vitest';
import {createMemoryRateLimiter} from './rate-limit';

it('allows `limit` requests per window, per key', () => {
  let time = 0;
  const limiter = createMemoryRateLimiter({limit: 2, windowMs: 1000, now: () => time});

  expect([limiter.take('a'), limiter.take('a'), limiter.take('a'), limiter.take('b')]).toEqual([
    true,
    true,
    false,
    true,
  ]);

  time = 1001;
  expect(limiter.take('a')).toBe(true);
});
