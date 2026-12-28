import { HighlightsApiError, type HighlightStory, type HighlightTray, type HighlightsResult } from "./types";

const APIFY_ACTOR_PATH = "seemuapps~instagram-highlights-scraper";

type ApifyStoryItem = {
  id?: string;
  mediaType?: string;
  imageUrl?: string;
  videoUrl?: string;
  timestamp?: number;
};

type ApifyHighlightItem = {
  username?: string;
  highlightId?: string;
  title?: string;
  coverUrl?: string;
  stories?: ApifyStoryItem[];
  error?: string;
  message?: string;
};

export type FetchHighlightsOptions = {
  /** Server-only Apify token. Missing tokens fail closed; there is no mock fallback. */
  apifyToken?: string;
};

export const APIFY_SAFETY_LIMITS = {
  maxHighlightsPerUser: 20,
  maxDatasetItems: 20,
  maxStoriesPerHighlight: 100,
  maxTotalChargeUsd: 0.25,
  timeoutSeconds: 60,
} as const;

/** Map Apify dataset items into the UI HighlightTray shape. */
export function mapApifyItemsToResult(
  username: string,
  items: ApifyHighlightItem[],
): HighlightsResult {
  const trays: HighlightTray[] = [];

  for (const item of items.slice(0, APIFY_SAFETY_LIMITS.maxHighlightsPerUser)) {
    const title = (item.title ?? "").trim() || "Highlight";
    const id = String(item.highlightId ?? title);
    const coverUrl = item.coverUrl?.trim() ?? "";
    const stories: HighlightStory[] = [];

    for (const [index, story] of (item.stories ?? []).slice(0, APIFY_SAFETY_LIMITS.maxStoriesPerHighlight).entries()) {
      const isVideo = (story.mediaType ?? "").toLowerCase() === "video" && Boolean(story.videoUrl);
      const mediaUrl = (isVideo ? story.videoUrl : story.imageUrl)?.trim();
      if (!mediaUrl || !mediaUrl.startsWith("https://")) continue;
      stories.push({
        id: String(story.id ?? `${id}-${String(index)}`),
        type: isVideo ? "video" : "image",
        mediaUrl,
        thumbnailUrl: story.imageUrl?.trim().startsWith("https://") ? story.imageUrl.trim() : undefined,
        takenAt:
          typeof story.timestamp === "number" && Number.isFinite(story.timestamp)
            ? new Date(story.timestamp * 1000).toISOString()
            : undefined,
      });
    }

    if (!coverUrl && stories.length === 0) continue;
    trays.push({
      id,
      title,
      coverUrl: coverUrl.startsWith("https://") ? coverUrl : stories[0]?.thumbnailUrl || stories[0]?.mediaUrl || "",
      stories,
    });
  }

  if (trays.length === 0) {
    throw new HighlightsApiError(
      "NO_HIGHLIGHTS",
      "No Highlights were returned for this account.",
      404,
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
 * Call Apify run-sync-get-dataset-items for seemuapps/instagram-highlights-scraper.
 * Input schema field: `usernames` (string[]).
 */
export async function fetchHighlightsFromApify(
  username: string,
  apifyToken: string,
): Promise<HighlightsResult> {
  const url = new URL(
    `https://api.apify.com/v2/actors/${APIFY_ACTOR_PATH}/run-sync-get-dataset-items`,
  );
  url.searchParams.set("maxItems", String(APIFY_SAFETY_LIMITS.maxDatasetItems));
  url.searchParams.set("limit", String(APIFY_SAFETY_LIMITS.maxDatasetItems));
  url.searchParams.set("maxTotalChargeUsd", String(APIFY_SAFETY_LIMITS.maxTotalChargeUsd));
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
        usernames: [username],
        maxHighlightsPerUser: APIFY_SAFETY_LIMITS.maxHighlightsPerUser,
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

  if (!Array.isArray(payload)) {
    throw new HighlightsApiError("SERVICE_UNAVAILABLE", "Highlights are temporarily unavailable. Please try again later.", 503);
  }

  const items = payload as ApifyHighlightItem[];
  if (items.length === 0) {
    throw new HighlightsApiError(
      "NO_HIGHLIGHTS",
      "No Highlights were returned for this account.",
      404,
    );
  }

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

  return mapApifyItemsToResult(username, items);
}
