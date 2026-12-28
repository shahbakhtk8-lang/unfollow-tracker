import { HighlightsApiError, type HighlightStory, type HighlightTray, type HighlightsResult } from "./types";

const APIFY_ACTOR_PATH = "data-slayer~instagram-highlights-scraper";

type ApifyMediaCandidate = { url?: string };
type ApifyStoryItem = {
  id?: string | number;
  pk?: string | number;
  mediaType?: string | number;
  media_type?: string | number;
  type?: string;
  imageUrl?: string;
  photoUrl?: string;
  mediaUrl?: string;
  videoUrl?: string;
  thumbnailUrl?: string;
  thumbnail_url?: string;
  image_url?: string;
  video_url?: string;
  media_url?: string;
  timestamp?: number | string;
  takenAt?: number | string;
  taken_at?: number | string;
  createdAt?: number | string;
  created_at?: number | string;
  isVideo?: boolean;
  image_versions2?: { candidates?: ApifyMediaCandidate[] };
  video_versions?: ApifyMediaCandidate[];
  media?: ApifyStoryItem;
};

type ApifyHighlightItem = ApifyStoryItem & {
  username?: string;
  ownerUsername?: string;
  highlightId?: string | number;
  id?: string | number;
  title?: string;
  highlightTitle?: string;
  name?: string;
  coverUrl?: string;
  highlightCoverUrl?: string;
  coverImageUrl?: string;
  cover_image?: string;
  cover_url?: string;
  cover_image_url?: string;
  thumbnail_url?: string;
  image_url?: string;
  media_count?: number;
  mediaCount?: number;
  cover_media?: ApifyStoryItem;
  cover_media_cropped_thumbnail?: ApifyMediaCandidate;
  stories?: ApifyStoryItem[];
  items?: ApifyStoryItem[];
  error?: string;
  message?: string;
  recordType?: string;
};

export type FetchHighlightsOptions = {
  /** Server-only Apify token. Missing tokens fail closed; there is no mock fallback. */
  apifyToken?: string;
};

export const APIFY_SAFETY_LIMITS = {
  maxHighlightsPerUser: 20,
  maxDatasetItems: 200,
  maxStoriesPerHighlight: 100,
  maxTotalChargeUsd: 0.25,
  maxChargePerAttemptUsd: 0.125,
  maxProviderAttempts: 2,
  timeoutSeconds: 60,
} as const;

function httpsUrl(value: unknown): string | undefined {
  return typeof value === "string" && value.trim().startsWith("https://") ? value.trim() : undefined;
}

function storyFromItem(rawItem: ApifyStoryItem, trayId: string, index: number): HighlightStory | null {
  const item = rawItem.media ?? rawItem;
  const videoUrl = httpsUrl(item.videoUrl) ?? httpsUrl(item.video_url) ?? httpsUrl(item.video_versions?.[0]?.url);
  const imageUrl = httpsUrl(item.imageUrl) ?? httpsUrl(item.image_url) ?? httpsUrl(item.photoUrl) ?? httpsUrl(item.thumbnailUrl) ?? httpsUrl(item.thumbnail_url) ?? httpsUrl(item.image_versions2?.candidates?.[0]?.url);
  const genericUrl = httpsUrl(item.mediaUrl) ?? httpsUrl(item.media_url);
  const declared = `${item.mediaType ?? ""} ${item.media_type ?? ""} ${item.type ?? ""}`.toLowerCase();
  const isVideo = Boolean(videoUrl) || declared.includes("video") || declared.trim() === "2" || item.isVideo === true;
  const mediaUrl = isVideo ? videoUrl ?? genericUrl : imageUrl ?? genericUrl;
  if (!mediaUrl) return null;
  const rawTime = item.timestamp ?? item.takenAt ?? item.taken_at ?? item.createdAt ?? item.created_at;
  let takenAt: string | undefined;
  if (typeof rawTime === "number" && Number.isFinite(rawTime)) {
    takenAt = new Date(rawTime > 10_000_000_000 ? rawTime : rawTime * 1000).toISOString();
  } else if (typeof rawTime === "string" && rawTime.trim()) {
    const parsed = new Date(rawTime);
    if (!Number.isNaN(parsed.getTime())) takenAt = parsed.toISOString();
  }
  return {
    id: String(item.id ?? item.pk ?? `${trayId}-${String(index)}`),
    type: isVideo ? "video" : "image",
    mediaUrl,
    thumbnailUrl: imageUrl,
    takenAt,
  };
}

/**
 * Map Apify dataset items into the UI HighlightTray shape.
 * data-slayer returns highlight albums with stories included; row and nested
 * story shapes are both normalized. Both shapes are normalized here so
 * the existing design/viewer/download flow stays unchanged.
 */
export function mapApifyItemsToResult(
  username: string,
  items: ApifyHighlightItem[],
): HighlightsResult {
  const traysById = new Map<string, HighlightTray>();

  const ensureTray = (item: ApifyHighlightItem, isAlbum: boolean): HighlightTray | null => {
    const title = (item.highlightTitle ?? item.title ?? item.name ?? "").trim() || "Highlight";
    const id = String(item.highlightId ?? (isAlbum ? item.id : undefined) ?? title);
    let tray = traysById.get(id);
    if (!tray) {
      if (traysById.size >= APIFY_SAFETY_LIMITS.maxHighlightsPerUser) return null;
      tray = { id, title, coverUrl: "", stories: [] };
      traysById.set(id, tray);
    }
    const coverStory = item.cover_media ? storyFromItem(item.cover_media, id, 0) : null;
    const cover = httpsUrl(item.highlightCoverUrl) ?? httpsUrl(item.coverUrl) ??
      httpsUrl(item.coverImageUrl) ?? httpsUrl(item.cover_image) ?? httpsUrl(item.cover_url) ?? httpsUrl(item.cover_image_url) ?? httpsUrl(item.cover_media_cropped_thumbnail?.url) ?? coverStory?.thumbnailUrl ?? coverStory?.mediaUrl ?? httpsUrl(item.thumbnail_url) ?? httpsUrl(item.image_url);
    if (cover && !tray.coverUrl) tray.coverUrl = cover;
    return tray;
  };

  for (const item of items.slice(0, APIFY_SAFETY_LIMITS.maxDatasetItems)) {
    const nested = item.stories ?? item.items;
    const tray = ensureTray(item, Array.isArray(nested));
    if (!tray) continue;
    if (Array.isArray(nested)) {
      for (const storyItem of nested.slice(0, APIFY_SAFETY_LIMITS.maxStoriesPerHighlight)) {
        const story = storyFromItem(storyItem, tray.id, tray.stories.length);
        if (story && tray.stories.length < APIFY_SAFETY_LIMITS.maxStoriesPerHighlight) tray.stories.push(story);
      }
    } else {
      const story = storyFromItem(item, tray.id, tray.stories.length);
      if (story && tray.stories.length < APIFY_SAFETY_LIMITS.maxStoriesPerHighlight) tray.stories.push(story);
    }
  }

  const trays = [...traysById.values()].filter((tray) => tray.coverUrl || tray.stories.length > 0);
  for (const tray of trays) {
    if (!tray.coverUrl) tray.coverUrl = tray.stories[0]?.thumbnailUrl || tray.stories[0]?.mediaUrl || "";
  }

  if (trays.length === 0) {
    const explicitlyEmpty = items.length > 0 && items.every((item) =>
      (item.media_count ?? item.mediaCount) === 0 &&
      !(item.stories?.length || item.items?.length),
    );
    if (explicitlyEmpty) {
      throw new HighlightsApiError(
        "NO_HIGHLIGHTS",
        "No Highlights were returned for this account.",
        404,
      );
    }
    // An empty or unusable Actor dataset is not proof that the profile has
    // no Highlights. Treat it as a transient provider failure so it is not
    // negative-cached and can be retried by the caller below.
    throw new HighlightsApiError(
      "SERVICE_UNAVAILABLE",
      "Highlights are temporarily unavailable. Please try again later.",
      503,
    );
  }

  return { username, highlights: trays };
}

function messageLooksPrivate(text: string): boolean {
  return /private|not\s+authorized|forbidden/i.test(text);
}

function messageLooksNotFound(text: string): boolean {
  return /not\s+found|doesn't exist|does not exist|unknown user|no user/i.test(text);
}

/**
 * Call Apify run-sync-get-dataset-items for data-slayer/instagram-highlights-scraper.
 * Stories-included input fields: `username` and `maxResults`.
 */
export async function fetchHighlightsFromApify(
  username: string,
  apifyToken: string,
): Promise<HighlightsResult> {
  // The Actor intermittently returns an empty dataset for profiles that do
  // have Highlights. One bounded retry distinguishes that transient empty
  // response from a genuine empty profile without weakening safeguards:
  // attempts are serialized by fetchHighlights.ts and each attempt gets
  // half of the existing $0.25 lookup charge cap.
  for (let attempt = 1; attempt <= APIFY_SAFETY_LIMITS.maxProviderAttempts; attempt += 1) {
    const result = await fetchHighlightsAttempt(username, apifyToken);
    if (result) return result;
  }
  throw new HighlightsApiError(
    "SERVICE_UNAVAILABLE",
    "Highlights are temporarily unavailable. Please try again later.",
    503,
  );
}

async function fetchHighlightsAttempt(
  username: string,
  apifyToken: string,
): Promise<HighlightsResult | null> {
  const url = new URL(
    `https://api.apify.com/v2/actors/${APIFY_ACTOR_PATH}/run-sync-get-dataset-items`,
  );
  url.searchParams.set("maxItems", String(APIFY_SAFETY_LIMITS.maxDatasetItems));
  url.searchParams.set("limit", String(APIFY_SAFETY_LIMITS.maxDatasetItems));
  url.searchParams.set("maxTotalChargeUsd", String(APIFY_SAFETY_LIMITS.maxChargePerAttemptUsd));
  url.searchParams.set("timeout", String(APIFY_SAFETY_LIMITS.timeoutSeconds));

  let response: Response;
  try {
    response = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
        Authorization: `Bearer ${apifyToken}`,
      },
      signal: AbortSignal.timeout((APIFY_SAFETY_LIMITS.timeoutSeconds + 5) * 1000),
      body: JSON.stringify({
        username,
        maxResults: APIFY_SAFETY_LIMITS.maxHighlightsPerUser,
      }),
    });
  } catch {
    throw new HighlightsApiError(
      "SERVICE_UNAVAILABLE",
      "Highlights are temporarily unavailable. Please try again later.",
      503,
    );
  }

  if (response.status === 429) {
    throw new HighlightsApiError(
      "RATE_LIMITED",
      "Too many requests right now. Please try again in a minute.",
      429,
    );
  }

  const rawText = await response.text();
  let payload: unknown;
  try {
    payload = rawText ? JSON.parse(rawText) : null;
  } catch {
    payload = null;
  }

  if (!response.ok) {
    const errText =
      typeof payload === "object" && payload !== null
        ? JSON.stringify(payload)
        : rawText.slice(0, 500);
    if (/usage|credit|billing|quota|limit reached|insufficient/i.test(errText)) {
      throw new HighlightsApiError(
        "USAGE_LIMIT_REACHED",
        "Highlights are temporarily unavailable because the lookup limit was reached. Please try again later.",
        503,
      );
    }
    if (messageLooksPrivate(errText)) {
      throw new HighlightsApiError(
        "PRIVATE_ACCOUNT",
        "This account is private. Highlights are only available for public profiles.",
        403,
      );
    }
    if (messageLooksNotFound(errText)) {
      throw new HighlightsApiError(
        "NOT_FOUND",
        "No Instagram account found for that username.",
        404,
      );
    }
    throw new HighlightsApiError(
      "SERVICE_UNAVAILABLE",
      "Highlights are temporarily unavailable. Please try again later.",
      503,
    );
  }

  if (!Array.isArray(payload)) return null;

  const items = payload as ApifyHighlightItem[];
  if (items.length === 0) return null;

  const combinedError = items
    .map((item) => `${item.error ?? ""} ${item.message ?? ""}`)
    .join(" ");
  if (/usage|credit|billing|quota|limit reached|insufficient/i.test(combinedError)) {
    throw new HighlightsApiError(
      "USAGE_LIMIT_REACHED",
      "Highlights are temporarily unavailable because the lookup limit was reached. Please try again later.",
      503,
    );
  }
  if (/no highlights?|has no highlights?/i.test(combinedError)) {
    throw new HighlightsApiError(
      "NO_HIGHLIGHTS",
      "No Highlights were returned for this account.",
      404,
    );
  }
  if (messageLooksPrivate(combinedError)) {
    throw new HighlightsApiError(
      "PRIVATE_ACCOUNT",
      "This account is private. Highlights are only available for public profiles.",
      403,
    );
  }
  if (messageLooksNotFound(combinedError)) {
    throw new HighlightsApiError(
      "NOT_FOUND",
      "No Instagram account found for that username.",
      404,
    );
  }

  try {
    return mapApifyItemsToResult(username, items);
  } catch (error) {
    if (error instanceof HighlightsApiError && error.code === "SERVICE_UNAVAILABLE") return null;
    throw error;
  }
}
