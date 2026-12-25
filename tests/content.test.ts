import { createElement, type ReactElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it } from "vitest";
import { ArticleSection } from "../src/components/content/ArticleSection";
import {
  isDraftArticle,
  isExternalArticleHref,
  loadArticle,
  renderArticleHtml,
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
    expect(source).not.toMatch(/[—–]/);
    const { body, faqHeading, faqItems } = splitArticleFaq(source ?? "");
    expect(faqHeading).toBe("Frequently Asked Questions");
    expect(faqItems).toHaveLength(6);
    expect(faqItems.map((item) => item.question)).toEqual([
      "How long can a pending request stay unaccepted?",
      'What happens when I click "Cancel on Instagram"?',
      "Can I check pending requests for multiple accounts?",
      "Do I need to give my login credentials to check pending requests?",
      "Are my pending requests shown in real time?",
      "Why does my export show no pending requests?",
    ]);
    expect(faqItems.every((item) => item.answer.length > 0)).toBe(true);
    expect(body).not.toContain("Understanding Your Pending Follow Requests");
    expect(body).toContain("Why Do You Have Pending Follow Requests?");

    const html = renderArticleHtml(body);
    expect(html).not.toMatch(/<h1\b/);
    expect(html).not.toContain("Understanding Your Pending Follow Requests");
    expect(html).toContain("How Our Tool Reads Your Pending Requests");
    // Lead body is h2 card with no step number; remaining four body sections are numbered h3 cards.
    const cardBlocks = [
      ...html.matchAll(
        /<div class="article-section-card[^"]*">([\s\S]*?)(?=<div class="article-section-card|$)/g,
      ),
    ];
    expect(cardBlocks.length).toBe(5);
    const bodyHeadings = cardBlocks.map((match) => {
      const hasStepNumber = /article-section-step-number/.test(match[1] ?? "");
      const heading = match[1]?.match(/<h([23])\b[^>]*>([\s\S]*?)<\/h\1>/i);
      expect(heading).not.toBeNull();
      return {
        level: heading![1],
        text: heading![2]?.replace(/<[^>]+>/g, "").trim(),
        hasStepNumber,
      };
    });
    expect(bodyHeadings.map((item) => item.level)).toEqual(["2", "3", "3", "3", "3"]);
    expect(bodyHeadings.map((item) => item.hasStepNumber)).toEqual([
      false,
      true,
      true,
      true,
      true,
    ]);
    expect(bodyHeadings.map((item) => item.text)).toEqual([
      "Why Do You Have Pending Follow Requests?",
      "How Our Tool Reads Your Pending Requests",
      "Your Data Stays Safe in Your Browser",
      "Why Some Requests Stay Pending for Years",
      "How to Act on Your Pending Requests",
    ]);
    expect(html).toContain("rounded-2xl border border-border/80 bg-card/90");
    expect(html).toContain("shadow-sm p-6");
    expect(html).toContain("text-4xl font-extrabold text-primary/40");
    expect(html).toContain(">1</span>");
    expect(html).toContain(">4</span>");
    expect(html).not.toContain(">5</span>");

    const markup = renderArticleSection("pending-requests");
    expect(markup).toContain("Frequently Asked Questions");
    expect(markup).toContain("How long can a pending request stay unaccepted?");
    expect(markup.match(/aria-expanded="true"/g)?.length).toBe(1);
    expect(markup.match(/aria-expanded="false"/g)?.length).toBe(5);
    expect(markup).not.toContain("**How long can a pending request");
    expect(markup).toContain("article-section-card");
    expect(markup).toMatch(
      /<\/div><section class="article-faq"[\s\S]*Frequently Asked Questions/,
    );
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
    expect(source).toContain("# How to Use the Instagram Font Generator");

    const { body, faqItems } = splitArticleFaq(source ?? "");
    expect(faqItems).toHaveLength(7);
    const html = renderArticleHtml(body);
    expect(html).not.toMatch(/<style/i);
    expect(html).toMatch(/<h2\b/);
    expect(html).not.toMatch(/<h1\b/);
    expect(html).toContain("<ol>");
    expect(html).toContain("article-table-wrap--cols-2");
    expect(html).toContain("<blockquote>");
    expect(html).toContain("<ol>");
    // Demoted # headings → h2 only (page hero keeps the sole h1).
    expect(html.match(/<h2\b/g)?.length).toBeGreaterThanOrEqual(3);
    expect(html).not.toMatch(/<h1\b/);

    const markup = renderArticleSection("instagram-font-generator");
    expect(markup).toContain("How to Use the Instagram Font Generator");
    expect(markup).toContain("Frequently Asked Questions");
    expect(markup).toContain("Where can I use Instagram fonts?");
    expect(markup).toContain("Is my text saved or sent anywhere?");
    expect(markup.match(/aria-expanded="true"/g)?.length).toBe(1);
    expect(markup.match(/aria-expanded="false"/g)?.length).toBe(6);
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
