import { describe, it, expect, vi, beforeEach } from "vitest";

vi.mock("@/lib/redis", () => ({
  redis: {
    eval: vi.fn().mockResolvedValue([3, 1]),
  },
}));

vi.mock("next/headers", () => ({
  headers: vi.fn().mockResolvedValue({
    get: vi.fn((name: string) => {
      if (name === "x-forwarded-for") return "1.2.3.4, 10.0.0.1";
      if (name === "x-real-ip") return "1.2.3.4";
      return null;
    }),
  }),
}));

import { rateLimit, getClientIp, RateLimits } from "@/lib/rate-limit";
import { redis } from "@/lib/redis";

describe("rateLimit", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("allows requests under the limit", async () => {
    // [count_before_add=3, was_added=1]
    (redis.eval as ReturnType<typeof vi.fn>).mockResolvedValue([3, 1]);

    const result = await rateLimit({
      identifier: "test-user",
      windowSeconds: 60,
      maxRequests: 10,
    });

    expect(result.success).toBe(true);
    expect(result.limit).toBe(10);
    expect(result.remaining).toBe(6); // 10 - 3 - 1 = 6
  });

  it("blocks requests at the limit", async () => {
    // [count_before_add=10, was_added=0]
    (redis.eval as ReturnType<typeof vi.fn>).mockResolvedValue([10, 0]);

    const result = await rateLimit({
      identifier: "test-user",
      windowSeconds: 60,
      maxRequests: 10,
    });

    expect(result.success).toBe(false);
    expect(result.remaining).toBe(0);
  });

  it("calls redis.eval with the correct key", async () => {
    (redis.eval as ReturnType<typeof vi.fn>).mockResolvedValue([0, 1]);

    await rateLimit({
      identifier: "my-id",
      windowSeconds: 120,
      maxRequests: 5,
    });

    expect(redis.eval).toHaveBeenCalledWith(
      expect.any(String), // Lua script
      1,                   // number of keys
      "rate_limit:my-id",  // key
      expect.any(String),  // now
      expect.any(String),  // windowStart
      "5",                 // maxRequests
      expect.any(String),  // member
      "121"                // windowSeconds + 1
    );
  });

  it("returns correct remaining when request is added", async () => {
    // count=0 before add, was_added=1 => remaining = 5 - 0 - 1 = 4
    (redis.eval as ReturnType<typeof vi.fn>).mockResolvedValue([0, 1]);

    const result = await rateLimit({
      identifier: "fresh-user",
      windowSeconds: 60,
      maxRequests: 5,
    });

    expect(result.success).toBe(true);
    expect(result.remaining).toBe(4);
  });

  it("returns reset as future timestamp", async () => {
    (redis.eval as ReturnType<typeof vi.fn>).mockResolvedValue([0, 1]);

    const before = Math.floor(Date.now() / 1000);
    const result = await rateLimit({
      identifier: "user",
      windowSeconds: 60,
      maxRequests: 10,
    });

    expect(result.reset).toBeGreaterThanOrEqual(before + 60);
  });
});

describe("getClientIp", () => {
  it("returns the first IP from x-forwarded-for", async () => {
    const ip = await getClientIp();
    expect(ip).toBe("1.2.3.4");
  });

  it("falls back to x-real-ip when x-forwarded-for is absent", async () => {
    const { headers } = await import("next/headers");
    (headers as ReturnType<typeof vi.fn>).mockResolvedValueOnce({
      get: vi.fn((name: string) => {
        if (name === "x-forwarded-for") return null;
        if (name === "x-real-ip") return "5.6.7.8";
        return null;
      }),
    });

    const ip = await getClientIp();
    expect(ip).toBe("5.6.7.8");
  });

  it("returns 'unknown' when no IP headers are present", async () => {
    const { headers } = await import("next/headers");
    (headers as ReturnType<typeof vi.fn>).mockResolvedValueOnce({
      get: vi.fn(() => null),
    });

    const ip = await getClientIp();
    expect(ip).toBe("unknown");
  });
});

describe("RateLimits presets", () => {
  it("has correct API_GENERAL preset", () => {
    expect(RateLimits.API_GENERAL).toEqual({ windowSeconds: 60, maxRequests: 100 });
  });

  it("has correct AUTH_LOGIN preset", () => {
    expect(RateLimits.AUTH_LOGIN).toEqual({ windowSeconds: 300, maxRequests: 5 });
  });

  it("has correct AUTH_REGISTER preset", () => {
    expect(RateLimits.AUTH_REGISTER).toEqual({ windowSeconds: 3600, maxRequests: 3 });
  });

  it("has correct MUTATION preset", () => {
    expect(RateLimits.MUTATION).toEqual({ windowSeconds: 60, maxRequests: 30 });
  });
});
