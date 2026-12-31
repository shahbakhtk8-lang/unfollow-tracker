/**
 * After vite build + meta prerender, crawl public routes with Playwright and
 * write the fully rendered DOM into each route's index.html so crawlers see
 * real headings/paragraphs/FAQ text without executing JavaScript.
 *
 * On Cloudflare Pages (and other CI), installs Chromium and launches with
 * --no-sandbox. If the browser cannot start, falls back to injecting static
 * SEO markup into #root so the deploy still ships indexable HTML.
 *
 * React still mounts with createRoot (client SPA) — interactive behavior
 * (ZIP upload, demos, etc.) is unchanged after JS loads.
 */
import { execSync } from "node:child_process";
import { createServer } from "node:http";
import { readFileSync, writeFileSync, existsSync, statSync, readdirSync } from "node:fs";
import { join, extname } from "node:path";

const dist = join(process.cwd(), "dist");
const PORT = Number(process.env.PRERENDER_PORT || 4179);
const BASE = `http://127.0.0.1:${PORT}`;
const IS_CI = Boolean(process.env.CF_PAGES || process.env.CI);

/** Routes that must ship with real body text in the HTML source. */
const ROUTES = [
  {
    path: "/",
    waitFor: "Unfollow Tracker",
    h1: "Unfollow Tracker",
    lead:
      "This free Unfollow Tracker shows who doesn't follow you back on Instagram. You upload the ZIP file from your own data export. The tool reads it inside your browser and never asks for your Instagram password.",
    faqs: [
      {
        q: "Can I see who unfollowed me with one Instagram export?",
        a: "No. One export shows only your current lists. You can see who doesn't follow you back but that is not proof of an unfollow. You need a second export or a saved snapshot to compare.",
      },
      {
        q: "Is an unfollow tracker safe without login?",
        a: "A no-login tracker avoids the risk of giving it your password. You should still check how it handles your file. This tool analyzes your ZIP in your browser. It cannot guarantee complete account safety.",
      },
      {
        q: "Why are my followers files missing from the ZIP?",
        a: "The export may not include Followers and following. It is also possible that you picked the wrong profile or downloaded an older file. Create a new export and check each setting. Then upload the whole ZIP again.",
      },
      {
        q: "Should I download Instagram data in JSON or HTML format?",
        a: "Both formats work with this tool when they are inside the ZIP. JSON is a structured data format that software reads easily. HTML is easier to open and read in a browser. Choose HTML if you also want to look through the files yourself.",
      },
      {
        q: "Does a missing username always mean someone unfollowed me?",
        a: "No. The person may have changed their username. Their account may also be unavailable or your export may be incomplete. Check the profile on Instagram if you can find it.",
      },
      {
        q: "Can I see the exact date someone unfollowed me?",
        a: "No. The comparison only shows that a name is missing from the newer list. If the person did unfollow you, it happened between your two records. Regular exports can make that period shorter.",
      },
    ],
  },
  {
    path: "/blog",
    waitFor: "Blog",
    h1: "Blog",
    lead: "Guides on Instagram exports, recent followers, and private unfollow checks.",
  },
  {
    path: "/pending-requests",
    waitFor: "Pending Follow Requests",
    h1: "See Pending Follow Requests on Instagram",
    lead: "You can see pending follow requests on Instagram with your official data export. Upload it to see which requests you sent were still waiting including ones from years ago. Everything runs on your device.",
  },
  {
    path: "/analyze",
    waitFor: "Analyze",
    h1: "Analyze your export",
    lead: "Upload your Instagram ZIP file containing JSON or HTML data to list accounts that do not follow you back. Compare two exports to see who left. Processing stays in your browser.",
  },
  {
    path: "/instagram-grid-maker",
    waitFor: "Instagram Grid Maker",
    h1: "Instagram Grid Maker",
    lead: "Free Instagram grid maker that splits one photo into profile grid tiles or carousel slides. Preview the 3:4 crop and download with no login or upload.",
  },
  {
    path: "/threads-unfollow-tracker",
    waitFor: "Threads Unfollow Tracker",
    h1: "Threads Unfollow Tracker (2026)",
    lead: "Upload your official Threads data export. One ZIP shows who doesn't follow back; two exports show who left. Everything runs in your browser.",
  },
  {
    path: "/blog/can-people-see-if-you-view-their-highlights-on-instagram",
    waitFor: "Can People See If You View Their Highlights",
    h1: "Can People See If You View Their Highlights on Instagram?",
    lead: "Can people see if you view their highlights on Instagram? They may be able to, especially when the story inside the Highlight is new.",
  },
  {
    path: "/blog/how-to-hide-following-list-on-instagram",
    waitFor: "Hide Your Following List",
    h1: "How to Hide Your Following List on Instagram",
    lead: "Wondering how to hide your following list on Instagram? There is no single privacy switch that makes the whole list disappear.",
  },
  {
    path: "/guide",
    waitFor: "How to Download Instagram Data for Followers and Following",
    h1: "How to Download Instagram Data for Followers and Following",
    lead: "Here is how to download Instagram data for your followers and following lists.",
  },
  {
    path: "/privacy",
    waitFor: "Privacy Policy",
    h1: "Privacy Policy",
    lead: "ZIP analysis stays in the browser. Optional snapshots stay on this device.",
  },
  {
    path: "/terms",
    waitFor: "Terms of Use",
    h1: "Terms of Use",
    lead: "Rules for using IGUnfollowed export tools. Results depend on your official Instagram file.",
  },
  {
    path: "/about",
    waitFor: "About",
    h1: "About Unfollow Tracker",
    lead: "Independent tools that read official Instagram exports in your browser without an Instagram password.",
  },
  {
    path: "/disclaimer",
    waitFor: "Disclaimer",
    h1: "Disclaimer",
    lead: "IGUnfollowed is not affiliated with Meta or Instagram. Results come from the file you provide.",
  },
  {
    path: "/contact",
    waitFor: "Contact",
    h1: "Contact Us",
    lead: "Email postmaster@igunfollowed.com for questions or bug reports.",
  },
  {
    path: "/blog/see-sent-follow-requests-instagram",
    waitFor: "Sent Follow Requests",
    h1: "How to See Sent Follow Requests on Instagram",
    lead: "Learn how to see sent follow requests on Instagram using your phone or computer. Check pending requests and cancel them without sharing your password.",
  },
  {
    path: "/blog/ghost-followers-instagram",
    waitFor: "Ghost Followers",
    h1: "Ghost Followers on Instagram: How to Find and Remove Them",
    lead: "Learn what ghost followers on Instagram are and how to find inactive or fake accounts. Remove unwanted followers safely without sharing your password.",
  },
  {
    path: "/blog/does-instagram-notify-when-you-unfollow",
    waitFor: "Unfollow Someone",
    h1: "Does Instagram Notify When You Unfollow Someone? (2026)",
    lead: "Does Instagram notify when you unfollow someone? See what Instagram says about unfollow and mute and block and remove follower in one table.",
  },
  {
    path: "/blog/followers-vs-following-instagram",
    waitFor: "Ratio and Meaning",
    h1: "Followers vs Following on Instagram: Ratio and Meaning (2026)",
    lead: "Learn what followers vs following means on Instagram and how to work out your ratio. See the real lists behind the numbers free with no password.",
  },
  {
    path: "/blog/app-to-monitor-instagram-followers",
    waitFor: "Do You Need One",
    h1: "App to Monitor Instagram Followers: Do You Need One? (2026)",
    lead: "Do you need an app to monitor Instagram followers? See how trackers work and how to check unfollowers online for free with no password.",
  },
  {
    path: "/blog/who-doesnt-follow-back-instagram",
    waitFor: "Who Doesn't Follow Me Back",
    h1: "Who Doesn't Follow Me Back on Instagram? (No App Needed)",
    lead: "See who doesn't follow you back on Instagram without any app. Check one profile instantly or compare your export for free with no login required.",
  },
  {
    path: "/blog/recent-followers",
    waitFor: "Recent Followers",
    h1: "How to See Recent Followers on Instagram",
    lead: "See who recently followed you on Instagram for free. Sort by follow date, compare snapshots, and check your official export — no login, 100% private.",
  },
  {
    path: "/instagram-font-generator",
    waitFor: "Instagram Bio Fonts with 59 Styles",
    h1: "Instagram Bio Fonts with 59 Styles plus Plain to Copy and Paste",
    lead: "Instagram bio fonts are styled Unicode characters you can copy and paste into your profile.",
  },
  {
    path: "/instagram-engagement-rate-calculator",
    waitFor: "Instagram Engagement Rate Calculator",
    h1: "Instagram Engagement Rate Calculator",
    lead: "Enter followers, likes, and comments to calculate engagement rate by followers or by reach — free, in your browser.",
  },
];

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".woff": "font/woff",
  ".woff2": "font/woff2",
  ".map": "application/json",
  ".ico": "image/x-icon",
  ".txt": "text/plain; charset=utf-8",
  ".xml": "application/xml",
  ".webmanifest": "application/manifest+json",
};

function escapeHtml(value) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function resolveFile(urlPath) {
  const clean = decodeURIComponent(urlPath.split("?")[0] || "/");
  const candidates = [];
  if (clean === "/") {
    candidates.push(join(dist, "index.html"));
  } else {
    const rel = clean.replace(/^\//, "").replace(/\/$/, "");
    candidates.push(join(dist, rel));
    candidates.push(join(dist, rel, "index.html"));
    candidates.push(join(dist, `${rel}.html`));
  }
  for (const file of candidates) {
    if (existsSync(file) && statSync(file).isFile()) return file;
  }
  return join(dist, "index.html");
}

function startServer() {
  const server = createServer((req, res) => {
    const urlPath = new URL(req.url || "/", BASE).pathname;
    const file = resolveFile(urlPath);
    try {
      const body = readFileSync(file);
      const type = MIME[extname(file).toLowerCase()] || "application/octet-stream";
      res.writeHead(200, { "Content-Type": type, "Cache-Control": "no-store" });
      res.end(body);
    } catch {
      res.writeHead(404);
      res.end("Not found");
    }
  });
  return new Promise((resolve, reject) => {
    server.once("error", reject);
    server.listen(PORT, "127.0.0.1", () => resolve(server));
  });
}

function outFileFor(routePath) {
  if (routePath === "/") return join(dist, "index.html");
  return join(dist, routePath.replace(/^\//, ""), "index.html");
}

function staticRootHtml(route) {
  const faqs = (route.faqs || [])
    .map(
      (item) =>
        `<section><h3>${escapeHtml(item.q)}</h3><p>${escapeHtml(item.a)}</p></section>`,
    )
    .join("");
  const faqBlock = faqs
    ? `<section><h2>Frequently Asked Questions</h2>${faqs}</section>`
    : "";
  return `<div id="root"><main><h1>${escapeHtml(route.h1)}</h1><p>${escapeHtml(route.lead)}</p>${faqBlock}</main></div>`;
}

function injectStaticRoute(route) {
  const file = outFileFor(route.path);
  if (!existsSync(file)) {
    throw new Error(`prerender-spa: missing ${file}`);
  }
  let html = readFileSync(file, "utf8");
  html = html.replace(/<noscript><h1>[\s\S]*?<\/noscript>\s*/g, "");
  if (!html.includes('<div id="root"')) {
    throw new Error(`prerender-spa: ${route.path} has no #root`);
  }
  html = html.replace(/<div id="root"[\s\S]*?<\/div>/, staticRootHtml(route));
  // If #root was empty self-closing style already replaced; also handle empty div.
  if (html.includes('<div id="root"></div>')) {
    html = html.replace('<div id="root"></div>', staticRootHtml(route));
  }
  writeFileSync(file, html);
  console.log(`prerender-spa: static ${route.path} → ${file.replace(process.cwd(), ".")}`);
}

function ensureChromium() {
  console.log("prerender-spa: ensuring Playwright Chromium is installed…");
  execSync("npx playwright install chromium", {
    stdio: "inherit",
    env: process.env,
  });
}

/**
 * Hosts that must not run during capture. adsbygoogle.js (and any similar
 * async third-party tag) stays in the HTML, but its request is aborted so
 * page.content() cannot serialize runtime injections such as show_ads_impl.js.
 */
const BLOCKED_PRERENDER_HOSTS = [
  "googlesyndication.com",
  "doubleclick.net",
  "googleadservices.com",
  "googletagmanager.com",
  "google-analytics.com",
  "fundingchoicesmessages.google.com",
];

function isBlockedPrerenderRequest(url) {
  try {
    const host = new URL(url).hostname;
    return BLOCKED_PRERENDER_HOSTS.some(
      (blocked) => host === blocked || host.endsWith(`.${blocked}`),
    );
  } catch {
    return false;
  }
}

function stripThirdPartyRuntime(html) {
  let out = html.replace(
    /<script\b[^>]*\bsrc=["'][^"']*show_ads_impl[^"']*["'][^>]*>\s*<\/script>/gi,
    "",
  );
  out = out.replace(
    /(<script\b[^>]*\bsrc=["']https:\/\/pagead2\.googlesyndication\.com\/pagead\/js\/adsbygoogle\.js\?client=ca-pub-2274934985477697["'][^>]*?)\sdata-checked-head=["']true["']/gi,
    "$1",
  );
  out = out.replace(/<meta\b[^>]*http-equiv=["']origin-trial["'][^>]*>/gi, "");
  return out;
}

async function captureWithPlaywright() {
  const { chromium } = await import("playwright");
  ensureChromium();
  const server = await startServer();
  const launchArgs = IS_CI
    ? ["--no-sandbox", "--disable-setuid-sandbox", "--disable-dev-shm-usage"]
    : [];
  const browser = await chromium.launch({ headless: true, args: launchArgs });
  const page = await browser.newPage();
  await page.route("**/*", (route) => {
    if (isBlockedPrerenderRequest(route.request().url())) return route.abort();
    return route.continue();
  });
  try {
    for (const route of ROUTES) {
      const url = route.path === "/" ? `${BASE}/` : `${BASE}${route.path}`;
      await page.goto(url, { waitUntil: "networkidle", timeout: 60_000 });
      await page.waitForFunction(
        (needle) => {
          const h1 = document.querySelector("h1");
          if (!h1 || !h1.textContent) return false;
          if (!h1.textContent.includes(needle)) return false;
          const body = document.body?.innerText || "";
          return !body.includes("Loading…");
        },
        route.waitFor,
        { timeout: 45_000 },
      );
      await page.evaluate(() => {
        document.querySelectorAll("button[data-state='closed']").forEach((btn) => {
          if (btn.getAttribute("aria-controls")) btn.click();
        });
      });
      await new Promise((r) => setTimeout(r, 300));
      let html = stripThirdPartyRuntime(await page.content());
      html = html.replace(/<noscript><h1>[\s\S]*?<\/noscript>\s*/g, "");
      if (!html.includes('id="root"') || !html.includes("<h1")) {
        throw new Error(`prerender-spa: ${route.path} captured HTML missing #root or h1`);
      }
      const file = outFileFor(route.path);
      writeFileSync(file, html);
      console.log(`prerender-spa: ${route.path} → ${file.replace(process.cwd(), ".")}`);
    }
  } finally {
    await browser.close();
    await new Promise((resolve) => server.close(resolve));
  }
}

function captureStaticFallback() {
  console.warn("prerender-spa: Playwright unavailable — writing static SEO HTML into #root");
  for (const route of ROUTES) {
    injectStaticRoute(route);
  }
}

/**
 * Guide-only: preload the lazy Guide chunks (and the two text fonts) in the
 * prerendered HTML so they download in parallel with the main bundle instead
 * of after React mounts. Shortens the loader window that caused footer CLS;
 * no other route's HTML changes.
 */
function injectGuidePreloads() {
  const file = outFileFor("/guide");
  if (!existsSync(file)) return;
  const assets = readdirSync(join(dist, "assets"));
  const pick = (prefix, ext) =>
    assets.find((name) => name.startsWith(prefix) && name.endsWith(ext));
  const modules = ["GuidePage-", "ArticleSection-", "content-"]
    .map((prefix) => pick(prefix, ".js"))
    .filter(Boolean)
    .map((name) => `<link rel="modulepreload" crossorigin href="/assets/${name}">`);
  const fonts = ["inter-latin-400-normal-", "plus-jakarta-sans-latin-800-normal-"]
    .map((prefix) => pick(prefix, ".woff2"))
    .filter(Boolean)
    .map(
      (name) =>
        `<link rel="preload" as="font" type="font/woff2" crossorigin href="/assets/${name}">`,
    );
  let html = readFileSync(file, "utf8");
  const tags = [...modules, ...fonts]
    .filter((tag) => !html.includes(tag.match(/href="([^"]+)"/)?.[1] ?? tag))
    .join("");
  if (!tags) return;
  html = html.replace("</head>", `${tags}</head>`);
  writeFileSync(file, html);
  console.log(`prerender-spa: guide preloads → ${modules.length} modules, ${fonts.length} fonts`);
}

async function main() {
  if (!existsSync(join(dist, "index.html"))) {
    throw new Error("prerender-spa: dist/index.html missing — run vite build first");
  }
  try {
    await captureWithPlaywright();
  } catch (err) {
    console.error("prerender-spa: browser capture failed:", err);
    captureStaticFallback();
  }
  injectGuidePreloads();
  console.log(`prerender-spa: wrote HTML for ${String(ROUTES.length)} routes`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
