import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import {
  FEATURED_IMAGE_ALT,
  FEATURED_IMAGE_HEIGHT,
  FEATURED_IMAGE_URL,
  FEATURED_IMAGE_WIDTH,
  HOME_META_DESCRIPTION,
  HOME_META_TITLE,
  YOUTUBE_VIDEO_ID,
  buildHomeJsonLd,
  homeFaqs,
} from "../src/content/seo";

describe("home SEO", () => {
  it("uses the homepage title, featured image size, and full JSON-LD graph", () => {
    expect(HOME_META_TITLE).toBe("Unfollow Tracker for Instagram | No Password Needed");
    expect(FEATURED_IMAGE_ALT).toBe(HOME_META_TITLE);
    expect(FEATURED_IMAGE_WIDTH).toBe(1280);
    expect(FEATURED_IMAGE_HEIGHT).toBe(850);

    const graph = buildHomeJsonLd()["@graph"] as Array<Record<string, unknown>>;
    const types = graph.map((node) => node["@type"]);
    expect(types).toEqual([
      "WebSite",
      "WebPage",
      "ImageObject",
      "SoftwareApplication",
      "VideoObject",
      "FAQPage",
    ]);
    expect(types).not.toContain("HowTo");

    const video = graph.find((node) => node["@type"] === "VideoObject");
    expect(video?.embedUrl).toBe(`https://www.youtube.com/embed/${YOUTUBE_VIDEO_ID}`);
    expect(video?.contentUrl).toBe(`https://www.youtube.com/watch?v=${YOUTUBE_VIDEO_ID}`);

    const faq = graph.find((node) => node["@type"] === "FAQPage");
    const entities = faq?.mainEntity as unknown[];
    expect(entities).toHaveLength(homeFaqs.length);

    const image = graph.find((node) => node["@type"] === "ImageObject");
    expect(image?.url).toBe(FEATURED_IMAGE_URL);
    expect(image?.width).toBe(1280);
    expect(image?.height).toBe(850);
  });

  it("keeps index.html meta tags aligned with the SEO constants", () => {
    const html = readFileSync(resolve("index.html"), "utf8");
    expect(html).toContain(`<title>${HOME_META_TITLE}</title>`);
    expect(html).toContain(`content="${HOME_META_DESCRIPTION}"`);
    expect(html).toContain(FEATURED_IMAGE_URL);
    expect(html).toContain('property="og:image:width" content="1280"');
    expect(html).toContain('property="og:image:height" content="850"');
    expect(html).toContain("application/ld+json");
    expect(html).toContain("VideoObject");
    expect(html).toContain("FAQPage");
    expect(html).toContain("SoftwareApplication");
    expect(html).not.toContain("HowTo");
    expect(html).not.toContain("How Does Igunfollow Tool Works?");
    expect(html).toContain(YOUTUBE_VIDEO_ID);
    expect(html).toMatch(/rel="canonical" href="https:\/\/igunfollowed\.com"/);
    expect(html).toContain('property="og:url" content="https://igunfollowed.com"');
    expect(html).not.toMatch(/name=["']twitter:url["']/);
  });

  it("points robots.txt at the production sitemap", () => {
    const robots = readFileSync(resolve("public/robots.txt"), "utf8");
    expect(robots).toContain("Sitemap: https://igunfollowed.com/sitemap.xml");
    expect(robots).not.toContain("pages.dev");
    expect(robots).toMatch(/User-agent:\s*\*/);
    expect(robots).toMatch(/Allow:\s*\//);
  });

  it("lists canonical production URLs in the sitemap", () => {
    const xml = readFileSync(resolve("public/sitemap.xml"), "utf8");
    expect(xml).toContain("<loc>https://igunfollowed.com</loc>");
    expect(xml).not.toContain("<loc>https://igunfollowed.com/</loc>");
    expect(xml).not.toContain("pages.dev");
    expect(xml).not.toContain("<loc>https://igunfollowed.com/analyze</loc>");
    expect(xml).not.toContain("<loc>https://igunfollowed.com/analyze/</loc>");
    expect(xml).toContain("<lastmod>2026-11-25</lastmod>");
    expect(xml).toContain("<loc>https://igunfollowed.com/guide/</loc>");
    expect(xml).toContain("<loc>https://igunfollowed.com/privacy/</loc>");
    expect(xml).not.toContain("<loc>https://igunfollowed.com/instagram-highlights-viewer/</loc>");
    expect(xml).toContain("<loc>https://igunfollowed.com/blog/can-people-see-if-you-view-their-highlights-on-instagram/</loc>");
    expect(xml).toContain("<loc>https://igunfollowed.com/instagram-grid-maker/</loc>");
    expect(xml).toContain("<loc>https://igunfollowed.com/blog/recent-followers/</loc>");
    expect(xml).toContain("<loc>https://igunfollowed.com/blog/app-to-monitor-instagram-followers/</loc>");
    expect(xml).toContain(
      "<loc>https://igunfollowed.com/instagram-engagement-rate-calculator/</loc>",
    );
  });

  it("keeps /analyze/ a tool workspace without repeated article content", () => {
    const page = readFileSync(resolve("src/pages/AnalyzePage.tsx"), "utf8");
    const prerender = readFileSync(resolve("scripts/prerender-routes.mjs"), "utf8");
    expect(page).not.toContain("ArticleSection");
    expect(page).toContain('to="/guide/"');
    expect(prerender).toContain('path: "/analyze"');
    expect(prerender).toContain('robots: "noindex, follow"');
  });
});

describe("guide SEO", () => {
  it("uses final article, meta, FAQ schema and simple design", () => {
    const page = readFileSync(resolve("src/pages/GuidePage.tsx"), "utf8");
    const article = readFileSync(resolve("src/content/articles/guide.md"), "utf8");
    expect(page).toContain("How to Download Instagram Data: Followers and Following");
    expect(page).toContain('variant="home"');
    expect(page).not.toContain("More tools");
    expect(article).toContain("# How to Download Instagram Data for Followers and Following");
    expect(article).toContain("](/analyze/)");
    expect(article).toContain("](/pending-requests/)");
    expect(article).toContain("](/blog/see-sent-follow-requests-instagram/)");
    expect(article.match(/^\*\*.+\?\*\*$/gm)).toHaveLength(6);
    expect(article).toContain("open Accounts Center in your phone browser");
    expect(article).not.toContain("[Accounts Center](https://accountscenter.instagram.com/)");
    const header = readFileSync(resolve("src/components/layout/SiteHeader.tsx"), "utf8");
    expect(header).toContain('location.pathname === "/guide"');
    expect(header).toContain('location.pathname === "/guide/"');
    expect(header).toContain("{isGuidePage ? null : (");
    expect(header).toContain("<Link to=\"/analyze/\">Upload ZIP</Link>");
  });
});

describe("guide CLS guard", () => {
  it("reserves article height in the lazy loader and preloads guide chunks", () => {
    const app = readFileSync(resolve("src/App.tsx"), "utf8");
    const css = readFileSync(resolve("src/styles/globals.css"), "utf8");
    const prerender = readFileSync(resolve("scripts/prerender-spa.mjs"), "utf8");
    expect(app).toContain("guide-page-loader");
    expect(app).toContain('pathname === "/guide/"');
    expect(css).toContain(".guide-page-loader");
    expect(css).toContain("min-height: 11200px");
    expect(prerender).toContain("injectGuidePreloads");
    expect(prerender).toContain('rel="modulepreload"');
  });
});

describe("footer navigation", () => {
  it("keeps only approved footer links in order and preserves header links", () => {
    const footer = readFileSync(resolve("src/components/layout/SiteFooter.tsx"), "utf8");
    const header = readFileSync(resolve("src/components/layout/SiteHeader.tsx"), "utf8");
    const links = [...footer.matchAll(/to="([^"]+)"/g)].map((match) => match[1]);
    expect(links).toEqual(["/about/", "/contact/", "/privacy/", "/terms/", "/disclaimer/"]);
    expect(footer).not.toContain("Export guide");
    expect(footer).not.toContain(">Analyze<");
    expect(header).toContain('{ to: "/guide/", label: "Export guide" }');
    expect(header).toContain('{ to: "/analyze/", label: "Analyze" }');
  });
});
