import { describe, it, expect, vi, beforeEach } from "vitest";

// Mock redis before importing rate-limit
vi.mock("@/lib/redis", () => ({
  redis: {
    // The rate limiter uses redis.eval() with a Lua script that returns [count, wasAdded]
    eval: vi.fn().mockResolvedValue([3, 1]), // 3 existing requests, was added
  },
}));

vi.mock("next/headers", () => ({
  headers: vi.fn().mockResolvedValue({
    get: vi.fn().mockReturnValue(null),
  }),
}));

import { rateLimit } from "@/lib/rate-limit";

describe("rateLimit", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("allows requests under the limit", async () => {
    const result = await rateLimit({
      identifier: "test-user",
      windowSeconds: 60,
      maxRequests: 10,
    });

    expect(result.success).toBe(true);
    expect(result.limit).toBe(10);
    expect(result.remaining).toBe(6); // 10 - 3 - 1 = 6
  });

  it("blocks requests over the limit", async () => {
    const { redis } = await import("@/lib/redis");
    (redis.eval as ReturnType<typeof vi.fn>).mockResolvedValue([10, 0]); // At limit, not added

    const result = await rateLimit({
      identifier: "test-user",
      windowSeconds: 60,
      maxRequests: 10,
    });

    expect(result.success).toBe(false);
    expect(result.remaining).toBe(0);
  });
});
