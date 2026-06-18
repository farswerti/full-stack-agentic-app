import { describe, it, expect, vi, beforeEach } from "vitest";

// Mock redis before importing rate-limit
vi.mock("@/lib/redis", () => ({
  redis: {
    pipeline: vi.fn(() => ({
      zremrangebyscore: vi.fn().mockReturnThis(),
      zcard: vi.fn().mockReturnThis(),
      zadd: vi.fn().mockReturnThis(),
      expire: vi.fn().mockReturnThis(),
      exec: vi.fn().mockResolvedValue([
        [null, 0], // zremrangebyscore
        [null, 3], // zcard - 3 existing requests
        [null, 1], // zadd
        [null, 1], // expire
      ]),
    })),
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
    (redis.pipeline as ReturnType<typeof vi.fn>).mockReturnValue({
      zremrangebyscore: vi.fn().mockReturnThis(),
      zcard: vi.fn().mockReturnThis(),
      zadd: vi.fn().mockReturnThis(),
      expire: vi.fn().mockReturnThis(),
      exec: vi.fn().mockResolvedValue([
        [null, 0],
        [null, 10], // At limit
        [null, 1],
        [null, 1],
      ]),
    });

    const result = await rateLimit({
      identifier: "test-user",
      windowSeconds: 60,
      maxRequests: 10,
    });

    expect(result.success).toBe(false);
    expect(result.remaining).toBe(0);
  });
});
