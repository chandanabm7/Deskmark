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

  constructor(options: RateLimitOptions) {
    this.options = options;
  }

  check(key: string, now: number): RateLimitResult {
    const dayKey = new Date(now).toISOString().slice(0, 10);
    if (dayKey !== this.dailyKey) {
      this.dailyKey = dayKey;
      this.dailyCount = 0;
    }
    if (this.dailyCount >= this.options.dailyCap) {
      return { ok: false, reason: 'daily_cap' };
    }
    const windowStart = now - this.options.windowMs;
    const existing = (this.hits.get(key) ?? []).filter((time) => time > windowStart);
    if (existing.length >= this.options.maxPerWindow) {
      const oldest = existing[0] ?? now;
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
