/**
 * Capture the Instagram demo result cards for the followers vs following post.
 * Output: public/images/analyze-demo-result-cards.webp
 */
import { writeFileSync, statSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "@playwright/test";

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = join(__dirname, "..");
const dest = join(root, "public", "images", "analyze-demo-result-cards.webp");
const BASE = process.env.ANALYZE_SHOT_BASE ?? "http://127.0.0.1:4173";

async function main() {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  try {
    await page.goto(`${BASE}/`, { waitUntil: "networkidle", timeout: 60_000 });
    await page.getByRole("button", { name: /Try demo/i }).click();
    await page.waitForURL(/\/analyze/, { timeout: 30_000 });
    await page.getByRole("tab", { name: /Mutuals \(1\)/ }).waitFor({ timeout: 60_000 });
    await page.waitForFunction(() => {
      const values = [...document.querySelectorAll("section .grid p")].map((node) =>
        (node.textContent || "").replace(/\s+/g, " ").trim(),
      );
      return values.includes("33.3%");
    }, { timeout: 15_000 });
    await page.waitForTimeout(700);

    const cards = page.locator("section .grid").first();
    const tabs = page.getByRole("tablist").first();
    const cardsBox = await cards.boundingBox();
    const tabsBox = await tabs.boundingBox();
    if (!cardsBox || !tabsBox) throw new Error("Demo result cards were not found");

    const x = Math.max(0, Math.floor(Math.min(cardsBox.x, tabsBox.x)) - 8);
    const y = Math.max(0, Math.floor(cardsBox.y) - 8);
    const right = Math.ceil(Math.max(cardsBox.x + cardsBox.width, tabsBox.x + tabsBox.width)) + 8;
    const bottom = Math.ceil(tabsBox.y + tabsBox.height) + 8;
    const client = await page.context().newCDPSession(page);
    const { data } = await client.send("Page.captureScreenshot", {
      format: "webp",
      quality: 72,
      fromSurface: true,
      clip: {
        x,
        y,
        width: Math.min(1280 - x, right - x),
        height: bottom - y,
        scale: 1,
      },
    });
    writeFileSync(dest, Buffer.from(data, "base64"));
    const size = statSync(dest).size;
    if (size < 1000) throw new Error(`Screenshot too small (${size}B)`);
    if (size > 100_000) throw new Error(`Screenshot over 100KB (${size}B)`);
    console.log(`Wrote ${dest} (${size} bytes)`);
  } finally {
    await browser.close();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
