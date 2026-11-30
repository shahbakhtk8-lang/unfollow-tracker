import { describe, expect, it } from "vitest";
import {
  averageFromPosts,
  engagementRateByFollowers,
  engagementRateByReach,
  formatFormulaLine,
  formatRatePercent,
  matchReferenceTier,
  parseFollowers,
} from "../src/lib/engagementRate";
import { loadArticle, splitArticleFaq } from "../src/lib/content";
import { engagementRateJsonLd } from "../src/components/engagement/jsonLd";

describe("engagementRate formulas", () => {
  it("matches the worked example: (300 + 12) / 12000 × 100 = 2.6%", () => {
    const rate = engagementRateByFollowers(300, 12, 12_000);
    expect(rate).toBeCloseTo(2.6, 10);
    expect(formatRatePercent(rate)).toBe("2.60%");
    expect(formatFormulaLine(300, 12, 12_000, rate)).toBe(
      "(300 + 12) ÷ 12,000 × 100 = 2.60%",
    );
  });

  it("does not clamp by-reach rates over 100%", () => {
    const rate = engagementRateByReach(80, 40, 100);
    expect(rate).toBeCloseTo(120, 10);
    expect(formatRatePercent(rate)).toBe("120.00%");
  });

  it("averages filled post rows only", () => {
    const avg = averageFromPosts([
      { likes: "100", comments: "10" },
      { likes: "200", comments: "20" },
      { likes: "", comments: "" },
    ]);
    expect(avg).toEqual({ averageLikes: 150, averageComments: 15, used: 2 });
  });

  it("matches reference tiers by follower count", () => {
    expect(matchReferenceTier(500)).toBe("nano");
    expect(matchReferenceTier(10_000)).toBe("micro");
    expect(matchReferenceTier(100_000)).toBe("mid");
    expect(matchReferenceTier(500_000)).toBe("macro");
    expect(matchReferenceTier(1_000_000)).toBe("mega");
  });

  it("rejects followers of zero", () => {
    expect(parseFollowers("0").error).toMatch(/greater than 0/i);
  });
});

describe("engagement rate article FAQ JSON-LD", () => {
  it("loads FAQ pairs and mirrors them in FAQPage JSON-LD", () => {
    const source = loadArticle("instagram-engagement-rate-calculator");
    expect(source).toBeTruthy();
    const { faqItems } = splitArticleFaq(source!);
    expect(faqItems.length).toBe(11);
    expect(faqItems[0]?.question).toBe(
      "What is the Instagram engagement rate calculation formula?",
    );

    const graph = engagementRateJsonLd()["@graph"] as Array<Record<string, unknown>>;
    const faq = graph.find((node) => node["@type"] === "FAQPage");
    const entities = faq?.mainEntity as Array<{ name: string; acceptedAnswer: { text: string } }>;
    expect(entities).toHaveLength(faqItems.length);
    for (let i = 0; i < faqItems.length; i += 1) {
      expect(entities[i]?.name).toBe(faqItems[i]?.question);
      expect(entities[i]?.acceptedAnswer.text).toBe(faqItems[i]?.answer);
    }
  });
});
