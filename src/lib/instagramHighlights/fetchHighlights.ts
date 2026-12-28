import { fetchHighlightsFromApify, type FetchHighlightsOptions } from "./apify";
import { parseInstagramUsername } from "./parseUsername";
import {
  createApifyPersistentHighlightsCache,
  entryToError,
  type PersistentHighlightsCache,
  type PersistentHighlightsCacheEntry,
} from "./persistentCache";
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
  /** Injectable for tests. Defaults to the Apify named-store cache. */
  persistentCache?: PersistentHighlightsCache | null;
  sleep?: (ms: number) => Promise<void>;
  onCacheState?: (state: "HIT" | "MISS") => void;
  onPersistentState?: (state: "HIT" | "MISS" | "ERROR" | "WRITE_ERROR") => void;
};

const LOCK_TTL_MS = 75_000;
const LOCK_WAIT_MS = 80_000;
const LOCK_POLL_MS = 2_000;

function nowOf(options: GuardedFetchOptions): number {
  return options.now?.() ?? Date.now();
}

function sleepOf(options: GuardedFetchOptions, ms: number): Promise<void> {
  return options.sleep ? options.sleep(ms) : new Promise((resolve) => setTimeout(resolve, ms));
}

function localCacheLookup(username: string, now: number): CacheEntry | null {
  const cached = cache.get(username);
  if (cached && cached.expiresAt > now) return cached;
  if (cached) cache.delete(username);
  return null;
}

function remember(username: string, entry: CacheEntry): void {
  cache.set(username, entry);
}

function entryResult(
  username: string,
  entry: PersistentHighlightsCacheEntry,
  options: GuardedFetchOptions,
): HighlightsResult {
  if ("data" in entry) {
    remember(username, { data: entry.data, expiresAt: entry.expiresAt });
    options.onCacheState?.("HIT");
    return entry.data;
  }
  const error = entryToError(entry)!;
  remember(username, { error, expiresAt: entry.expiresAt });
  options.onCacheState?.("HIT");
  throw error;
}

async function persistentLookup(
  username: string,
  persistent: PersistentHighlightsCache | null,
  options: GuardedFetchOptions,
): Promise<HighlightsResult | null> {
  if (!persistent) return null;
  let entry: PersistentHighlightsCacheEntry | null;
  try {
    entry = await persistent.get(username);
  } catch {
    options.onPersistentState?.("ERROR");
    return null;
  }
  if (!entry || entry.expiresAt <= nowOf(options)) {
    options.onPersistentState?.("MISS");
    return null;
  }
  options.onPersistentState?.("HIT");
  return entryResult(username, entry, options);
}

/**
 * Server-only Highlights lookup with fail-closed safeguards.
 *
 * Cache layers, in order: in-isolate Map, persistent Apify named
 * key-value store (global, survives isolate/data-center changes), then a
 * single serialized provider run. Same-username concurrent requests in an
 * isolate share one in-flight promise; across isolates a best-effort
 * persistent lock makes waiters poll the persistent cache instead of
 * starting a duplicate Actor run. Reservations for rate limits happen
 * synchronously before the provider run starts.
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

  const local = localCacheLookup(username, nowOf(options));
  if (local) {
    options.onCacheState?.("HIT");
    if ("data" in local) return local.data;
    throw local.error;
  }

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

  const persistent =
    options.persistentCache !== undefined
      ? options.persistentCache
      : options.provider
        ? null
        : createApifyPersistentHighlightsCache(token);

  const run = (async (): Promise<HighlightsResult> => {
    try {
      const persisted = await persistentLookup(username, persistent, options);
      if (persisted) return persisted;

      // Cross-isolate duplicate protection: if another isolate holds the
      // lock, wait for its persistent-cache write instead of running the
      // Actor again. If the lock expires without a cache entry, take over.
      let lockOwner: string | null = null;
      if (persistent) {
        const owner =
          typeof crypto !== "undefined" && "randomUUID" in crypto
            ? crypto.randomUUID()
            : `${Date.now()}-${Math.random()}`;
        const deadline = nowOf(options) + LOCK_WAIT_MS;
        for (;;) {
          let acquired = false;
          try {
            acquired = await persistent.acquireLock(
              username,
              owner,
              nowOf(options) + LOCK_TTL_MS,
            );
          } catch {
            options.onPersistentState?.("ERROR");
            acquired = true; // Cache layer unavailable: fall back to local safeguards.
            lockOwner = null;
            break;
          }
          if (acquired) {
            lockOwner = owner;
            break;
          }
          if (nowOf(options) >= deadline) break;
          await sleepOf(options, LOCK_POLL_MS);
          const waited = await persistentLookup(username, persistent, options);
          if (waited) return waited;
          const localWaited = localCacheLookup(username, nowOf(options));
          if (localWaited) {
            options.onCacheState?.("HIT");
            if ("data" in localWaited) return localWaited.data;
            throw localWaited.error;
          }
        }
        // Another isolate may have finished between our first lookup and
        // acquiring the lock.
        if (lockOwner) {
          const persistedAfterLock = await persistentLookup(username, persistent, options);
          if (persistedAfterLock) {
            await persistent.releaseLock(username, lockOwner).catch(() => undefined);
            return persistedAfterLock;
          }
        }
      }

      try {
        return await runProvider(username, token, persistent, options);
      } finally {
        if (persistent && lockOwner) {
          await persistent.releaseLock(username, lockOwner).catch(() => undefined);
        }
      }
    } finally {
      inFlight.delete(username);
    }
  })();
  inFlight.set(username, run);
  return run;
}

async function runProvider(
  username: string,
  token: string,
  persistent: PersistentHighlightsCache | null,
  options: GuardedFetchOptions,
): Promise<HighlightsResult> {
  if (queuedProviderRuns >= HIGHLIGHTS_SAFETY_LIMITS.maxQueuedProviderRuns) {
    throw new HighlightsApiError(
      "RATE_LIMITED",
      "Too many Highlights requests right now. Please try again in a minute.",
      429,
    );
  }

  reserveUncachedRequest(options.clientIp?.trim() || "unknown", nowOf(options));
  queuedProviderRuns += 1;
  const provider = options.provider ?? fetchHighlightsFromApify;
  const run = providerQueue.then(async () => {
    try {
      const data = await provider(username, token);
      const expiresAt = nowOf(options) + HIGHLIGHTS_SAFETY_LIMITS.successCacheMs;
      remember(username, { data, expiresAt });
      options.onCacheState?.("MISS");
      if (persistent) {
        // Await the persistent write so an immediate repeat in any
        // isolate/data center is served from cache, not a new Actor run.
        await persistent.put(username, { data, expiresAt }).catch(() =>
          options.onPersistentState?.("WRITE_ERROR"),
        );
      }
      return data;
    } catch (error) {
      if (
        error instanceof HighlightsApiError &&
        ["PRIVATE_ACCOUNT", "NOT_FOUND"].includes(error.code)
      ) {
        const expiresAt = nowOf(options) + HIGHLIGHTS_SAFETY_LIMITS.negativeCacheMs;
        remember(username, { error, expiresAt });
        if (persistent) {
          await persistent
            .put(username, {
              expiresAt,
              error: { code: error.code, message: error.message, status: error.status },
            })
            .catch(() => options.onPersistentState?.("WRITE_ERROR"));
        }
      }
      options.onCacheState?.("MISS");
      throw error;
    } finally {
      queuedProviderRuns -= 1;
    }
  });
  // Keep queue alive after failures while preserving each caller's result.
  providerQueue = run.catch(() => undefined);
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
