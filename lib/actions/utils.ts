"use server";

import { rateLimit, getClientIp, type RateLimitConfig } from "@/lib/rate-limit";
import type { ZodSchema, ZodError } from "zod";

export type ActionState = { error: string | null };

/**
 * Apply rate limiting using the client IP and a given preset.
 * Returns an error message if the limit is exceeded, or null if allowed.
 */
export async function withRateLimit(
  prefix: string,
  config: Omit<RateLimitConfig, "identifier">
): Promise<string | null> {
  const ip = await getClientIp();
  const result = await rateLimit({
    identifier: `${prefix}:${ip}`,
    ...config,
  });

  if (!result.success) {
    return "Too many attempts. Please try again later.";
  }
  return null;
}

type ParseSuccess<T> = { success: true; data: T; error: null };
type ParseFailure = { success: false; data: null; error: string };

/**
 * Parse and validate form data against a Zod schema.
 * Returns the parsed data or an error message string.
 */
export function parseFormData<T>(
  schema: ZodSchema<T>,
  data: Record<string, unknown>
): ParseSuccess<T> | ParseFailure {
  const result = schema.safeParse(data);
  if (!result.success) {
    return {
      success: false,
      data: null,
      error: formatZodError(result.error),
    };
  }
  return { success: true, data: result.data, error: null };
}

/**
 * Extract the first human-readable error message from a ZodError.
 */
export function formatZodError(error: ZodError): string {
  return error.errors[0]?.message ?? "Invalid input";
}
