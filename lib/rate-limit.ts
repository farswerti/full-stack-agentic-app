import "server-only";
import { redis } from "./redis";
import { headers } from "next/headers";

export interface RateLimitConfig {
  /** Identifier (e.g., userId or IP) */
  identifier: string;
  /** Window size in seconds */
  windowSeconds: number;
  /** Maximum requests per window */
  maxRequests: number;
}

export interface RateLimitResult {
  success: boolean;
  remaining: number;
  reset: number;
  limit: number;
}

/**
 * Sliding window rate limiter using Redis sorted sets.
 * Uses a Lua script for atomic check-and-increment to avoid counting blocked requests.
 *
 * Fails open: if Redis is unavailable, requests are allowed through with a warning log.
 */
export async function rateLimit(config: RateLimitConfig): Promise<RateLimitResult> {
  const { identifier, windowSeconds, maxRequests } = config;
  const now = Date.now();
  const windowMs = windowSeconds * 1000;
  const windowStart = now - windowMs;
  const key = `rate_limit:${identifier}`;
  const member = `${now}-${identifier}`;

  // Atomic sliding window using Lua script:
  // 1. Remove expired entries
  // 2. Count current entries
  // 3. If under limit, add the new entry and set expiry
  // 4. Return [count_before_add, was_added]
  const luaScript = `
    local key = KEYS[1]
    local now = tonumber(ARGV[1])
    local window_start = tonumber(ARGV[2])
    local max_requests = tonumber(ARGV[3])
    local member = ARGV[4]
    local expire = tonumber(ARGV[5])

    redis.call('ZREMRANGEBYSCORE', key, '-inf', window_start)
    local count = redis.call('ZCARD', key)

    if count < max_requests then
      redis.call('ZADD', key, now, member)
      redis.call('EXPIRE', key, expire)
      return {count, 1}
    else
      return {count, 0}
    end
  `;

  try {
    const result = await redis.eval(
      luaScript,
      1,
      key,
      String(now),
      String(windowStart),
      String(maxRequests),
      member,
      String(windowSeconds + 1)
    ) as [number, number];

    const count = result[0];
    const wasAdded = result[1] === 1;
    const success = wasAdded;
    const remaining = Math.max(0, maxRequests - count - (wasAdded ? 1 : 0));
    const reset = Math.floor((now + windowMs) / 1000);

    return { success, remaining, reset, limit: maxRequests };
  } catch (error) {
    console.error("[RateLimit] Redis error, failing open for identifier:", identifier, error);
    return { success: true, remaining: maxRequests - 1, reset: Math.floor((now + windowMs) / 1000), limit: maxRequests };
  }
}

/**
 * Helper to get client IP from Next.js request headers
 */
export async function getClientIp(): Promise<string> {
  const headersList = await headers();
  return (
    headersList.get("x-forwarded-for")?.split(",")[0]?.trim() ??
    headersList.get("x-real-ip") ??
    "unknown"
  );
}

/** Common rate limit presets */
export const RateLimits = {
  API_GENERAL: { windowSeconds: 60, maxRequests: 100 },
  AUTH_LOGIN: { windowSeconds: 300, maxRequests: 5 },
  AUTH_REGISTER: { windowSeconds: 3600, maxRequests: 3 },
  MUTATION: { windowSeconds: 60, maxRequests: 30 },
} as const;
