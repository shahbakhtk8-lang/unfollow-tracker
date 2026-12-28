import {
  fetchInstagramHighlights,
  HighlightsApiError,
  parseInstagramUsername,
  type HighlightsApiErrorBody,
  type HighlightsApiSuccessBody,
} from "../../src/lib/instagramHighlights/index";

type PagesEnv = {
  APIFY_TOKEN?: string;
};

type PagesContext = {
  request: Request;
  env: PagesEnv;
  waitUntil?: (promise: Promise<unknown>) => void;
};

type EdgeCache = {
  match: (request: Request) => Promise<Response | undefined>;
  put: (request: Request, response: Response) => Promise<void>;
};

/** Cloudflare Pages Function — GET /api/highlights?username=... */
export async function onRequestGet(context: PagesContext): Promise<Response> {
  const username = new URL(context.request.url).searchParams.get("username") ?? "";
  // Server-only secret from Cloudflare Pages → Settings → Environment variables
  const apifyToken = context.env.APIFY_TOKEN;
  const normalized = parseInstagramUsername(username);
  const edgeCache = (globalThis as { caches?: { default?: EdgeCache } }).caches?.default;
  const cacheKey = normalized
    ? new Request(`${new URL(context.request.url).origin}/api/highlights-cache-v8/${encodeURIComponent(normalized)}`)
    : null;
  if (edgeCache && cacheKey) {
    const cached = await edgeCache.match(cacheKey).catch(() => undefined);
    if (cached) {
      const hit = new Response(cached.body, cached);
      hit.headers.set("X-Highlights-Cache", "HIT");
      return hit;
    }
  }

  let cacheState: "HIT" | "MISS" = "MISS";
  let persistentState: "HIT" | "MISS" | "ERROR" | "WRITE_ERROR" | undefined;
  try {
    const clientIp =
      context.request.headers.get("cf-connecting-ip") ??
      context.request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
      "unknown";
    const data = await fetchInstagramHighlights(username, {
      apifyToken,
      clientIp,
      onCacheState: (state) => {
        cacheState = state;
      },
      onPersistentState: (state) => {
        persistentState = state;
      },
    });
    const response = json(200, { ok: true, data } satisfies HighlightsApiSuccessBody, cacheState);
    if (persistentState) response.headers.set("X-Highlights-Persistent", persistentState);
    if (edgeCache && cacheKey) {
      const cacheResponse = new Response(response.clone().body, {
        status: 200,
        headers: {
          "Content-Type": "application/json; charset=utf-8",
          "Cache-Control": "public, max-age=21600",
        },
      });
      // Await the edge write so an immediate repeat in this data center
      // cannot race ahead of the cache. The persistent Apify named-store
      // cache in fetchInstagramHighlights covers other data centers.
      await edgeCache.put(cacheKey, cacheResponse).catch(() => undefined);
    }
    return response;
  } catch (error) {
    if (error instanceof HighlightsApiError) {
      const response = json(error.status, {
        ok: false,
        code: error.code,
        message: error.message,
      } satisfies HighlightsApiErrorBody, cacheState);
      if (persistentState) response.headers.set("X-Highlights-Persistent", persistentState);
      if (
        edgeCache &&
        cacheKey &&
        ["PRIVATE_ACCOUNT", "NOT_FOUND"].includes(error.code)
      ) {
        const cacheResponse = new Response(response.clone().body, {
          status: error.status,
          headers: {
            "Content-Type": "application/json; charset=utf-8",
            "Cache-Control": "public, max-age=900",
          },
        });
        await edgeCache.put(cacheKey, cacheResponse).catch(() => undefined);
      }
      return response;
    }
    return json(500, {
      ok: false,
      code: "UNKNOWN",
      message: "Something went wrong loading Highlights.",
    } satisfies HighlightsApiErrorBody);
  }
}

export async function onRequest(context: PagesContext): Promise<Response> {
  if (context.request.method !== "GET") {
    return json(405, {
      ok: false,
      code: "UNKNOWN",
      message: "Method not allowed.",
    } satisfies HighlightsApiErrorBody);
  }
  return onRequestGet(context);
}

function json(status: number, body: unknown, cacheState?: "HIT" | "MISS"): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
      ...(cacheState ? { "X-Highlights-Cache": cacheState } : {}),
    },
  });
}
