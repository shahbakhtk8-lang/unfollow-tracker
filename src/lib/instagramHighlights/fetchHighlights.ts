import { fetchHighlightsFromApify, type FetchHighlightsOptions } from "./apify";
import { parseInstagramUsername } from "./parseUsername";
import { HighlightsApiError, type HighlightsResult } from "./types";

export const HIGHLIGHTS_SAFETY_LIMITS = {
  successCacheMs: 6 * 60 * 60 * 1000,
  negativeCacheMs: 15 * 60 * 1000,
  perIpUncachedPerHour: 5,
  globalUncachedPerDay: 20,
  maxQueuedProviderRuns: 5,
  maxHighlightsPerUser: 20,
  maxDatasetItems: 200,
  maxTotalChargeUsd: 0.25,
  providerTimeoutSeconds: 60,
} as const;

type CacheEntry =
  | { expiresAt: number; data: HighlightsResult }
  | { expiresAt: number; error: HighlightsApiError };

const cache = new Map<string, CacheEntry>();
const inFlight = new Map<string, Promise<HighlightsResult>>();
const ipRequests = new Map<string, number[]>();
let globalDay = "";
let globalUncachedCount = 0;
let providerQueue: Promise<unknown> = Promise.resolve();
let queuedProviderRuns = 0;

export type GuardedFetchOptions = FetchHighlightsOptions & {
  clientIp?: string;
  now?: () => number;
  provider?: (username: string, token: string) => Promise<HighlightsResult>;
};

/**
 * Server-only Highlights lookup with fail-closed safeguards.
 * Cache, in-flight de-duplication, IP/global reservations and a single
 * provider queue prevent repeat/concurrent requests in an isolate from
 * starting extra paid runs. Reservations happen synchronously before awaits.
 */
export async function fetchInstagramHighlights(
  rawUsername: string,
  options: GuardedFetchOptions = {},
): Promise<HighlightsResult> {
  const username = parseInstagramUsername(rawUsername);
  if (!username) {
    throw new HighlightsApiError(
      "INVALID_USERNAME",
      "Enter a valid Instagram username or profile link.",
      400,
    );
  }

  const now = options.now?.() ?? Date.now();
  const cached = cache.get(username);
  if (cached && cached.expiresAt > now) {
    if ("data" in cached) return cached.data;
    throw cached.error;
  }
  if (cached) cache.delete(username);

  const existing = inFlight.get(username);
  if (existing) return existing;

  const token = options.apifyToken?.trim();
  if (!token) {
    throw new HighlightsApiError(
      "SERVICE_UNAVAILABLE",
      "Highlights are temporarily unavailable. Please try again later.",
      503,
    );
  }

  if (queuedProviderRuns >= HIGHLIGHTS_SAFETY_LIMITS.maxQueuedProviderRuns) {
    throw new HighlightsApiError(
      "RATE_LIMITED",
      "Too many Highlights requests right now. Please try again in a minute.",
      429,
    );
  }

  reserveUncachedRequest(options.clientIp?.trim() || "unknown", now);
  queuedProviderRuns += 1;
  const provider = options.provider ?? fetchHighlightsFromApify;
  const run = providerQueue.then(async () => {
    try {
      const data = await provider(username, token);
      cache.set(username, {
        data,
        expiresAt: (options.now?.() ?? Date.now()) + HIGHLIGHTS_SAFETY_LIMITS.successCacheMs,
      });
      return data;
    } catch (error) {
      if (
        error instanceof HighlightsApiError &&
        ["PRIVATE_ACCOUNT", "NOT_FOUND", "NO_HIGHLIGHTS"].includes(error.code)
      ) {
        cache.set(username, {
          error,
          expiresAt: (options.now?.() ?? Date.now()) + HIGHLIGHTS_SAFETY_LIMITS.negativeCacheMs,
        });
      }
      throw error;
    } finally {
      queuedProviderRuns -= 1;
      inFlight.delete(username);
    }
  });
  // Keep queue alive after failures while preserving each caller's result.
  providerQueue = run.catch(() => undefined);
  inFlight.set(username, run);
  return run;
}

function reserveUncachedRequest(clientIp: string, now: number): void {
  const hourAgo = now - 60 * 60 * 1000;
  const recent = (ipRequests.get(clientIp) ?? []).filter((time) => time > hourAgo);
  if (recent.length >= HIGHLIGHTS_SAFETY_LIMITS.perIpUncachedPerHour) {
    ipRequests.set(clientIp, recent);
    throw new HighlightsApiError(
      "RATE_LIMITED",
      "Too many Highlights requests. Please try again later.",
      429,
    );
  }

  const day = new Date(now).toISOString().slice(0, 10);
  if (day !== globalDay) {
    globalDay = day;
    globalUncachedCount = 0;
  }
  if (globalUncachedCount >= HIGHLIGHTS_SAFETY_LIMITS.globalUncachedPerDay) {
    throw new HighlightsApiError(
      "USAGE_LIMIT_REACHED",
      "Highlights lookup limit reached for today. Please try again tomorrow.",
      503,
    );
  }

  recent.push(now);
  ipRequests.set(clientIp, recent);
  globalUncachedCount += 1;
}

/** Test-only reset for module-level safeguards. */
export function resetHighlightsSafeguardsForTests(): void {
  cache.clear();
  inFlight.clear();
  ipRequests.clear();
  globalDay = "";
  globalUncachedCount = 0;
  providerQueue = Promise.resolve();
  queuedProviderRuns = 0;
}
