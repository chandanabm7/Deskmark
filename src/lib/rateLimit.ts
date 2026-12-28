export interface RateLimitOptions {
  windowMs: number;
  maxPerWindow: number;
  dailyCap: number;
}

export interface RateLimitResult {
  ok: boolean;
  reason?: 'rate_limit' | 'daily_cap';
  retryAfterSeconds?: number;
}

/** Small in-memory limiter for one serverless instance. Best effort, never used for billing. */
export class MemoryRateLimiter {
  private hits = new Map<string, number[]>();
  private dailyCount = 0;
  private dailyKey = '';
  private options: RateLimitOptions;
  private readonly maxKeys = 5000;

  constructor(options: RateLimitOptions) {
    this.options = options;
  }

  /** Drop IP keys with no hits left in the current window, so memory does not grow for ever. */
  private prune(now: number): void {
    const windowStart = now - this.options.windowMs;
    for (const [key, times] of this.hits) {
      const latest = times[times.length - 1];
      if (latest === undefined || latest <= windowStart) this.hits.delete(key);
    }
  }

  check(key: string, now: number): RateLimitResult {
    const dayKey = new Date(now).toISOString().slice(0, 10);
    if (dayKey !== this.dailyKey) {
      this.dailyKey = dayKey;
      this.dailyCount = 0;
    }
    if (this.hits.size >= this.maxKeys) this.prune(now);
    if (this.dailyCount >= this.options.dailyCap) {
      return { ok: false, reason: 'daily_cap' };
    }
    const windowStart = now - this.options.windowMs;
    const existing = (this.hits.get(key) ?? []).filter((time) => time > windowStart);
    if (existing.length >= this.options.maxPerWindow) {
      const oldest = existing[0] ?? now;
      this.hits.set(key, existing);
      return {
        ok: false,
        reason: 'rate_limit',
        retryAfterSeconds: Math.max(1, Math.ceil((oldest + this.options.windowMs - now) / 1000)),
      };
    }
    existing.push(now);
    this.hits.set(key, existing);
    this.dailyCount += 1;
    return { ok: true };
  }
}
