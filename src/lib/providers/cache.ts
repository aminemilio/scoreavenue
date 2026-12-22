/* tiny in-memory cache (per server instance). The CDN/browser cache the HTTP response too. */
const store = new Map<string, { exp: number; value: unknown }>();

/** Fixed TTL. On failure, serves stale data if we have any. */
export async function cached<T>(key: string, ttlMs: number, load: () => Promise<T>): Promise<T> {
  return cachedDyn(key, async () => ({ value: await load(), ttlMs }));
}

/** TTL decided after loading (e.g. 24h once a match is finished, 30s while live). */
export async function cachedDyn<T>(key: string, load: () => Promise<{ value: T; ttlMs: number }>): Promise<T> {
  const hit = store.get(key);
  const now = Date.now();
  if (hit && hit.exp > now) return hit.value as T;
  try {
    const { value, ttlMs } = await load();
    store.set(key, { exp: now + ttlMs, value });
    if (store.size > 500) for (const [k, v] of store) if (v.exp < now) store.delete(k);
    return value;
  } catch (e) {
    if (hit) return hit.value as T;
    throw e;
  }
}
