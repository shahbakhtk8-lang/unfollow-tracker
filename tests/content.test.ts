import { createElement, type ReactElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it } from "vitest";
import { ArticleSection } from "../src/components/content/ArticleSection";
import { pendingRequestsJsonLd } from "../src/components/pending/jsonLd";
import { fontJsonLd } from "../src/components/fontgen/breadcrumbJsonLd";
import {
  isDraftArticle,
  isExternalArticleHref,
  loadArticle,
  renderArticleHtml,
  renderPlainArticleHtml,
  splitArticleFaq,
} from "../src/lib/content";

function renderArticleSection(slug: string): string {
  return renderToStaticMarkup(
    createElement(MemoryRouter, null, createElement(ArticleSection, { slug }) as ReactElement),
  );
}

describe("article content", () => {
  it("loads the Unfollow Tracker markdown by slug and renders a demoted heading", () => {
    const source = loadArticle("unfollow-tracker");
    expect(source).toContain("# How Analyze reads your Instagram export");
    expect(source).not.toContain("How Does Igunfollow Tool Works?");
    const html = renderArticleHtml(source ?? "");
    expect(html).toMatch(/<h2\b/);
    expect(html).not.toMatch(/<h1\b/);
    expect(html).toContain("How Analyze reads your Instagram export");
    expect(html).toContain("<table>");
    expect(html).toContain("<thead>");
    expect(html).toContain("<tbody>");
    expect(html.match(/<table>/g)?.length).toBe(2);
    expect(html.match(/class="article-table-wrap[^"]*"/g)?.length).toBe(2);
    expect(html).toContain("No Instagram password");
    expect(html).toContain("Follower Health Ranges");
    expect(html).toContain("Account size");
    expect(html).toContain("scope=\"col\"");
    expect(html).not.toMatch(/<script/i);
  });

  it("renders a GFM pipe table as thead/tbody markup with column headers", () => {
    const html = renderArticleHtml(
      [
        "# Title",
        "",
        "| Feature | Details |",
        "|---|---|",
        "| **Safe** | No login |",
        "| Fast | Seconds |",
        "",
      ].join("\n"),
    );

    expect(html).toContain("<table>");
    expect(html).toContain("<thead>");
    expect(html).toContain('<th scope="col">');
    expect(html).toMatch(/<tbody>[\s\S]*<tr>/);
    expect(html).toContain("No login");
    expect(html).toContain("Seconds");
    expect(html).toContain("article-table-wrap--cols-2");
    expect(html.match(/class="article-table-wrap[^"]*"/g)?.length).toBe(1);
  });

  it("adds slug ids to headings without a visible hash icon", () => {
    const html = renderArticleHtml("# How Does Unfollow Tracker Work?\n\nHello.");
    expect(html).toContain('<h2 id="how-does-unfollow-tracker-work">');
    expect(html).not.toContain(">#</a>");
    expect(html).not.toContain(">#</span>");
  });

  it("returns null for an unknown slug", () => {
    expect(loadArticle("does-not-exist")).toBeNull();
  });

  it("parses the Unfollow Tracker FAQ into question/answer pairs", () => {
    const source = loadArticle("unfollow-tracker");
    expect(source).not.toBeNull();
    const { body, faqHeading, faqItems } = splitArticleFaq(source ?? "");
    expect(faqHeading).toBe("Frequently Asked Questions");
    expect(faqItems).toHaveLength(5);
    expect(faqItems[0]?.question).toBe("Does one ZIP show who recently unfollowed me?");
    expect(faqItems[1]?.question).toBe("What files does Analyze need?");
    expect(faqItems[3]?.question).toBe("Can I upload JSON files instead of a ZIP?");
    expect(faqItems[4]?.question).toBe("What if the ZIP is huge or fails to parse?");
    expect(faqItems.every((item) => item.answer.length > 0)).toBe(true);
    expect(body).not.toMatch(/frequently asked questions/i);
    expect(body).toContain("How Analyze reads your Instagram export");
    expect(body).toContain("Igunfollow");
  });

  it("renders the article FAQ as a collapsed accordion with five items", () => {
    const markup = renderArticleSection("unfollow-tracker");
    expect(markup).toContain("Frequently Asked Questions");
    expect(markup).toContain("Does one ZIP show who recently unfollowed me?");
    expect(markup).toContain("What if the ZIP is huge or fails to parse?");
    // First FAQ item opens by default; the other four stay collapsed.
    expect(markup.match(/aria-expanded="true"/g)?.length).toBe(1);
    expect(markup.match(/aria-expanded="false"/g)?.length).toBe(4);
    expect(markup).toContain('data-orientation="vertical"');
    expect(markup.match(/<table>/g)?.length).toBe(2);
    expect(markup).not.toContain("**Does one ZIP show who recently unfollowed me?");
  });

  it("parses and renders the Pending Requests article FAQ accordion", () => {
    const source = loadArticle("pending-requests");
    expect(source).not.toBeNull();
    expect(source).not.toMatch(/[\u2014\u2013]/);
    expect(source).toContain("By Nehrosh Jadoon. Updated December 2026.");
    expect(source).toContain("https://help.instagram.com/181231772500920");
    expect(source).toContain("pending days shown");
    expect(source).not.toContain("request dates shown");
    const { body, faqHeading, faqItems } = splitArticleFaq(source ?? "");
    expect(faqHeading).toBe("Frequently Asked Questions");
    expect(faqItems).toHaveLength(6);
    expect(faqItems.map((item) => item.question)).toEqual([
      "Can I cancel all pending follow requests using this checker?",
      'What happens when I click "Cancel on Instagram"?',
      "Can I check pending requests for multiple accounts?",
      "Do I need to give my login credentials to check pending requests?",
      "Are my pending requests shown in real time?",
      "Why does my export show no pending requests?",
    ]);
    expect(faqItems.every((item) => item.answer.length > 0)).toBe(true);
    expect(body).toContain("How the Instagram Pending Requests Checker Works");
    expect(body).toContain("A Practical Example of Reviewing Your List");
    expect(body).not.toContain("Instagram Font Generator");

    const html = renderArticleHtml(body);
    expect(html).not.toMatch(/<h1\b/);
    expect(html).toContain("How the Instagram Pending Requests Checker Works");
    expect(html).toContain("<table>");
    expect(html).toContain("@sample.classmate");

    // Homepage-style plain rendering: no cards or decorative numbering.
    const plain = renderPlainArticleHtml(body);
    expect(plain).not.toContain("article-section-card");
    expect(plain).not.toContain("article-section-step-number");
    expect(plain).toContain("Why Do You Have Pending Follow Requests?");
    expect(plain).toContain("Why Some Requests Stay Pending for Years");

    const markup = renderToStaticMarkup(
      createElement(
        MemoryRouter,
        null,
        createElement(ArticleSection, { slug: "pending-requests", variant: "home" }) as ReactElement,
      ),
    );
    expect(markup).toContain("Frequently Asked Questions");
    expect(markup).toContain("Can I cancel all pending follow requests using this checker?");
    expect(markup.match(/aria-expanded="true"/g)?.length).toBe(1);
    expect(markup.match(/aria-expanded="false"/g)?.length).toBe(5);
    expect(markup).toContain("article-prose--home");
    expect(markup).toContain("max-w-3xl");
    expect(markup).not.toContain("article-section-card");
    expect(markup).not.toContain("article-section-step-number");
    expect(markup).not.toContain("More tools");
  });

  it("renders the Guide as a standalone H1 article with H2 sections and H2/H3 FAQs", () => {
    const markup = renderToStaticMarkup(
      createElement(
        MemoryRouter,
        null,
        createElement(ArticleSection, {
          slug: "guide",
          variant: "home",
          preserveHeadingLevels: true,
        }) as ReactElement,
      ),
    );
    // Exactly one H1: the article title. Sections stay H2, subsections H3.
    expect(markup.match(/<h1\b/g)).toHaveLength(1);
    expect(markup).toContain(
      '<h1 id="how-to-download-instagram-data-for-followers-and-following">How to Download Instagram Data for Followers and Following</h1>',
    );
    expect(markup).toContain('<h2 id="quick-export-settings-checklist">');
    expect(markup).toContain('<h3 id="pick-the-correct-instagram-profile">');
    expect(markup).not.toMatch(/<h4\b/);
    // FAQ heading is H2 and each of the six questions is an H3 accordion header.
    expect(markup).toContain('<h2 id="frequently-asked-questions" class="article-heading">');
    const faqMarkup = markup.slice(markup.indexOf('id="frequently-asked-questions"'));
    expect(faqMarkup.match(/<h3\b/g)).toHaveLength(6);
    expect(faqMarkup).toContain("How long does an Instagram data download take?");
    expect(faqMarkup).toContain("Can I export another account’s followers list?");
    // Exact sent-requests internal link with trailing slash.
    expect(markup).toContain('href="/blog/see-sent-follow-requests-instagram/"');
    expect(markup).toContain("how to see sent follow requests");
    expect(markup).not.toContain("article-section-card");
    expect(markup).not.toContain("More tools");
  });

  it("mirrors the six Pending Requests FAQs in FAQPage JSON-LD", () => {
    const graph = pendingRequestsJsonLd()["@graph"] as Array<Record<string, unknown>>;
    const faq = graph.find((node) => node["@type"] === "FAQPage");
    const entities = faq?.mainEntity as Array<Record<string, unknown>>;
    expect(entities).toHaveLength(6);
    expect(entities[0]?.name).toBe(
      "Can I cancel all pending follow requests using this checker?",
    );
  });

  it("mirrors the six Font Generator FAQs in FAQPage JSON-LD", () => {
    const graph = fontJsonLd()["@graph"] as Array<Record<string, unknown>>;
    const faq = graph.find((node) => node["@type"] === "FAQPage");
    const entities = faq?.mainEntity as Array<Record<string, unknown>>;
    expect(entities).toHaveLength(6);
    expect(entities[0]?.name).toBe("Where can I use Instagram fonts?");
  });

  it("treats first-line <!-- draft --> as a hidden draft article", () => {
    expect(isDraftArticle("<!-- draft -->\n## Title\n\nBody")).toBe(true);
    expect(isDraftArticle("<!-- draft -->")).toBe(true);
    expect(isDraftArticle("## Visible\n\nHello")).toBe(false);
    expect(isDraftArticle(" <!-- draft -->\n## Title")).toBe(false);
  });

  it("renders the Instagram Font Generator article (not a draft)", () => {
    const source = loadArticle("instagram-font-generator");
    expect(source).not.toBeNull();
    expect(isDraftArticle(source ?? "")).toBe(false);
    expect(source).not.toContain("<!-- draft -->");
    expect(source).toContain("# How to Use the Instagram Bio Font Generator");

    const { body, faqItems } = splitArticleFaq(source ?? "");
    expect(faqItems).toHaveLength(6);
    const html = renderArticleHtml(body);
    expect(html).not.toMatch(/<style/i);
    expect(html).toMatch(/<h2\b/);
    expect(html).not.toMatch(/<h1\b/);
    expect(html).toContain("<ol>");
    expect(html).toContain("article-table-wrap--cols-2");
    expect(html).toContain("<ol>");
    // Demoted # headings → h2 only (page hero keeps the sole h1).
    expect(html.match(/<h2\b/g)?.length).toBeGreaterThanOrEqual(3);
    expect(html).not.toMatch(/<h1\b/);

    const markup = renderArticleSection("instagram-font-generator");
    expect(markup).toContain("How to Use the Instagram Bio Font Generator");
    expect(markup).toContain("Frequently Asked Questions");
    expect(markup).toContain("Where can I use Instagram fonts?");
    expect(markup).toContain("Are Instagram fonts free and is my text saved?");
    expect(markup.match(/aria-expanded="true"/g)?.length).toBe(1);
    expect(markup.match(/aria-expanded="false"/g)?.length).toBe(5);
  });

  it("renders internal and external article links with the correct attributes", () => {
    expect(isExternalArticleHref("/")).toBe(false);
    expect(isExternalArticleHref("https://igunfollowed.com/guide")).toBe(false);
    expect(isExternalArticleHref("https://copyfonty.com/instagram-fonts/")).toBe(true);

    const source = loadArticle("instagram-font-generator");
    const { body } = splitArticleFaq(source ?? "");
    const html = renderArticleHtml(body);

    expect(html).toContain("Unfollow Tracker");
    expect(html).toContain('href="/"');
    expect(html).not.toMatch(/href="\/"[^>]*target=/);
    expect(html).toContain("more Instagram font styles");
    expect(html).toContain('href="https://copyfonty.com/instagram-fonts/"');
    expect(html).toMatch(
      /href="https:\/\/copyfonty\.com\/instagram-fonts\/"[^>]*target="_blank"/,
    );
    expect(html).toMatch(
      /href="https:\/\/copyfonty\.com\/instagram-fonts\/"[^>]*rel="[^"]*noopener/,
    );
    expect(html).toContain("article-link-external");
    expect(html).not.toMatch(/rel="[^"]*nofollow/);
    expect(html).not.toMatch(/<script/i);
    // Raw HTML in markdown is escaped (html: false) — tags are not rendered as markup.
    const withRaw = renderArticleHtml('Hello <script>alert(1)</script> and [ok](/).');
    expect(withRaw).not.toMatch(/<script>/i);
    expect(withRaw).toContain("&lt;script&gt;");
    expect(withRaw).toContain('href="/"');
  });
});
