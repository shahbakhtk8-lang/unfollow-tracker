import { describe, expect, it } from "vitest";
import {
  fetchInstagramHighlights,
  HighlightsApiError,
  mapApifyItemsToResult,
  parseInstagramUsername,
} from "../src/lib/instagramHighlights";
import { loadArticle, isDraftArticle, splitArticleFaq } from "../src/lib/content";
import { resetHighlightsSafeguardsForTests } from "../src/lib/instagramHighlights/fetchHighlights";
import { fetchHighlightsFromApify } from "../src/lib/instagramHighlights/apify";
import type {
  PersistentHighlightsCache,
  PersistentHighlightsCacheEntry,
} from "../src/lib/instagramHighlights/persistentCache";
import { beforeEach, vi } from "vitest";

describe("parseInstagramUsername", () => {
  it("parses bare, @, and profile URLs", () => {
    expect(parseInstagramUsername("DemoUser")).toBe("demouser");
    expect(parseInstagramUsername("@demo_user")).toBe("demo_user");
    expect(parseInstagramUsername("https://www.instagram.com/natgeo/")).toBe("natgeo");
    expect(parseInstagramUsername("instagram.com/natgeo")).toBe("natgeo");
  });

  it("rejects invalid input", () => {
    expect(parseInstagramUsername("")).toBeNull();
    expect(parseInstagramUsername("bad user")).toBeNull();
    expect(parseInstagramUsername("https://example.com/natgeo")).toBeNull();
  });
});

describe("fetchInstagramHighlights safeguards", () => {
  beforeEach(() => resetHighlightsSafeguardsForTests());

  it("fails closed without a token and never returns mock data", async () => {
    await expect(fetchInstagramHighlights("demo")).rejects.toMatchObject({
      code: "SERVICE_UNAVAILABLE",
      status: 503,
    });
  });

  it("caches repeats and de-duplicates concurrent requests", async () => {
    const provider = vi.fn(async (username: string) => ({
      username,
      highlights: [{ id: "1", title: "Travel", coverUrl: "https://example.com/c.jpg", stories: [] }],
    }));
    const options = { apifyToken: "test-token", clientIp: "1.2.3.4", provider };
    const [a, b] = await Promise.all([
      fetchInstagramHighlights("demo", options),
      fetchInstagramHighlights("@demo", options),
    ]);
    const c = await fetchInstagramHighlights("demo", options);
    expect(a).toEqual(b);
    expect(c).toEqual(a);
    expect(provider).toHaveBeenCalledTimes(1);
  });


  it("serves normalized repeats from persistent cache after local reset", async () => {
    const store = new Map<string, PersistentHighlightsCacheEntry>();
    const persistentCache: PersistentHighlightsCache = {
      async get(username) { return store.get(username) ?? null; },
      async put(username, entry) { store.set(username, entry); },
      async acquireLock() { return true; },
      async releaseLock() {},
    };
    const provider = vi.fn(async (username: string) => ({
      username,
      highlights: [{ id: "1", title: "Travel", coverUrl: "https://example.com/c.jpg", stories: [] }],
    }));
    const base = { apifyToken: "test-token", clientIp: "2.2.2.2", provider, persistentCache };
    const states: string[] = [];
    const options = { ...base, onCacheState: (state: "HIT" | "MISS") => states.push(state) };
    await fetchInstagramHighlights("NatGeo", options);
    // Simulate a different Cloudflare isolate/data center: local Map and
    // in-flight state are gone, only persistent storage remains.
    resetHighlightsSafeguardsForTests();
    const repeat = await fetchInstagramHighlights("https://www.instagram.com/@NATGEO/", options);
    expect(repeat.username).toBe("natgeo");
    expect(provider).toHaveBeenCalledTimes(1);
    expect(states).toEqual(["MISS", "HIT"]);
    expect([...store.keys()]).toEqual(["natgeo"]);
  });

  it("does not serve expired persistent entries", async () => {
    let now = 1_700_000_000_000;
    const store = new Map<string, PersistentHighlightsCacheEntry>([["demo", {
      expiresAt: now - 1,
      data: { username: "demo", highlights: [{ id: "old", title: "Old", coverUrl: "https://example.com/old.jpg", stories: [] }] },
    }]]);
    const persistentCache: PersistentHighlightsCache = {
      async get(username) { return store.get(username) ?? null; },
      async put(username, entry) { store.set(username, entry); },
      async acquireLock() { return true; },
      async releaseLock() {},
    };
    const provider = vi.fn(async (username: string) => ({
      username,
      highlights: [{ id: "new", title: "New", coverUrl: "https://example.com/new.jpg", stories: [] }],
    }));
    const result = await fetchInstagramHighlights("demo", {
      apifyToken: "test-token", clientIp: "3.3.3.3", provider, persistentCache, now: () => now,
    });
    expect(result.highlights[0]!.id).toBe("new");
    expect(provider).toHaveBeenCalledTimes(1);
    now += 1;
  });

  it("waits for a cross-isolate lock holder instead of duplicating the run", async () => {
    let now = 1_700_000_000_000;
    const store = new Map<string, PersistentHighlightsCacheEntry>();
    let lockAttempts = 0;
    const persistentCache: PersistentHighlightsCache = {
      async get(username) { return store.get(username) ?? null; },
      async put(username, entry) { store.set(username, entry); },
      async acquireLock() { lockAttempts += 1; return false; },
      async releaseLock() {},
    };
    const provider = vi.fn();
    const result = await fetchInstagramHighlights("demo", {
      apifyToken: "test-token",
      clientIp: "4.4.4.4",
      provider,
      persistentCache,
      now: () => now,
      sleep: async (ms) => {
        now += ms;
        // The other isolate finishes and writes the persistent cache.
        store.set("demo", {
          expiresAt: now + 60_000,
          data: { username: "demo", highlights: [{ id: "1", title: "Travel", coverUrl: "https://example.com/c.jpg", stories: [] }] },
        });
      },
    });
    expect(result.highlights).toHaveLength(1);
    expect(provider).not.toHaveBeenCalled();
    expect(lockAttempts).toBe(1);
  });

  it("persistent-caches private-account errors without repeat provider runs", async () => {
    const store = new Map<string, PersistentHighlightsCacheEntry>();
    const persistentCache: PersistentHighlightsCache = {
      async get(username) { return store.get(username) ?? null; },
      async put(username, entry) { store.set(username, entry); },
      async acquireLock() { return true; },
      async releaseLock() {},
    };
    const provider = vi.fn(async () => {
      throw new HighlightsApiError(
        "PRIVATE_ACCOUNT",
        "This account is private. Highlights are only available for public profiles.",
        403,
      );
    });
    const options = { apifyToken: "test-token", clientIp: "6.6.6.6", provider, persistentCache };
    await expect(fetchInstagramHighlights("private_user", options)).rejects.toMatchObject({ code: "PRIVATE_ACCOUNT", status: 403 });
    resetHighlightsSafeguardsForTests();
    await expect(fetchInstagramHighlights("@PRIVATE_USER", options)).rejects.toMatchObject({ code: "PRIVATE_ACCOUNT", status: 403 });
    expect(provider).toHaveBeenCalledTimes(1);
  });

  it("serializes different provider runs and enforces per-IP uncached limit", async () => {
    let active = 0;
    let maxActive = 0;
    const provider = vi.fn(async (username: string) => {
      active += 1;
      maxActive = Math.max(maxActive, active);
      await new Promise((resolve) => setTimeout(resolve, 5));
      active -= 1;
      return { username, highlights: [{ id: username, title: username, coverUrl: "https://example.com/c.jpg", stories: [] }] };
    });
    const options = { apifyToken: "test-token", clientIp: "5.6.7.8", provider };
    await Promise.all(["a", "b", "c", "d", "e"].map((name) => fetchInstagramHighlights(name, options)));
    expect(maxActive).toBe(1);
    await expect(fetchInstagramHighlights("f", options)).rejects.toMatchObject({ code: "RATE_LIMITED" });
    expect(provider).toHaveBeenCalledTimes(5);
  });

  it("does not negative-cache NO_HIGHLIGHTS", async () => {
    const provider = vi.fn(async () => {
      throw new HighlightsApiError("NO_HIGHLIGHTS", "No Highlights were returned for this account.", 404);
    });
    const options = { apifyToken: "test-token", clientIp: "9.9.9.9", provider };
    await expect(fetchInstagramHighlights("demo", options)).rejects.toMatchObject({ code: "NO_HIGHLIGHTS" });
    await expect(fetchInstagramHighlights("demo", options)).rejects.toMatchObject({ code: "NO_HIGHLIGHTS" });
    expect(provider).toHaveBeenCalledTimes(2);
  });

  it("rejects invalid usernames before provider use", async () => {
    const provider = vi.fn();
    await expect(fetchInstagramHighlights("!!!", { apifyToken: "x", provider })).rejects.toMatchObject({ code: "INVALID_USERNAME" });
    expect(provider).not.toHaveBeenCalled();
  });
});

describe("Apify request safeguards", () => {
  it("uses Bearer auth and supported cost/result caps", async () => {
    const fetchMock = vi.fn(async () => new Response(JSON.stringify([{
      highlightId: "1", title: "Travel", coverUrl: "https://example.com/c.jpg", stories: [],
    }]), { status: 200, headers: { "Content-Type": "application/json" } }));
    vi.stubGlobal("fetch", fetchMock);
    await fetchHighlightsFromApify("demo", "secret-test-token");
    const [url, init] = fetchMock.mock.calls[0] as unknown as [URL, RequestInit];
    expect(url.toString()).not.toContain("secret-test-token");
    expect(url.searchParams.get("maxTotalChargeUsd")).toBe("0.25");
    expect(url.searchParams.get("maxItems")).toBe("200");
    expect(url.pathname).toContain("benthepythondev~instagram-highlights-scraper");
    expect(url.searchParams.get("timeout")).toBe("60");
    expect(init.headers).toMatchObject({ Authorization: "Bearer secret-test-token" });
    expect(JSON.parse(String(init.body))).toEqual({ usernames: ["demo"], maxHighlightsPerUser: 10 });
    vi.unstubAllGlobals();
  });
});

describe("Apify dataset handling", () => {
  it("does not duplicate a run for metadata-only rows without stories or covers", async () => {
    const metadataOnly = Array.from({ length: 7 }, (_, index) => ({
      id: String(index + 1),
      title: `Highlight ${index + 1}`,
      media_count: 10,
      created_at: 1_700_000_000,
      is_pinned_highlight: false,
      latest_reel_media: 1_700_000_100,
      reel_type: "highlight_reel",
      is_archived: false,
    }));
    const fetchMock = vi.fn(async () => new Response(JSON.stringify(metadataOnly), { status: 200 }));
    vi.stubGlobal("fetch", fetchMock);
    await expect(fetchHighlightsFromApify("nasa", "secret-test-token")).rejects.toMatchObject({
      code: "SERVICE_UNAVAILABLE",
      status: 503,
    });
    expect(fetchMock).toHaveBeenCalledTimes(1);
    vi.unstubAllGlobals();
  });

  it("maps nested stories from the stories-returning Actor in one run", async () => {
    const fetchMock = vi.fn(async () => new Response(JSON.stringify([{
      username: "nasa",
      highlightId: "album-1",
      title: "Travel",
      coverUrl: "https://example.com/c.jpg",
      mediaCount: 1,
      stories: [{ id: "s1", mediaType: "image", imageUrl: "https://example.com/a.jpg", timestamp: 1_700_000_000 }],
    }]), { status: 200 }));
    vi.stubGlobal("fetch", fetchMock);
    const result = await fetchHighlightsFromApify("nasa", "secret-test-token");
    expect(result.highlights).toHaveLength(1);
    expect(result.highlights[0]!.stories).toHaveLength(1);
    expect(fetchMock).toHaveBeenCalledTimes(1);
    vi.unstubAllGlobals();
  });
});


  it("maps private-account dataset and HTTP errors honestly", async () => {
    const datasetFetch = vi.fn(async () => new Response(JSON.stringify([
      { error: "This account is private" },
    ]), { status: 200 }));
    vi.stubGlobal("fetch", datasetFetch);
    await expect(fetchHighlightsFromApify("private_user", "secret-test-token")).rejects.toMatchObject({
      code: "PRIVATE_ACCOUNT",
      status: 403,
    });
    const httpFetch = vi.fn(async () => new Response(JSON.stringify({
      error: { message: "Forbidden: private account" },
    }), { status: 403 }));
    vi.stubGlobal("fetch", httpFetch);
    await expect(fetchHighlightsFromApify("private_user", "secret-test-token")).rejects.toMatchObject({
      code: "PRIVATE_ACCOUNT",
      status: 403,
    });
    vi.unstubAllGlobals();
  });

describe("mapApifyItemsToResult", () => {
  it("maps Apify highlight records into trays and stories", () => {
    const result = mapApifyItemsToResult("natgeo", [
      {
        username: "natgeo",
        highlightId: "178",
        title: "Expeditions",
        coverUrl: "https://example.com/cover.jpg",
        stories: [
          {
            id: "1",
            mediaType: "image",
            imageUrl: "https://example.com/a.jpg",
            timestamp: 1_700_000_000,
          },
          {
            id: "2",
            mediaType: "video",
            imageUrl: "https://example.com/thumb.jpg",
            videoUrl: "https://example.com/b.mp4",
            timestamp: 1_700_000_100,
          },
        ],
      },
    ]);
    expect(result.username).toBe("natgeo");
    expect(result.highlights).toHaveLength(1);
    expect(result.highlights[0]!.title).toBe("Expeditions");
    expect(result.highlights[0]!.stories).toHaveLength(2);
    expect(result.highlights[0]!.stories[1]!.type).toBe("video");
    expect(result.highlights[0]!.stories[1]!.mediaUrl).toContain("b.mp4");
  });

  it("groups one-row-per-story records into trays", () => {
    const result = mapApifyItemsToResult("mr_nehrosh", [
      { highlightId: "h1", highlightTitle: "Travel", highlightCoverUrl: "https://example.com/cover.jpg" },
      { id: "s1", highlightId: "h1", highlightTitle: "Travel", mediaType: "image", imageUrl: "https://example.com/a.jpg", takenAt: "2026-12-01T00:00:00.000Z" },
      { id: "s2", highlightId: "h1", highlightTitle: "Travel", mediaType: "video", imageUrl: "https://example.com/thumb.jpg", videoUrl: "https://example.com/b.mp4" },
      { id: "s3", highlightId: "h2", highlightTitle: "Food", mediaUrl: "https://example.com/c.jpg" },
    ]);
    expect(result.highlights).toHaveLength(2);
    expect(result.highlights[0]).toMatchObject({ id: "h1", title: "Travel", coverUrl: "https://example.com/cover.jpg" });
    expect(result.highlights[0]!.stories.map((story) => story.type)).toEqual(["image", "video"]);
    expect(result.highlights[1]!.coverUrl).toBe("https://example.com/c.jpg");
  });

  it("treats an empty Actor dataset as transient, not proof of no Highlights", () => {
    expect(() => mapApifyItemsToResult("x", [])).toThrowError(HighlightsApiError);
    try {
      mapApifyItemsToResult("x", []);
    } catch (error) {
      expect(error).toMatchObject({ code: "SERVICE_UNAVAILABLE", status: 503 });
    }
  });

  it("maps documented album ids and Instagram-style nested media fields", () => {
    const result = mapApifyItemsToResult("mr_nehrosh", [{
      id: "album-1",
      title: "Travel",
      media_count: 2,
      cover_media_cropped_thumbnail: { url: "https://example.com/cover.jpg" },
      items: [
        { pk: "s1", media_type: 1, taken_at: 1_700_000_000, image_versions2: { candidates: [{ url: "https://example.com/a.jpg" }] } },
        { pk: "s2", media_type: 2, taken_at: 1_700_000_100, image_versions2: { candidates: [{ url: "https://example.com/thumb.jpg" }] }, video_versions: [{ url: "https://example.com/b.mp4" }] },
      ],
    }]);
    expect(result.highlights[0]).toMatchObject({ id: "album-1", title: "Travel", coverUrl: "https://example.com/cover.jpg" });
    expect(result.highlights[0]!.stories.map((story) => story.type)).toEqual(["image", "video"]);
  });
});

describe("instagram-highlights-viewer article", () => {
  it("is published (not a draft) with FAQ content and how-to steps", () => {
    const source = loadArticle("instagram-highlights-viewer");
    expect(source).toBeTruthy();
    expect(isDraftArticle(source!)).toBe(false);
    expect(source).toContain("# How to View and Download Instagram Highlights");
    expect(source).toContain("## Enter the Username or Profile Link");
    expect(source).toContain("| Instagram App | igunfollowed |");
    expect(source).toContain("](/)");
    expect(source).toContain("](/pending-requests)");
    expect(source).toContain("](/instagram-font-generator)");
    expect(source).toContain("](/instagram-grid-maker)");
    expect(source).toContain("](/blog/recent-followers)");
    const { faqItems } = splitArticleFaq(source!);
    expect(faqItems.length).toBeGreaterThanOrEqual(5);
  });
});
