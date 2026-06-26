import { describe, it, expect, vi, beforeEach } from "vitest";

const mockSet = vi.fn();
const mockGet = vi.fn();

vi.mock("next/headers", () => ({
  cookies: vi.fn().mockResolvedValue({
    set: (...args: unknown[]) => mockSet(...args),
    get: (...args: unknown[]) => mockGet(...args),
  }),
}));

vi.mock("nanoid", () => ({
  nanoid: vi.fn(() => "a".repeat(32)),
}));

import { generateCsrfToken, validateCsrfToken, CSRF_HEADER_NAME } from "@/lib/csrf";

describe("generateCsrfToken", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("returns a token string", async () => {
    const token = await generateCsrfToken();
    expect(typeof token).toBe("string");
    expect(token.length).toBe(32);
  });

  it("sets the csrf cookie with correct options", async () => {
    await generateCsrfToken();

    expect(mockSet).toHaveBeenCalledWith(
      "__csrf_token",
      "a".repeat(32),
      {
        httpOnly: true,
        secure: false,
        sameSite: "strict",
        path: "/",
        maxAge: 3600,
      }
    );
  });

  it("sets secure flag in production", async () => {
    const origEnv = process.env.NODE_ENV;
    vi.stubEnv("NODE_ENV", "production");

    await generateCsrfToken();

    expect(mockSet).toHaveBeenCalledWith(
      "__csrf_token",
      expect.any(String),
      expect.objectContaining({ secure: true })
    );

    vi.unstubAllEnvs();
  });
});

describe("validateCsrfToken", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("returns true when tokens match", async () => {
    const token = "valid-token-12345678901234567890";
    mockGet.mockReturnValue({ value: token });

    const result = await validateCsrfToken(token);
    expect(result).toBe(true);
  });

  it("returns false when tokens differ", async () => {
    mockGet.mockReturnValue({ value: "stored-token-1234567890123456" });

    const result = await validateCsrfToken("wrong-token-12345678901234567");
    expect(result).toBe(false);
  });

  it("returns false when no stored cookie exists", async () => {
    mockGet.mockReturnValue(undefined);

    const result = await validateCsrfToken("some-token");
    expect(result).toBe(false);
  });

  it("returns false when provided token is empty", async () => {
    mockGet.mockReturnValue({ value: "stored-token" });

    const result = await validateCsrfToken("");
    expect(result).toBe(false);
  });

  it("returns false when tokens have different lengths", async () => {
    mockGet.mockReturnValue({ value: "short" });

    const result = await validateCsrfToken("longer-token");
    expect(result).toBe(false);
  });
});

describe("CSRF_HEADER_NAME", () => {
  it("exports the correct header name", () => {
    expect(CSRF_HEADER_NAME).toBe("x-csrf-token");
  });
});
