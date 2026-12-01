/**
 * Generate Instagram Engagement Rate Calculator OG / featured WebP images via Playwright.
 * Outputs:
 *   public/images/instagram-engagement-rate-calculator-featured.webp      (1280×850)
 *   public/images/instagram-engagement-rate-calculator-featured-800.webp  (800×531)
 *
 * Uses Chromium CDP Page.captureScreenshot (format: webp) — no sharp required.
 * Design tokens match globals.css (mesh-bg, primary #4f46e5, Plus Jakarta / Inter).
 */
import { mkdirSync, writeFileSync, statSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "@playwright/test";

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = join(__dirname, "..");
const outDir = join(root, "public", "images");
const FULL_W = 1280;
const FULL_H = 850;
const SMALL_W = 800;
const SMALL_H = 531;

/** Lucide Shield path (matches SiteHeader brand mark). */
const SHIELD_PATH =
  "M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z";

/** Exact reference-range rows from the live calculator / article (all five). */
const REFERENCE_ROWS = [
  ["Nano", "Under 10K", "4–7%"],
  ["Micro", "10K–100K", "2–4.5%"],
  ["Mid-tier", "100K–500K", "1.5–3%"],
  ["Macro", "500K–1M", "1.2–2%"],
  ["Mega", "1M+", "0.8–1.5%"],
];

function buildHtml(width, height) {
  const rowsHtml = REFERENCE_ROWS.map(
    ([tier, followers, range]) =>
      `<tr><td>${tier}</td><td>${followers}</td><td>${range}</td></tr>`,
  ).join("");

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
      --color-accent: #818cf8;
      --font-sans: "Inter", ui-sans-serif, system-ui, sans-serif;
      --font-display: "Plus Jakarta Sans", var(--font-sans);
    }
    * { box-sizing: border-box; margin: 0; padding: 0; }
    html, body {
      width: ${width}px;
      height: ${height}px;
      overflow: hidden;
      font-family: var(--font-sans);
      color: var(--color-foreground);
      -webkit-font-smoothing: antialiased;
    }
    .frame {
      width: ${width}px;
      height: ${height}px;
      position: relative;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: ${Math.round(height * 0.055)}px ${Math.round(width * 0.045)}px;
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
      width: ${Math.round(width * 0.32)}px;
      height: ${Math.round(width * 0.32)}px;
      right: -${Math.round(width * 0.06)}px;
      top: ${Math.round(height * 0.06)}px;
    }
    .card {
      position: relative;
      z-index: 1;
      width: 100%;
      max-width: ${Math.round(width * 0.94)}px;
      display: grid;
      grid-template-columns: 1.05fr 0.95fr;
      align-items: stretch;
      gap: ${Math.round(width * 0.035)}px;
      background: color-mix(in srgb, var(--color-card) 92%, transparent);
      border: 1px solid var(--color-border);
      border-radius: ${Math.round(width * 0.024)}px;
      box-shadow: 0 25px 50px -12px rgb(15 23 42 / 0.12);
      padding: ${Math.round(height * 0.07)}px ${Math.round(width * 0.04)}px;
    }
    .brand {
      display: inline-flex;
      align-items: center;
      gap: ${Math.round(width * 0.01)}px;
      font-family: var(--font-display);
      font-weight: 700;
      font-size: ${Math.round(width * 0.018)}px;
      margin-bottom: ${Math.round(height * 0.028)}px;
      color: var(--color-foreground);
    }
    .brand-mark {
      display: flex;
      align-items: center;
      justify-content: center;
      width: ${Math.round(width * 0.03)}px;
      height: ${Math.round(width * 0.03)}px;
      border-radius: ${Math.round(width * 0.008)}px;
      background: var(--color-primary);
      color: var(--color-primary-foreground);
    }
    .brand-mark svg {
      width: ${Math.round(width * 0.017)}px;
      height: ${Math.round(width * 0.017)}px;
    }
    h1 {
      font-family: var(--font-display);
      font-weight: 800;
      font-size: ${Math.round(width * 0.038)}px;
      line-height: 1.12;
      letter-spacing: -0.03em;
      max-width: 16ch;
    }
    .tagline {
      margin-top: ${Math.round(height * 0.025)}px;
      font-size: ${Math.round(width * 0.018)}px;
      font-weight: 500;
      color: var(--color-muted);
      line-height: 1.35;
      max-width: 32ch;
    }
    .formula {
      margin-top: ${Math.round(height * 0.03)}px;
      font-family: var(--font-display);
      font-weight: 700;
      font-size: ${Math.round(width * 0.017)}px;
      color: var(--color-foreground);
      letter-spacing: -0.01em;
    }
    .pill {
      margin-top: ${Math.round(height * 0.028)}px;
      display: inline-flex;
      align-items: center;
      border: 1px solid rgb(79 70 229 / 0.3);
      background: rgb(79 70 229 / 0.1);
      color: var(--color-primary);
      font-size: ${Math.round(width * 0.014)}px;
      font-weight: 600;
      padding: ${Math.round(height * 0.01)}px ${Math.round(width * 0.015)}px;
      border-radius: 9999px;
    }
    .panel {
      display: flex;
      flex-direction: column;
      gap: ${Math.round(height * 0.022)}px;
      justify-content: center;
    }
    .result {
      border: 1px solid rgb(79 70 229 / 0.2);
      background: linear-gradient(135deg, rgb(79 70 229 / 0.1), rgb(129 140 248 / 0.16));
      border-radius: ${Math.round(width * 0.016)}px;
      padding: ${Math.round(height * 0.028)}px ${Math.round(width * 0.025)}px;
    }
    .result-label {
      font-size: ${Math.round(width * 0.013)}px;
      font-weight: 600;
      color: var(--color-muted);
      text-transform: uppercase;
      letter-spacing: 0.04em;
    }
    .result-value {
      margin-top: ${Math.round(height * 0.008)}px;
      font-family: var(--font-display);
      font-weight: 800;
      font-size: ${Math.round(width * 0.072)}px;
      line-height: 1;
      letter-spacing: -0.04em;
      background: linear-gradient(90deg, var(--color-primary), #a78bfa);
      -webkit-background-clip: text;
      background-clip: text;
      color: transparent;
    }
    .result-note {
      margin-top: ${Math.round(height * 0.012)}px;
      font-size: ${Math.round(width * 0.013)}px;
      color: var(--color-muted);
      font-weight: 500;
    }
    .median {
      display: flex;
      align-items: baseline;
      justify-content: space-between;
      gap: ${Math.round(width * 0.02)}px;
      border: 1px solid var(--color-border);
      background: var(--color-card);
      border-radius: ${Math.round(width * 0.012)}px;
      padding: ${Math.round(height * 0.016)}px ${Math.round(width * 0.018)}px;
    }
    .median-label {
      font-size: ${Math.round(width * 0.0135)}px;
      font-weight: 600;
      color: var(--color-muted);
    }
    .median-value {
      font-family: var(--font-display);
      font-weight: 800;
      font-size: ${Math.round(width * 0.024)}px;
      color: var(--color-foreground);
    }
    .ranges {
      border: 1px solid var(--color-border);
      border-radius: ${Math.round(width * 0.012)}px;
      overflow: hidden;
      background: var(--color-card);
    }
    .ranges-title {
      font-size: ${Math.round(width * 0.013)}px;
      font-weight: 700;
      color: var(--color-muted);
      text-transform: uppercase;
      letter-spacing: 0.04em;
      padding: ${Math.round(height * 0.012)}px ${Math.round(width * 0.016)}px;
      border-bottom: 1px solid var(--color-border);
      background: rgb(241 245 249 / 0.7);
    }
    table {
      width: 100%;
      border-collapse: collapse;
      font-size: ${Math.round(width * 0.0135)}px;
    }
    th, td {
      text-align: left;
      padding: ${Math.round(height * 0.01)}px ${Math.round(width * 0.014)}px;
      border-bottom: 1px solid var(--color-border);
    }
    tr:last-child td { border-bottom: none; }
    th {
      font-size: ${Math.round(width * 0.0115)}px;
      font-weight: 600;
      color: var(--color-muted);
      text-transform: uppercase;
      letter-spacing: 0.03em;
    }
    td:first-child { font-weight: 700; }
    td:last-child {
      font-family: var(--font-display);
      font-weight: 800;
      color: var(--color-primary);
      text-align: right;
    }
    td:nth-child(2) { color: var(--color-muted); }
  </style>
</head>
<body>
  <div class="frame" id="og">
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
        <h1>Instagram Engagement Rate Calculator</h1>
        <p class="tagline">Free formula + 2026 benchmarks — no login</p>
        <p class="formula">(Likes + Comments) ÷ Followers × 100</p>
        <p class="pill">Free · No login · In-browser</p>
      </div>
      <div class="panel">
        <div class="result">
          <div class="result-label">Worked example</div>
          <div class="result-value">2.60%</div>
          <p class="result-note">(300 + 12) ÷ 12,000 × 100</p>
        </div>
        <div class="median">
          <span class="median-label">All-industry measured median</span>
          <span class="median-value">0.30%</span>
        </div>
        <div class="ranges">
          <div class="ranges-title">Reference range</div>
          <table>
            <thead>
              <tr><th>Account size</th><th>Followers</th><th>Range</th></tr>
            </thead>
            <tbody>
              ${rowsHtml}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  </div>
</body>
</html>`;
}

async function captureWebp(page, width, height) {
  await page.setViewportSize({ width, height });
  await page.setContent(buildHtml(width, height), { waitUntil: "networkidle" });
  await page.evaluate(async () => {
    if (document.fonts?.ready) await document.fonts.ready;
  });
  await page.waitForTimeout(150);

  const client = await page.context().newCDPSession(page);
  const { data } = await client.send("Page.captureScreenshot", {
    format: "webp",
    quality: 90,
    fromSurface: true,
    clip: { x: 0, y: 0, width, height, scale: 1 },
  });
  return Buffer.from(data, "base64");
}

async function main() {
  mkdirSync(outDir, { recursive: true });
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage();

  try {
    const fullPath = join(outDir, "instagram-engagement-rate-calculator-featured.webp");
    const smallPath = join(outDir, "instagram-engagement-rate-calculator-featured-800.webp");

    const fullBuf = await captureWebp(page, FULL_W, FULL_H);
    writeFileSync(fullPath, fullBuf);

    const smallBuf = await captureWebp(page, SMALL_W, SMALL_H);
    writeFileSync(smallPath, smallBuf);

    const fullStat = statSync(fullPath);
    const smallStat = statSync(smallPath);
    if (fullStat.size < 1000 || smallStat.size < 500) {
      throw new Error(`Generated files look empty (full=${fullStat.size}B, small=${smallStat.size}B)`);
    }
    if (fullStat.size > 150_000 || smallStat.size > 150_000) {
      console.warn(`Warning: file(s) over 150KB (full=${fullStat.size}, small=${smallStat.size})`);
    }

    console.log(`Wrote ${fullPath} (${fullStat.size} bytes, ${FULL_W}×${FULL_H})`);
    console.log(`Wrote ${smallPath} (${smallStat.size} bytes, ${SMALL_W}×${SMALL_H})`);
  } finally {
    await browser.close();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
