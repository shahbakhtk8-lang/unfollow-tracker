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
    expect(url.pathname).toContain("khadinakbar~instagram-highlights-scraper");
    expect(url.searchParams.get("timeout")).toBe("60");
    expect(init.headers).toMatchObject({ Authorization: "Bearer secret-test-token" });
    expect(JSON.parse(String(init.body))).toMatchObject({ usernames: ["demo"], includeStories: true, includeActiveStories: false, maxHighlightsPerUser: 20, maxItems: 200 });
    vi.unstubAllGlobals();
  });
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

  it("groups khadinakbar one-row-per-story records into trays", () => {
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

  it("throws NO_HIGHLIGHTS when Apify returns nothing usable", () => {
    expect(() => mapApifyItemsToResult("x", [])).toThrowError(HighlightsApiError);
    try {
      mapApifyItemsToResult("x", []);
    } catch (error) {
      expect(error).toMatchObject({ code: "NO_HIGHLIGHTS" });
    }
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
