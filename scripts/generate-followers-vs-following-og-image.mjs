/**
 * Generate the followers-vs-following-instagram blog featured WebP.
 * Output: public/images/followers-vs-following-instagram-featured.webp (1280×720)
 *
 * Blog posts use 16:9 (same as recent-followers), not the 1280×850 tool OG size.
 * Playwright CDP Page.captureScreenshot (format: webp).
 */
import { mkdirSync, writeFileSync, statSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "@playwright/test";

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = join(__dirname, "..");
const outDir = join(root, "public", "images");
const WIDTH = 1280;
const HEIGHT = 720;

/** Lucide Shield path (matches SiteHeader brand mark). */
const SHIELD_PATH =
  "M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z";

function buildHtml() {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@500;600&family=Plus+Jakarta+Sans:wght@700;800&display=swap" rel="stylesheet" />
  <style>
    :root {
      --color-background: #fafafa;
      --color-foreground: #0f172a;
      --color-muted: #64748b;
      --color-border: #e2e8f0;
      --color-card: #ffffff;
      --color-primary: #4f46e5;
      --color-primary-foreground: #ffffff;
    }
    * { box-sizing: border-box; margin: 0; padding: 0; }
    html, body {
      width: ${WIDTH}px;
      height: ${HEIGHT}px;
      overflow: hidden;
      font-family: var(--font-sans);
      color: var(--color-foreground);
      -webkit-font-smoothing: antialiased;
    }
    .frame {
      width: ${WIDTH}px;
      height: ${HEIGHT}px;
      position: relative;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 48px 56px;
      background:
        radial-gradient(ellipse 80% 50% at 50% -20%, rgb(99 102 241 / 0.25), transparent),
        radial-gradient(ellipse 60% 40% at 100% 0%, rgb(168 85 247 / 0.15), transparent),
        radial-gradient(ellipse 50% 30% at 0% 50%, rgb(59 130 246 / 0.12), transparent),
        var(--color-background);
    }
    .blob {
      position: absolute;
      pointer-events: none;
      border-radius: 9999px;
      filter: blur(64px);
      background: rgb(79 70 229 / 0.2);
      width: 380px;
      height: 380px;
      right: -60px;
      top: 40px;
    }
    .card {
      position: relative;
      z-index: 1;
      width: 100%;
      display: grid;
      grid-template-columns: 1.25fr 0.75fr;
      align-items: center;
      gap: 40px;
      background: color-mix(in srgb, var(--color-card) 92%, transparent);
      border: 1px solid var(--color-border);
      border-radius: 28px;
      box-shadow: 0 25px 50px -12px rgb(15 23 42 / 0.12);
      padding: 56px 52px;
    }
    .brand {
      display: inline-flex;
      align-items: center;
      gap: 12px;
      font-family: var(--font-display);
      font-weight: 700;
      font-size: 22px;
      margin-bottom: 22px;
      color: var(--color-foreground);
    }
    .brand-mark {
      display: flex;
      align-items: center;
      justify-content: center;
      width: 36px;
      height: 36px;
      border-radius: 10px;
      background: var(--color-primary);
      color: var(--color-primary-foreground);
    }
    .brand-mark svg { width: 20px; height: 20px; }
    h1 {
      font-family: var(--font-display);
      font-weight: 800;
      font-size: 48px;
      line-height: 1.12;
      letter-spacing: -0.03em;
      max-width: 16ch;
    }
    .tagline {
      margin-top: 20px;
      font-size: 24px;
      font-weight: 500;
      color: var(--color-muted);
      line-height: 1.35;
    }
    .motif {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 14px;
    }
    .counter {
      width: 148px;
      border-radius: 20px;
      border: 1px solid var(--color-border);
      background: #fff;
      padding: 18px 14px 16px;
      text-align: center;
      box-shadow: 0 8px 20px rgb(15 23 42 / 0.06);
    }
    .counter span {
      display: block;
      font-size: 13px;
      font-weight: 600;
      letter-spacing: 0.06em;
      text-transform: uppercase;
      color: var(--color-muted);
    }
    .counter strong {
      display: block;
      margin-top: 8px;
      font-family: var(--font-display);
      font-size: 40px;
      font-weight: 800;
      letter-spacing: -0.03em;
      color: var(--color-primary);
    }
    .divide {
      font-family: var(--font-display);
      font-size: 36px;
      font-weight: 700;
      color: #94a3b8;
    }
  </style>
</head>
<body>
  <div class="frame">
    <div class="blob" aria-hidden="true"></div>
    <div class="card">
      <div>
        <div class="brand">
          <span class="brand-mark" aria-hidden="true">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.25" stroke-linecap="round" stroke-linejoin="round">
              <path d="${SHIELD_PATH}" />
            </svg>
          </span>
          Unfollow Tracker
        </div>
        <h1>Followers vs Following on Instagram</h1>
        <p class="tagline">Ratio and meaning explained</p>
      </div>
      <div class="motif" aria-hidden="true">
        <div class="counter"><span>Followers</span><strong>2</strong></div>
        <div class="divide">/</div>
        <div class="counter"><span>Following</span><strong>3</strong></div>
      </div>
    </div>
  </div>
</body>
</html>`;
}

async function main() {
  mkdirSync(outDir, { recursive: true });
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage();
  try {
    await page.setViewportSize({ width: WIDTH, height: HEIGHT });
    await page.setContent(buildHtml(), { waitUntil: "networkidle" });
    await page.evaluate(async () => {
      if (document.fonts?.ready) await document.fonts.ready;
    });
    await page.waitForTimeout(150);
    const client = await page.context().newCDPSession(page);
    const { data } = await client.send("Page.captureScreenshot", {
      format: "webp",
      quality: 82,
      fromSurface: true,
      clip: { x: 0, y: 0, width: WIDTH, height: HEIGHT, scale: 1 },
    });
    const dest = join(outDir, "followers-vs-following-instagram-featured.webp");
    writeFileSync(dest, Buffer.from(data, "base64"));
    const size = statSync(dest).size;
    if (size < 1000) throw new Error(`Generated file looks empty (${size}B)`);
    if (size > 100_000) throw new Error(`Featured image over 100KB (${size}B)`);
    console.log(`Wrote ${dest} (${size} bytes, ${WIDTH}×${HEIGHT})`);
  } finally {
    await browser.close();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
