import {
  HighlightsApiError,
  type HighlightsErrorCode,
  type HighlightsResult,
} from "./types";

export type PersistentHighlightsCacheEntry =
  | { expiresAt: number; data: HighlightsResult }
  | {
      expiresAt: number;
      error: { code: HighlightsErrorCode; message: string; status: number };
    };

export interface PersistentHighlightsCache {
  get(username: string): Promise<PersistentHighlightsCacheEntry | null>;
  put(username: string, entry: PersistentHighlightsCacheEntry): Promise<void>;
  /** Best-effort cross-isolate lock. Returns true when this caller owns it. */
  acquireLock(username: string, owner: string, expiresAt: number): Promise<boolean>;
  releaseLock(username: string, owner: string): Promise<void>;
}

const STORE_NAME = "igunfollowed-highlights-cache-v1";
const API_BASE = "https://api.apify.com/v2";
const storeIdByToken = new Map<string, Promise<string>>();

function cacheKey(username: string): string {
  return `highlights-v1-${username}`;
}

function lockKey(username: string): string {
  return `lock-v1-${username}`;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isHttpsUrl(value: unknown): value is string {
  return typeof value === "string" && value.startsWith("https://");
}

function validResult(username: string, value: unknown): value is HighlightsResult {
  if (!isRecord(value) || value.username !== username || !Array.isArray(value.highlights)) {
    return false;
  }
  if (value.highlights.length === 0 || value.highlights.length > 20) return false;
  return value.highlights.every((tray) => {
    if (!isRecord(tray) || typeof tray.id !== "string" || typeof tray.title !== "string") {
      return false;
    }
    if (!(tray.coverUrl === "" || isHttpsUrl(tray.coverUrl)) || !Array.isArray(tray.stories)) {
      return false;
    }
    if (tray.stories.length > 100) return false;
    return tray.stories.every(
      (story) =>
        isRecord(story) &&
        typeof story.id === "string" &&
        (story.type === "image" || story.type === "video") &&
        isHttpsUrl(story.mediaUrl) &&
        (story.thumbnailUrl === undefined || isHttpsUrl(story.thumbnailUrl)),
    );
  });
}

function parseEntry(username: string, value: unknown): PersistentHighlightsCacheEntry | null {
  if (!isRecord(value) || typeof value.expiresAt !== "number") return null;
  if (validResult(username, value.data)) {
    return { expiresAt: value.expiresAt, data: value.data };
  }
  if (
    isRecord(value.error) &&
    (value.error.code === "PRIVATE_ACCOUNT" || value.error.code === "NOT_FOUND") &&
    typeof value.error.message === "string" &&
    typeof value.error.status === "number"
  ) {
    return {
      expiresAt: value.expiresAt,
      error: {
        code: value.error.code,
        message: value.error.message,
        status: value.error.status,
      },
    };
  }
  return null;
}

async function apifyRequest(
  token: string,
  path: string,
  init: RequestInit = {},
): Promise<Response> {
  return fetch(`${API_BASE}${path}`, {
    ...init,
    headers: {
      Accept: "application/json",
      Authorization: `Bearer ${token}`,
      ...(init.headers ?? {}),
    },
    signal: AbortSignal.timeout(5_000),
  });
}

async function getOrCreateStoreId(token: string): Promise<string> {
  let pending = storeIdByToken.get(token);
  if (!pending) {
    pending = (async () => {
      const response = await apifyRequest(
        token,
        `/key-value-stores?name=${encodeURIComponent(STORE_NAME)}`,
        { method: "POST" },
      );
      if (!response.ok) throw new Error("Persistent Highlights cache unavailable");
      const payload = (await response.json()) as { data?: { id?: unknown } };
      if (typeof payload.data?.id !== "string" || !payload.data.id) {
        throw new Error("Persistent Highlights cache unavailable");
      }
      return payload.data.id;
    })();
    storeIdByToken.set(token, pending);
    pending.catch(() => storeIdByToken.delete(token));
  }
  return pending;
}

async function getRecord(token: string, key: string): Promise<unknown | null> {
  const storeId = await getOrCreateStoreId(token);
  const response = await apifyRequest(
    token,
    `/key-value-stores/${encodeURIComponent(storeId)}/records/${encodeURIComponent(key)}`,
  );
  if (response.status === 404) return null;
  if (!response.ok) throw new Error("Persistent Highlights cache unavailable");
  return response.json();
}

async function putRecord(token: string, key: string, value: unknown): Promise<void> {
  const storeId = await getOrCreateStoreId(token);
  const response = await apifyRequest(
    token,
    `/key-value-stores/${encodeURIComponent(storeId)}/records/${encodeURIComponent(key)}`,
    {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(value),
    },
  );
  if (!response.ok) throw new Error("Persistent Highlights cache unavailable");
}

async function deleteRecord(token: string, key: string): Promise<void> {
  const storeId = await getOrCreateStoreId(token);
  const response = await apifyRequest(
    token,
    `/key-value-stores/${encodeURIComponent(storeId)}/records/${encodeURIComponent(key)}`,
    { method: "DELETE" },
  );
  if (!response.ok && response.status !== 404) {
    throw new Error("Persistent Highlights cache unavailable");
  }
}

/**
 * Global persistent cache backed by a named Apify key-value store in the
 * same account as the server-side token. This survives Cloudflare isolate
 * and data-center changes, unlike the in-isolate Map and Cache API.
 * Records carry their own expiry; expired records are deleted on read.
 */
export function createApifyPersistentHighlightsCache(
  token: string,
): PersistentHighlightsCache {
  return {
    async get(username) {
      const value = await getRecord(token, cacheKey(username));
      if (value === null) return null;
      const entry = parseEntry(username, value);
      if (!entry || entry.expiresAt <= Date.now()) {
        await deleteRecord(token, cacheKey(username)).catch(() => undefined);
        return null;
      }
      return entry;
    },
    async put(username, entry) {
      await putRecord(token, cacheKey(username), entry);
    },
    async acquireLock(username, owner, expiresAt) {
      const existing = await getRecord(token, lockKey(username));
      if (
        isRecord(existing) &&
        typeof existing.owner === "string" &&
        existing.owner !== owner &&
        typeof existing.expiresAt === "number" &&
        existing.expiresAt > Date.now()
      ) {
        return false;
      }
      await putRecord(token, lockKey(username), { owner, expiresAt });
      // Apify KVS has no compare-and-swap. A short confirmation delay makes
      // simultaneous cross-isolate writers converge on the last visible owner
      // in the common case; same-isolate requests are already de-duplicated.
      await new Promise((resolve) => setTimeout(resolve, 250));
      const confirmed = await getRecord(token, lockKey(username));
      return isRecord(confirmed) && confirmed.owner === owner;
    },
    async releaseLock(username, owner) {
      const existing = await getRecord(token, lockKey(username));
      if (isRecord(existing) && existing.owner === owner) {
        await deleteRecord(token, lockKey(username));
      }
    },
  };
}

export function entryToError(entry: PersistentHighlightsCacheEntry): HighlightsApiError | null {
  if (!("error" in entry)) return null;
  return new HighlightsApiError(entry.error.code, entry.error.message, entry.error.status);
}

/** Test-only reset for the isolate-level store-id memo. */
export function resetPersistentCacheStoreIdsForTests(): void {
  storeIdByToken.clear();
}
