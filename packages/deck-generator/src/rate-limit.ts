export type RateLimiter = {
  /** Records one request for `key`. Returns false when the key is over its limit. */
  take: (key: string) => boolean | Promise<boolean>;
};

/**
 * Sliding-window limit kept in memory. Good for one server process; swap in
 * a shared store (KV, Redis) when the endpoint runs on many instances.
 */
export const createMemoryRateLimiter = ({
  limit,
  windowMs,
  now = Date.now,
}: {
  limit: number;
  windowMs: number;
  now?: () => number;
}): RateLimiter => {
  const hits = new Map<string, number[]>();

  return {
    take(key) {
      const time = now();
      const recent = (hits.get(key) ?? []).filter((at) => time - at < windowMs);

      if (recent.length >= limit) {
        hits.set(key, recent);

        return false;
      }

      hits.set(key, [...recent, time]);

      return true;
    },
  };
};
