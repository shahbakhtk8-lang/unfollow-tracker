/** Pure Instagram engagement-rate math and reference-range helpers. */

export type AccountSizeTier = "nano" | "micro" | "mid" | "macro" | "mega";

export type ReferenceRangeRow = {
  tier: AccountSizeTier;
  label: string;
  followers: string;
  range: string;
  /** Inclusive min followers for matching (mega uses Infinity max). */
  minFollowers: number;
  /** Exclusive max followers (Infinity for mega). */
  maxFollowers: number;
};

export const REFERENCE_RANGES: readonly ReferenceRangeRow[] = [
  {
    tier: "nano",
    label: "Nano",
    followers: "Under 10K",
    range: "4–7%",
    minFollowers: 0,
    maxFollowers: 10_000,
  },
  {
    tier: "micro",
    label: "Micro",
    followers: "10K–100K",
    range: "2–4.5%",
    minFollowers: 10_000,
    maxFollowers: 100_000,
  },
  {
    tier: "mid",
    label: "Mid-tier",
    followers: "100K–500K",
    range: "1.5–3%",
    minFollowers: 100_000,
    maxFollowers: 500_000,
  },
  {
    tier: "macro",
    label: "Macro",
    followers: "500K–1M",
    range: "1.2–2%",
    minFollowers: 500_000,
    maxFollowers: 1_000_000,
  },
  {
    tier: "mega",
    label: "Mega",
    followers: "1M+",
    range: "0.8–1.5%",
    minFollowers: 1_000_000,
    maxFollowers: Number.POSITIVE_INFINITY,
  },
] as const;

export function matchReferenceTier(followers: number): AccountSizeTier | null {
  if (!Number.isFinite(followers) || followers <= 0) return null;
  for (const row of REFERENCE_RANGES) {
    if (followers >= row.minFollowers && followers < row.maxFollowers) return row.tier;
    if (row.tier === "mega" && followers >= row.minFollowers) return "mega";
  }
  return null;
}

/** Engagement rate by followers: (likes + comments) / followers × 100. Never clamps. */
export function engagementRateByFollowers(
  averageLikes: number,
  averageComments: number,
  followers: number,
): number {
  return ((averageLikes + averageComments) / followers) * 100;
}

/** Engagement rate by reach: (likes + comments) / reach × 100. Never clamps (may exceed 100%). */
export function engagementRateByReach(
  averageLikes: number,
  averageComments: number,
  reach: number,
): number {
  return ((averageLikes + averageComments) / reach) * 100;
}

export function formatRatePercent(rate: number): string {
  return `${rate.toFixed(2)}%`;
}

/** Format integers with en-US grouping for formula display (12,000). */
export function formatCount(n: number): string {
  return Math.round(n).toLocaleString("en-US");
}

/**
 * Example: "(300 + 12) ÷ 12,000 × 100 = 2.60%"
 * Uses ÷ and × as in the product copy; rate always two decimal places.
 */
export function formatFormulaLine(
  averageLikes: number,
  averageComments: number,
  divisor: number,
  rate: number,
): string {
  return `(${formatCount(averageLikes)} + ${formatCount(averageComments)}) ÷ ${formatCount(divisor)} × 100 = ${formatRatePercent(rate)}`;
}

export type PostRow = { likes: string; comments: string };

export function averageFromPosts(posts: PostRow[]): {
  averageLikes: number;
  averageComments: number;
  used: number;
} | null {
  const parsed: Array<{ likes: number; comments: number }> = [];
  for (const row of posts) {
    const likesRaw = row.likes.trim();
    const commentsRaw = row.comments.trim();
    if (likesRaw === "" && commentsRaw === "") continue;
    const likes = Number(likesRaw);
    const comments = Number(commentsRaw === "" ? "0" : commentsRaw);
    if (!Number.isFinite(likes) || likes < 0) return null;
    if (!Number.isFinite(comments) || comments < 0) return null;
    parsed.push({ likes, comments });
  }
  if (parsed.length === 0) return null;
  const sumLikes = parsed.reduce((s, p) => s + p.likes, 0);
  const sumComments = parsed.reduce((s, p) => s + p.comments, 0);
  return {
    averageLikes: sumLikes / parsed.length,
    averageComments: sumComments / parsed.length,
    used: parsed.length,
  };
}

export type FieldErrors = {
  followers?: string;
  averageLikes?: string;
  averageComments?: string;
  reach?: string;
  posts?: string;
};

export function parseRequiredNonNegative(raw: string, label: string): { value?: number; error?: string } {
  const trimmed = raw.trim();
  if (trimmed === "") return { error: `${label} is required.` };
  if (!/^-?\d*\.?\d+$/.test(trimmed) && !/^-?\d+$/.test(trimmed)) {
    return { error: `${label} must be a number.` };
  }
  const value = Number(trimmed);
  if (!Number.isFinite(value)) return { error: `${label} must be a number.` };
  if (value < 0) return { error: `${label} cannot be negative.` };
  return { value };
}

export function parseFollowers(raw: string): { value?: number; error?: string } {
  const base = parseRequiredNonNegative(raw, "Followers");
  if (base.error) return base;
  if (base.value === 0) return { error: "Followers must be greater than 0." };
  return base;
}

export function parseOptionalReach(raw: string): { value?: number; error?: string } {
  const trimmed = raw.trim();
  if (trimmed === "") return {};
  const base = parseRequiredNonNegative(raw, "Reach");
  if (base.error) return base;
  if (base.value === 0) return { error: "Reach must be greater than 0 when provided." };
  return base;
}
