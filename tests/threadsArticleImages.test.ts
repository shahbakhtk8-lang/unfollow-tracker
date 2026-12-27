import { describe, expect, it } from "vitest";
import { loadArticle, renderPlainArticleHtml, splitArticleFaq } from "@/lib/content";
import { THREADS_FAQS, THREADS_META_DESCRIPTION, THREADS_META_TITLE } from "@/content/threadsSeo";

describe("threads final article", () => {
  it("renders approved article images table links and six FAQs", () => {
    const source = loadArticle("threads-unfollow-tracker");
    expect(source).toBeTruthy();
    const { body, faqItems, afterFaq } = splitArticleFaq(source!);
    const html = renderPlainArticleHtml(body, { preserveHeadingLevels: true });
    expect(THREADS_META_TITLE).toBe("Threads Unfollow Tracker | See Who Unfollowed You");
    expect(THREADS_META_DESCRIPTION).toContain("No password needed.");
    expect(html).toContain("By Nehrosh Jadoon, founder of IGUnfollowed.com");
    expect(html.match(/<img /g)?.length).toBe(3);
    expect(html).toContain('src="/images/articles/threads-unfollow-tracker/threads-step1-export-info.webp"');
    expect(html).toContain('src="/images/articles/threads-unfollow-tracker/threads-step5-upload-real.webp"');
    expect(html).toContain('src="/images/articles/threads-unfollow-tracker/threads-step6-results-real.webp"');
    expect(html.match(/<table/g)?.length).toBe(1);
    expect(html).toContain("alex_demo");
    expect(html).toContain('href="/guide/"');
    expect(html).toContain('href="/pending-requests/"');
    expect(faqItems).toHaveLength(6);
    expect(THREADS_FAQS).toHaveLength(6);
    expect(body).toContain("## Start With One Export");
    expect(body.indexOf("## Start With One Export")).toBeLessThan(
      source!.indexOf("## Frequently Asked Questions"),
    );
    expect(afterFaq).not.toContain("Start With One Export");
    expect(source).not.toMatch(/\d+\/9|publishing notes|Keep the existing interactive tool/);
  });
});
