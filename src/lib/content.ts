import MarkdownIt from "markdown-it";
import { SITE_URL } from "@/content/seo";

const markdown = new MarkdownIt({
  html: false,
  linkify: true,
  breaks: false,
});

const SITE_HOST = new URL(SITE_URL).hostname.replace(/^www\./, "");

/** True for http(s) links whose host is not igunfollowed.com. */
export function isExternalArticleHref(href: string): boolean {
  const trimmed = href.trim();
  if (
    !trimmed ||
    trimmed.startsWith("/") ||
    trimmed.startsWith("#") ||
    trimmed.startsWith("?") ||
    trimmed.startsWith("mailto:") ||
    trimmed.startsWith("tel:")
  ) {
    return false;
  }
  try {
    const url = new URL(trimmed, SITE_URL);
    if (url.protocol !== "http:" && url.protocol !== "https:") return false;
    const host = url.hostname.replace(/^www\./, "");
    return host !== SITE_HOST;
  } catch {
    return false;
  }
}

const defaultLinkOpen =
  markdown.renderer.rules.link_open ??
  ((tokens, idx, options, _env, self) => self.renderToken(tokens, idx, options));

markdown.renderer.rules.link_open = (tokens, idx, options, env, self) => {
  const token = tokens[idx]!;
  const href = String(token.attrGet("href") ?? "");
  if (isExternalArticleHref(href)) {
    token.attrSet("target", "_blank");
    token.attrSet("rel", "noopener");
    const existing = token.attrGet("class");
    const className =
      existing != null && String(existing).length > 0
        ? `${String(existing)} article-link-external`
        : "article-link-external";
    token.attrSet("class", className);
  }
  return defaultLinkOpen(tokens, idx, options, env, self);
};

const defaultImage =
  markdown.renderer.rules.image ??
  ((tokens, idx, options, _env, self) => self.renderToken(tokens, idx, options));

markdown.renderer.rules.image = (tokens, idx, options, env, self) => {
  const token = tokens[idx]!;
  if (!token.attrGet("loading")) token.attrSet("loading", "lazy");
  if (!token.attrGet("decoding")) token.attrSet("decoding", "async");

  const src = String(token.attrGet("src") ?? "");
  // Known 1280x720 inline image: intrinsic size reserves the box pre-load.
  if (/instagram-highlights-viewer-timeline\.webp/i.test(src)) {
    if (!token.attrGet("width")) token.attrSet("width", "1280");
    if (!token.attrGet("height")) token.attrSet("height", "720");
  }
  if (/instagram-following-list-privacy\.webp/i.test(src)) {
    if (!token.attrGet("width")) token.attrSet("width", "1280");
    if (!token.attrGet("height")) token.attrSet("height", "850");
  }
  // Threads article walkthrough assets are landscape (Accounts Center desktop + tool UI).
  const roleClass =
    /threads-step[1-6]-/i.test(src) ||
    /analyze-demo-results/i.test(src) ||
    /analyze-demo-result-cards/i.test(src) ||
    /instagram-following-list-privacy\.webp/i.test(src)
      ? "article-img article-img--wide"
      : /instagram-highlights-viewer-timeline\.webp/i.test(src)
        ? "article-img article-img--16x9"
      : "article-img";
  const existing = token.attrGet("class");
  token.attrSet(
    "class",
    existing != null && String(existing).length > 0 ? `${String(existing)} ${roleClass}` : roleClass,
  );

  return defaultImage(tokens, idx, options, env, self);
};

export function slugifyHeading(text: string): string {
  const slug = text
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/['’]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return slug || "section";
}

markdown.renderer.rules.heading_open = (tokens, idx, options, env, self) => {
  const state = (env ?? {}) as { headingIds?: Set<string> };
  const ids = state.headingIds ?? new Set<string>();
  state.headingIds = ids;
  const inline = tokens[idx + 1];
  const text =
    inline?.children
      ?.filter((child) => child.type === "text" || child.type === "code_inline")
      .map((child) => child.content)
      .join("") ??
    inline?.content ??
    "";
  const base = slugifyHeading(text);
  let id = base;
  let n = 2;
  while (ids.has(id)) {
    id = `${base}-${n}`;
    n += 1;
  }
  ids.add(id);
  tokens[idx].attrSet("id", id);
  return self.renderToken(tokens, idx, options);
};

const articleModules = import.meta.glob("../content/articles/*.md", {
  eager: true,
  query: "?raw",
  import: "default",
}) as Record<string, string>;

const blogModules = import.meta.glob("../content/blog/*.md", {
  eager: true,
  query: "?raw",
  import: "default",
}) as Record<string, string>;

function articlePath(slug: string): string | undefined {
  const suffix = `/articles/${slug}.md`;
  return Object.keys(articleModules).find((key) => key.replaceAll("\\", "/").endsWith(suffix));
}

function blogPath(slug: string): string | undefined {
  const suffix = `/blog/${slug}.md`;
  return Object.keys(blogModules).find((key) => key.replaceAll("\\", "/").endsWith(suffix));
}

export function loadArticle(slug: string): string | null {
  const key = articlePath(slug);
  if (!key) return null;
  const source = articleModules[key];
  return typeof source === "string" && source.trim().length > 0 ? source : null;
}

/** Load a blog markdown body by slug (no heading demotion — page owns the H1). */
export function loadBlogMarkdown(slug: string): string | null {
  const key = blogPath(slug);
  if (!key) return null;
  const source = blogModules[key];
  return typeof source === "string" && source.trim().length > 0 ? source : null;
}

/** First-line HTML comment marker — ArticleSection renders nothing for draft articles. */
const DRAFT_MARKER = "<!-- draft -->";

/** True when the file begins with `<!-- draft -->` on its own first line. */
export function isDraftArticle(source: string): boolean {
  if (source.startsWith(`${DRAFT_MARKER}\n`) || source.startsWith(`${DRAFT_MARKER}\r\n`)) {
    return true;
  }
  return source === DRAFT_MARKER;
}

export interface ArticleFaqItem {
  question: string;
  answer: string;
}

/**
 * FAQ convention in article markdown:
 * a heading matching "Frequently Asked Questions", then pairs of
 * a line that is only **Question?** followed by one or more answer lines
 * until the next question, a new heading, or end of file.
 * Parsing the source (not HTML) keeps Q/A pairs stable even when markdown-it
 * joins a bold line and the next paragraph into one <p>.
 */
export function splitArticleFaq(source: string): {
  body: string;
  faqHeading: string | null;
  faqItems: ArticleFaqItem[];
  /** Markdown that follows the FAQ block, such as a closing section. */
  afterFaq: string;
} {
  const lines = source.split(/\r?\n/);
  const faqAt = lines.findIndex((line) =>
    /^#{1,3}\s+frequently asked questions\s*$/i.test(line.trim()),
  );
  if (faqAt === -1) {
    return { body: source, faqHeading: null, faqItems: [], afterFaq: "" };
  }

  const headingMatch = lines[faqAt]?.trim().match(/^#{1,3}\s+(.+?)\s*$/);
  const faqHeading = headingMatch?.[1] ?? "Frequently Asked Questions";
  const body = lines.slice(0, faqAt).join("\n").trimEnd();
  const rest = lines.slice(faqAt + 1);
  const questionRe = /^\*\*(.+?)\*\*\s*$/;
  const faqItems: ArticleFaqItem[] = [];

  let i = 0;
  while (i < rest.length) {
    const line = rest[i] ?? "";
    if (/^#{1,3}\s+/.test(line.trim()) || line.trim() === "---") break;
    const question = line.match(questionRe);
    if (!question) {
      i += 1;
      continue;
    }
    i += 1;
    const answerLines: string[] = [];
    while (i < rest.length) {
      const next = rest[i] ?? "";
      if (questionRe.test(next) || /^#{1,3}\s+/.test(next.trim()) || next.trim() === "---") break;
      answerLines.push(next);
      i += 1;
    }
    const answer = answerLines.join("\n").trim();
    const q = question[1]?.trim() ?? "";
    if (q && answer) faqItems.push({ question: q, answer });
  }

  const afterLines = rest.slice(i);
  if (afterLines[0]?.trim() === "---") afterLines.shift();
  return { body, faqHeading, faqItems, afterFaq: afterLines.join("\n").trim() };
}

export function renderMarkdownFragment(source: string): string {
  return markdown.render(source);
}

/** Shift article headings down one level so the tool page can keep a single h1. */
export function demoteArticleHeadings(html: string): string {
  return html
    .replaceAll("<h5", "<h6")
    .replaceAll("</h5>", "</h6>")
    .replaceAll("<h4", "<h5")
    .replaceAll("</h4>", "</h5>")
    .replaceAll("<h3", "<h4")
    .replaceAll("</h3>", "</h4>")
    .replaceAll("<h2", "<h3")
    .replaceAll("</h2>", "</h3>")
    .replaceAll("<h1", "<h2")
    .replaceAll("</h1>", "</h2>");
}

const TABLE_ROW = /^\s*\|.*\|\s*$/;
const TABLE_SEP_CELL = /^:?-+:?$/;

function splitTableCells(line: string): string[] {
  let inner = line.trim();
  if (inner.startsWith("|")) inner = inner.slice(1);
  if (inner.endsWith("|")) inner = inner.slice(0, -1);
  return inner.split("|").map((cell) => cell.trim());
}

function isSeparatorLine(line: string): boolean {
  const cells = splitTableCells(line);
  return cells.length > 0 && cells.every((cell) => TABLE_SEP_CELL.test(cell.replaceAll(" ", "")));
}

function isTableBlockStart(lines: string[], index: number): boolean {
  const header = lines[index];
  const separator = lines[index + 1];
  return Boolean(header && separator && TABLE_ROW.test(header) && isSeparatorLine(separator));
}

function renderTableHtml(block: string[]): string {
  const [headerLine, , ...bodyLines] = block;
  const headers = splitTableCells(headerLine);
  const rows = bodyLines.filter((line) => TABLE_ROW.test(line)).map(splitTableCells);
  const head = headers
    .map((cell) => `<th scope="col">${markdown.renderInline(cell)}</th>`)
    .join("");
  const body = rows
    .map((cells) => {
      const tds = headers
        .map((_, i) => `<td>${markdown.renderInline(cells[i] ?? "")}</td>`)
        .join("");
      return `<tr>${tds}</tr>`;
    })
    .join("");
  const colsClass =
    headers.length === 2
      ? " article-table-wrap--cols-2"
      : headers.length >= 3
        ? " article-table-wrap--cols-many"
        : "";
  return `<div class="article-table-wrap${colsClass}"><table><thead><tr>${head}</tr></thead><tbody>${body}</tbody></table></div>\n`;
}

const STEP_ROW_OPEN = /^:::step(?:-row)?(?:\s+(phone|wide))?\s*$/i;
const STEP_ROW_CLOSE = /^:::\s*$/;
const STEP_IMAGE_LINE = /^!\[[^\]]*]\([^)]+\)\s*$/;

/**
 * Custom article block (same pre-pass style as GFM tables):
 *
 * :::step phone
 * Left-column guidance text. Markdown inline links OK.
 *
 * ![Alt text](/images/...)
 * :::
 *
 * Renders a 2-column text | screenshot row (stacks on small screens).
 */
function renderStepRowHtml(blockLines: string[], variant: "phone" | "wide"): string {
  const imageIndex = blockLines.findIndex((line) => STEP_IMAGE_LINE.test(line.trim()));
  const textSource =
    imageIndex === -1
      ? blockLines.join("\n").trim()
      : blockLines.slice(0, imageIndex).join("\n").trim();
  const imageSource =
    imageIndex === -1 ? "" : blockLines.slice(imageIndex).join("\n").trim();

  const textHtml = textSource
    ? markdown.render(textSource).trim()
    : "";
  const imageHtml = imageSource
    ? markdown.render(imageSource).trim()
    : "";

  const variantClass =
    variant === "phone" ? " article-step-row--phone" : " article-step-row--wide";

  return (
    `<div class="article-step-row${variantClass}">` +
    `<div class="article-step-text">${textHtml}</div>` +
    `<div class="article-step-media">${imageHtml}</div>` +
    `</div>\n`
  );
}

/** Render markdown, turning GFM tables + :::step rows into HTML without enabling raw HTML. */
function renderMarkdownWithTables(source: string): string {
  const lines = source.split(/\r?\n/);
  const htmlParts: string[] = [];
  const env = { headingIds: new Set<string>() };
  let markdownBuffer: string[] = [];
  let i = 0;

  const flushMarkdown = () => {
    if (markdownBuffer.length === 0) return;
    htmlParts.push(markdown.render(markdownBuffer.join("\n"), env as Record<string, unknown>));
    markdownBuffer = [];
  };

  while (i < lines.length) {
    const stepOpen = (lines[i] ?? "").match(STEP_ROW_OPEN);
    if (stepOpen) {
      flushMarkdown();
      const variant = (stepOpen[1]?.toLowerCase() === "wide" ? "wide" : "phone") as
        | "phone"
        | "wide";
      i += 1;
      const block: string[] = [];
      while (i < lines.length && !STEP_ROW_CLOSE.test(lines[i] ?? "")) {
        block.push(lines[i] ?? "");
        i += 1;
      }
      if (i < lines.length && STEP_ROW_CLOSE.test(lines[i] ?? "")) i += 1;
      htmlParts.push(renderStepRowHtml(block, variant));
      continue;
    }
    if (isTableBlockStart(lines, i)) {
      flushMarkdown();
      const block = [lines[i], lines[i + 1]];
      i += 2;
      while (i < lines.length && TABLE_ROW.test(lines[i] ?? "")) {
        block.push(lines[i] ?? "");
        i += 1;
      }
      htmlParts.push(renderTableHtml(block));
      continue;
    }
    markdownBuffer.push(lines[i] ?? "");
    i += 1;
  }
  flushMarkdown();
  return htmlParts.join("");
}

export function wrapArticleTables(html: string): string {
  return html.replace(/<table[\s\S]*?<\/table>/gi, (table, offset: number) => {
    // Already wrapped (with optional cols modifier class).
    const lookback = html.slice(Math.max(0, offset - 80), offset);
    if (/article-table-wrap[^"]*"\s*>\s*$/.test(lookback)) return table;

    const headerCells = (table.match(/<th\b/gi) ?? []).length;
    const colsClass =
      headerCells === 2
        ? " article-table-wrap--cols-2"
        : headerCells >= 3
          ? " article-table-wrap--cols-many"
          : "";
    return `<div class="article-table-wrap${colsClass}">${table}</div>`;
  });
}

/**
 * Wrap article body sections as HomePage how-it-works step cards:
 * - Card chrome: rounded-2xl border border-border/80 bg-card/90 shadow-sm p-6
 * - Step number: font-display text-4xl font-extrabold text-primary/40
 *
 * Heading rules (works with or without a separate article title):
 * 1. First <h2> that contains nested h3–h6 (e.g. homepage title + step h4s)
 *    stays outside cards — that is the document title block.
 * 2. First <h2> with only paragraphs (lead body section, no nested headings)
 *    gets a card with NO step number.
 * 3. Any later <h2> also gets an unnumbered card.
 * 4. <h3> sections get numbered cards (1, 2, 3…) when numberH3Steps is true
 *    (tool articles). Blog posts keep the same card chrome without step numbers.
 * Nested deeper headings stay inside their part (we only split on h2/h3).
 */
export const ARTICLE_SECTION_CARD_CLASSES =
  "article-section-card rounded-2xl border border-border/80 bg-card/90 text-foreground shadow-sm p-6";

export const ARTICLE_SECTION_STEP_NUMBER_CLASSES =
  "article-section-step-number font-display text-4xl font-extrabold text-primary/40";

function h2PartHasNestedHeading(part: string): boolean {
  return /<\/h2\b[^>]*>[\s\S]*<h[3-6]\b/i.test(part);
}

export function wrapArticleSectionCards(
  html: string,
  options?: { numberH3Steps?: boolean },
): string {
  const numberH3Steps = options?.numberH3Steps !== false;
  const rawParts = html.split(/(?=<h[23]\b)/i);
  if (rawParts.length <= 1) return html;
  // A heading-only h2 (immediately followed by h3 subsections) shares one
  // card with its subsections instead of rendering as an empty card.
  const parts: string[] = [];
  for (let i = 0; i < rawParts.length; i += 1) {
    const part = rawParts[i]!;
    if (/^\s*<h2\b[^>]*>[\s\S]*?<\/h2>\s*$/i.test(part)) {
      let merged = part;
      while (i + 1 < rawParts.length && /^\s*<h3\b/i.test(rawParts[i + 1]!)) {
        i += 1;
        merged += rawParts[i];
      }
      parts.push(merged);
    } else {
      parts.push(part);
    }
  }
  let step = 0;
  let sawFirstH2 = false;
  return parts
    .map((part) => {
      const match = part.trimStart().match(/^<h([23])\b/i);
      if (!match) return part;
      const level = Number(match[1]) as 2 | 3;

      if (level === 2) {
        if (!sawFirstH2) {
          sawFirstH2 = true;
          // Title block with nested subheads (homepage) — leave outside cards.
          if (h2PartHasNestedHeading(part)) return part;
        }
        // Lead or later body h2: card chrome, no step number. Merged
        // subsections keep their step numbers inside the shared card.
        const inner = numberH3Steps
          ? part.replace(/<h3\b/gi, () => {
              step += 1;
              return `<span class="${ARTICLE_SECTION_STEP_NUMBER_CLASSES}" aria-hidden="true">${String(step)}</span><h3`;
            })
          : part;
        return `<div class="${ARTICLE_SECTION_CARD_CLASSES}">${inner}</div>`;
      }

      if (!numberH3Steps) {
        return `<div class="${ARTICLE_SECTION_CARD_CLASSES}">${part}</div>`;
      }

      step += 1;
      const number = `<span class="${ARTICLE_SECTION_STEP_NUMBER_CLASSES}" aria-hidden="true">${String(step)}</span>`;
      return `<div class="${ARTICLE_SECTION_CARD_CLASSES}">${number}${part}</div>`;
    })
    .join("");
}

export function renderArticleHtml(source: string): string {
  return wrapArticleSectionCards(
    wrapArticleTables(demoteArticleHeadings(renderMarkdownWithTables(source))),
  );
}

/** Homepage-style plain article: no section cards or decorative step numbers. */
export function renderPlainArticleHtml(
  source: string,
  options?: { preserveHeadingLevels?: boolean },
): string {
  const html = renderMarkdownWithTables(source);
  return wrapArticleTables(options?.preserveHeadingLevels ? html : demoteArticleHeadings(html));
}

/** Blog bodies already use ##/### under a page-level H1 — do not demote headings. */
export function renderBlogHtml(source: string): string {
  return wrapArticleSectionCards(wrapArticleTables(renderMarkdownWithTables(source)), {
    numberH3Steps: false,
  });
}
