/**
 * Simple in-memory cache with per-key TTL (time-to-live) expiry.
 * Used to avoid recomputing expensive aggregations (e.g. /summary)
 * on every request. Not shared across processes - fine for a single
 * Node instance / learning project.
 */
class TTLCache {
  constructor(defaultTtlMs = 60000) {
    this.defaultTtlMs = defaultTtlMs;
    this.store = new Map(); // key -> { value, expiresAt }
  }

  get(key) {
    const entry = this.store.get(key);
    if (!entry) return undefined;
    if (Date.now() > entry.expiresAt) {
      this.store.delete(key);
      return undefined;
    }
    return entry.value;
  }

  set(key, value, ttlMs = this.defaultTtlMs) {
    this.store.set(key, { value, expiresAt: Date.now() + ttlMs });
  }

  invalidate(key) {
    this.store.delete(key);
  }

  clear() {
    this.store.clear();
  }
}

// Single shared instance across the app.
const cache = new TTLCache(Number(process.env.CACHE_TTL_MS) || 60000);

module.exports = cache;
