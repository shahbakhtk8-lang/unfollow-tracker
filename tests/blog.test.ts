import { describe, expect, it } from "vitest";
import { BLOG_POSTS, getBlogPost } from "../src/content/blog/posts";
import { loadBlogMarkdown, renderBlogHtml, splitArticleFaq } from "../src/lib/content";

describe("blog recent-followers post", () => {
  it("is registered with recent-followers SEO fields", () => {
    const post = getBlogPost("recent-followers");
    expect(post).toBeDefined();
    expect(post?.metaTitle).toBe("Who Recently Followed You on Instagram? (Free Tool)");
    expect(post?.metaDescription).toBe(
      "See who recently followed you on Instagram for free. Sort by follow date, compare snapshots, and check your official export — no login, 100% private.",
    );
    expect(post?.imagePath.endsWith(".webp")).toBe(true);
    expect(post?.youtubeVideoId).toBe("y0KEl_pHsMc");
    expect(BLOG_POSTS.length).toBeGreaterThan(0);
  });

  it("loads markdown with internal links and FAQ pairs", () => {
    const source = loadBlogMarkdown("recent-followers");
    expect(source).toBeTruthy();
    expect(source).toContain("](/guide)");
    expect(source).toContain("](/)");
    expect(source).toContain("](/analyze)");
    expect(source).toContain("](/pending-requests)");
    expect(source).not.toContain("](/instagram-grid-maker)");
    expect(source?.toLowerCase()).toContain("recent followers");

    const { body, faqItems } = splitArticleFaq(source!);
    expect(faqItems.length).toBeGreaterThanOrEqual(4);
    const html = renderBlogHtml(body);
    expect(html).toContain("article-table-wrap");
    expect(html).toContain('href="/guide"');
  });
});

describe("blog app-to-monitor-instagram-followers post", () => {
  it("parses FAQ into accordion pairs and does not number body h3s", () => {
    const source = loadBlogMarkdown("app-to-monitor-instagram-followers");
    expect(source).toBeTruthy();
    expect(source).toMatch(/^\*\*Do follower trackers work\?\*\*\s*$/m);
    expect(source).not.toMatch(/^#{1,3}\s+Do follower trackers work/m);

    const { body, faqHeading, faqItems } = splitArticleFaq(source!);
    expect(faqHeading).toBe("Frequently Asked Questions");
    expect(faqItems).toHaveLength(6);
    expect(faqItems.map((item) => item.question)).toEqual([
      "Do follower trackers work?",
      "Is there a free app that can report followers?",
      "Can I track someone else's Instagram followers?",
      "Do I need to give a tracker my password?",
      "Can a tracker show who unfollowed before I started?",
      "How long does the Instagram export take?",
    ]);
    expect(faqItems.every((item) => item.answer.length > 0)).toBe(true);
    expect(body).not.toContain("Frequently Asked Questions");
    expect(body).not.toContain("**Do follower trackers work?**");

    const html = renderBlogHtml(body);
    expect(html).toContain("Why trackers compare two lists");
    expect(html).toContain("Step 1: Request your data from Instagram");
    expect(html).not.toContain("article-section-step-number");
    expect(html).not.toMatch(/<h3\b[^>]*>Do follower trackers work\?/);
  });
});
