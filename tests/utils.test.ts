import { describe, it, expect, vi } from "vitest";
import { cn, formatDate, sleep } from "@/lib/utils";

describe("cn", () => {
  it("merges class names", () => {
    expect(cn("px-2", "py-1")).toBe("px-2 py-1");
  });

  it("handles conditional classes", () => {
    expect(cn("base", false && "hidden", "visible")).toBe("base visible");
  });

  it("deduplicates conflicting tailwind classes", () => {
    expect(cn("px-2", "px-4")).toBe("px-4");
  });

  it("handles undefined and null inputs", () => {
    expect(cn("base", undefined, null)).toBe("base");
  });

  it("handles empty call", () => {
    expect(cn()).toBe("");
  });

  it("merges array inputs", () => {
    expect(cn(["px-2", "py-1"])).toBe("px-2 py-1");
  });
});

describe("formatDate", () => {
  it("formats a Date object", () => {
    const date = new Date("2024-01-15T12:00:00Z");
    const result = formatDate(date);
    expect(result).toBe("January 15, 2024");
  });

  it("formats a date string", () => {
    const result = formatDate("2024-06-01T12:00:00Z");
    expect(result).toBe("June 1, 2024");
  });

  it("formats a different date", () => {
    const result = formatDate("2023-12-25T12:00:00Z");
    expect(result).toBe("December 25, 2023");
  });
});

describe("sleep", () => {
  it("resolves after the specified duration", async () => {
    vi.useFakeTimers();
    const promise = sleep(100);
    vi.advanceTimersByTime(100);
    await expect(promise).resolves.toBeUndefined();
    vi.useRealTimers();
  });

  it("returns a promise", () => {
    vi.useFakeTimers();
    const result = sleep(50);
    expect(result).toBeInstanceOf(Promise);
    vi.advanceTimersByTime(50);
    vi.useRealTimers();
  });
});
