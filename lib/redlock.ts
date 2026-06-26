import "server-only";
import Redlock from "redlock";
import { redis } from "./redis";

export const redlock = new Redlock([redis], {
  driftFactor: 0.01,
  retryCount: 10,
  retryDelay: 200,
  retryJitter: 200,
  automaticExtensionThreshold: 500,
});

redlock.on("error", (error: Error) => {
  if (
    error.message === "The operation was unable to achieve a quorum during its retry window."
  ) {
    console.warn("[Redlock] Failed to achieve quorum — lock contention or Redis unavailability");
    return;
  }
  console.error("[Redlock] Error:", error);
});

/**
 * Acquire a distributed lock and execute the callback.
 * Automatically releases the lock when done.
 */
export async function withLock<T>(
  resource: string,
  ttlMs: number,
  callback: () => Promise<T>
): Promise<T> {
  const lock = await redlock.acquire([`lock:${resource}`], ttlMs);
  let callbackError: unknown;
  try {
    return await callback();
  } catch (err) {
    callbackError = err;
    throw err;
  } finally {
    try {
      await lock.release();
    } catch (releaseError) {
      if (callbackError === undefined) {
        throw releaseError;
      }
      // Log release failure but preserve the original callback error
      console.error("[Redlock] Failed to release lock for", resource, releaseError);
    }
  }
}
