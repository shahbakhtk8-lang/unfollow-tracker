import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";

const dist = join(process.cwd(), "dist");
const template = readFileSync(join(dist, "index.html"), "utf8");

const SITE = "https://igunfollowed.com";

/** Unique title/description/canonical for the HTML Google fetches before JavaScript. */
const ROUTES = [
  {
    path: "/",
    title: "Unfollow Tracker for Instagram | No Password Needed",
    description:
      "Use this free Unfollow Tracker to see who doesn't follow you back. Compare two Instagram ZIP exports to find unfollowers. No Instagram password needed.",
    h1: "Unfollow Tracker",
    summary:
      "IGUnfollowed compares followers and following from your official Instagram export in this browser.",
    image: `${SITE}/images/instagram-unfollow-tracker-featured.jpg`,
    imageAlt: "Unfollow Tracker for Instagram | No Password Needed",
    imageWidth: "1280",
    imageHeight: "850",
  },
  {
    path: "/analyze",
    title: "Analyze Instagram Export — Unfollow Tracker",
    description:
      "Upload your Instagram ZIP file containing JSON or HTML data to list accounts that do not follow you back. Compare two exports to see who left. Processing stays in your browser.",
    h1: "Analyze your export",
    summary:
      "One export shows who does not follow you back. Comparing two exports is required to see who unfollowed since last time.",
    robots: "noindex, follow",
  },
  {
    path: "/guide",
    title: "How to Download Instagram Data: Followers and Following",
    description:
      "Learn how to download Instagram data on iPhone, Android or computer. Choose Followers and following, All time and JSON. Then save your ZIP within 4 days.",
    h1: "How to Download Instagram Data for Followers and Following",
    summary: "Here is how to download Instagram data for your followers and following lists. Open Meta Account or Accounts Center and go to Your information and permissions.",
  },
  {
    path: "/pending-requests",
    title: "See Pending Follow Requests on Instagram | Free Checker",
    description:
      "See pending follow requests on Instagram that you sent. Check your official export in your browser and find requests still waiting. No password for this tool.",
    h1: "See Pending Follow Requests on Instagram",
    summary: "Reads pending outgoing follow requests from your official Instagram ZIP in this browser.",
  },
  {
    path: "/privacy",
    title: "Privacy Policy — Unfollow Tracker",
    description:
      "How IGUnfollowed handles data: local ZIP analysis, optional IndexedDB snapshots, and YouTube embeds.",
    h1: "Privacy Policy",
    summary: "ZIP analysis stays in the browser. Optional snapshots stay on this device.",
  },
  {
    path: "/terms",
    title: "Terms of Use — Unfollow Tracker",
    description: "Terms for using Unfollow Tracker’s browser-based Instagram export analysis tools.",
    h1: "Terms of Use",
    summary: "Rules for using IGUnfollowed export tools. Results depend on your official Instagram file.",
  },
  {
    path: "/about",
    title: "About — Unfollow Tracker",
    description:
      "Why Unfollow Tracker exists: private, password-free Instagram unfollow checks from your official export.",
    h1: "About Unfollow Tracker",
    summary: "Independent tools that read official Instagram exports in your browser without an Instagram password.",
  },
  {
    path: "/disclaimer",
    title: "Disclaimer — Unfollow Tracker",
    description:
      "Independent tool disclaimer: not affiliated with Instagram or Meta; results depend on your export.",
    h1: "Disclaimer",
    summary: "IGUnfollowed is not affiliated with Meta or Instagram. Results come from the file you provide.",
  },
  {
    path: "/contact",
    title: "Contact — Unfollow Tracker",
    description: "Get in touch about Unfollow Tracker bugs, questions, or feedback.",
    h1: "Contact Us",
    summary: "Email postmaster@igunfollowed.com for questions or bug reports.",
  },
  {
    path: "/blog",
    title: "Blog — IGUnfollowed",
    description:
      "Guides on recent followers, private unfollow tracking, and Instagram data exports — no password required.",
    h1: "Blog",
    summary: "Guides on Instagram exports, recent followers, and private unfollow checks.",
  },
  {
    path: "/blog/see-sent-follow-requests-instagram",
    title: "How to See Sent Follow Requests on Instagram",
    description:
      "Learn how to see sent follow requests on Instagram using your phone or computer. Check pending requests and cancel them without sharing your password.",
    h1: "How to See Sent Follow Requests on Instagram",
    summary:
      "See sent follow requests on Instagram using your official data export and cancel them without sharing your password.",
    image: `${SITE}/images/sent-follow-requests-instagram.webp`,
    imageAlt: "Illustration of sent Instagram follow requests waiting in a purple hourglass.",
    imageWidth: "1280",
    imageHeight: "850",
    imageType: "image/webp",
  },
  {
    path: "/blog/ghost-followers-instagram",
    title: "Ghost Followers on Instagram: How to Find and Remove Them",
    description:
      "Learn what ghost followers on Instagram are and how to find inactive or fake accounts. Remove unwanted followers safely without sharing your password.",
    h1: "Ghost Followers on Instagram: How to Find and Remove Them",
    summary:
      "What ghost followers are and how to find inactive or fake accounts and remove unwanted followers without a password.",
    image: `${SITE}/images/ghost-followers-instagram-featured.webp`,
    imageAlt: "How to find and remove ghost followers on Instagram",
    imageWidth: "1280",
    imageHeight: "720",
    imageType: "image/webp",
  },
  {
    path: "/blog/does-instagram-notify-when-you-unfollow",
    title: "Does Instagram Notify When You Unfollow Someone? (2026)",
    description:
      "Does Instagram notify when you unfollow someone? See what Instagram says about unfollow and mute and block and remove follower in one table.",
    h1: "Does Instagram Notify When You Unfollow Someone? (2026)",
    summary:
      "What Instagram's Help Center says about notifications for unfollow and mute and remove follower and block and restrict.",
    image: `${SITE}/images/does-instagram-notify-when-you-unfollow-featured.webp`,
    imageAlt: "Does Instagram notify when you unfollow someone",
    imageWidth: "1280",
    imageHeight: "720",
    imageType: "image/webp",
  },
  {
    path: "/blog/followers-vs-following-instagram",
    title: "Followers vs Following on Instagram: Ratio and Meaning (2026)",
    description:
      "Learn what followers vs following means on Instagram and how to work out your ratio. See the real lists behind the numbers free with no password.",
    h1: "Followers vs Following on Instagram: Ratio and Meaning (2026)",
    summary:
      "What followers vs following means and how to work out the ratio from the two profile counts.",
    image: `${SITE}/images/followers-vs-following-instagram-featured.webp`,
    imageAlt: "Followers vs following on Instagram explained with a ratio example",
    imageWidth: "1280",
    imageHeight: "720",
    imageType: "image/webp",
  },
  {
    path: "/blog/recent-followers",
    title: "Who Recently Followed You on Instagram? (Free Tool)",
    description:
      "See who recently followed you on Instagram for free. Sort by follow date, compare snapshots, and check your official export — no login, 100% private.",
    h1: "How to See Recent Followers on Instagram",
    summary: "How Instagram’s Followers list works and how a private ZIP compare can show new followers.",
    image: `${SITE}/images/recent-followers-featured.webp`,
    imageAlt: "How to see recent followers on Instagram — Followers list with recent dates highlighted",
    imageWidth: "1280",
    imageHeight: "720",
  },
  {
    path: "/blog/who-doesnt-follow-back-instagram",
    title: "Who Doesn't Follow Me Back on Instagram? (No App Needed)",
    description:
      "See who doesn't follow you back on Instagram without any app. Check one profile instantly or compare your export for free with no login required.",
    h1: "Who Doesn't Follow Me Back on Instagram? (No App Needed)",
    summary:
      "Compare your official followers and following lists without an app. No login.",
    image: `${SITE}/images/who-doesnt-follow-back-instagram-featured.webp`,
    imageAlt: "Who Doesn't Follow Me Back on Instagram? (No App Needed)",
    imageWidth: "1280",
    imageHeight: "720",
    imageType: "image/webp",
  },
  {
    path: "/blog/app-to-monitor-instagram-followers",
    title: "App to Monitor Instagram Followers: Do You Need One? (2026)",
    description:
      "Do you need an app to monitor Instagram followers? See how trackers work and how to check unfollowers online for free with no password.",
    h1: "App to Monitor Instagram Followers: Do You Need One? (2026)",
    summary:
      "See how follower trackers work and how to check unfollowers online for free with no password.",
    image: `${SITE}/images/app-to-monitor-instagram-followers-featured.webp`,
    imageAlt: "App to Monitor Instagram Followers: Do You Need One? (2026)",
    imageWidth: "1280",
    imageHeight: "720",
    imageType: "image/webp",
  },
  {
    path: "/instagram-font-generator",
    title: "Instagram Bio Fonts: 59 Styles to Copy and Paste Free",
    description:
      "Free Instagram bio font generator with 59 styles plus Plain. Copy styled text for your bio and get clear tips on empty boxes and search and screen readers.",
    h1: "Instagram Bio Fonts with 59 Styles plus Plain to Copy and Paste",
    summary: "Instagram bio fonts are styled Unicode characters you can copy and paste into your profile.",
  },
  {
    path: "/blog/can-people-see-if-you-view-their-highlights-on-instagram",
    title: "Can People See If You View Their Instagram Highlights?",
    description:
      "Can people see if you view their highlights on Instagram? Learn what the 48 hour story viewer limit means and who can see public and private Highlights.",
    h1: "Can People See If You View Their Highlights on Instagram?",
    summary:
      "They may be able to, especially when the story inside the Highlight is new. Instagram lets people see who viewed their story for up to 48 hours after they post it.",
    image: `${SITE}/images/can-people-see-if-you-view-their-highlights-on-instagram-featured.webp`,
    imageAlt: "Phone profile with round Highlight covers and an eye icon",
    imageWidth: "1280",
    imageHeight: "720",
    imageType: "image/webp",
  },
  {
    path: "/blog/how-to-hide-following-list-on-instagram",
    title: "How to Hide Your Following List on Instagram",
    description:
      "Learn how to limit who can see your Instagram following list. Compare public and private accounts and see what removing or blocking a follower changes.",
    h1: "How to Hide Your Following List on Instagram",
    summary:
      "Wondering how to hide your following list on Instagram? There is no single privacy switch that makes the whole list disappear. The setting to reach for is called Private account.",
    image: `${SITE}/images/hide-following-list-on-instagram-featured.webp`,
    imageAlt: "How to hide your following list on Instagram with a private account",
    imageWidth: "1280",
    imageHeight: "850",
    imageType: "image/webp",
  },
  {
    path: "/instagram-grid-maker",
    title: "Instagram Grid Maker: Split Photos for Profile & Carousel",
    description:
      "Free Instagram grid maker that splits one photo into profile grid tiles or carousel slides. Preview the 3:4 crop and download with no login or upload.",
    h1: "Instagram Grid Maker",
    summary: "Split one photo into profile-grid or carousel tiles in this browser. The image is not uploaded.",
    image: `${SITE}/images/instagram-grid-maker-featured.webp`,
    imageAlt: "Instagram Grid Maker — split one photo into a 3:4 profile grid or carousel, free, no login",
    imageWidth: "1280",
    imageHeight: "720",
  },
  {
    path: "/threads-unfollow-tracker",
    title: "Threads Unfollow Tracker | See Who Unfollowed You",
    description:
      "Use the Threads Unfollow Tracker with your own Threads export to see who does not follow you back. Compare two exports to find who left. No password needed.",
    h1: "Threads Unfollow Tracker",
    summary:
      "Upload a Threads export ZIP to see who doesn’t follow back. Compare two exports for unfollow history — all in this browser.",
    image: `${SITE}/images/threads-unfollow-tracker-featured.webp`,
    imageAlt: "Threads Unfollow Tracker | See Who Unfollowed You",
    imageWidth: "1280",
    imageHeight: "850",
    imageType: "image/webp",
  },
  {
    path: "/instagram-engagement-rate-calculator",
    // Trailing-slash canonical matches sitemap + Cloudflare directory URL.
    canonical: `${SITE}/instagram-engagement-rate-calculator/`,
    title: "Instagram Engagement Rate Calculator | IGUnfollowed",
    description:
      "Free Instagram engagement rate calculator. Enter your numbers to check your rate by followers or reach. See the formula and examples. No password needed.",
    h1: "Instagram Engagement Rate Calculator",
    summary:
      "Enter followers, likes, and comments to calculate engagement rate by followers or by reach — free, in your browser.",
    image: `${SITE}/images/instagram-engagement-rate-calculator-featured.webp`,
    imageAlt: "Instagram Engagement Rate Calculator",
    imageWidth: "1280",
    imageHeight: "850",
    imageType: "image/webp",
  },
];

function escapeHtml(value) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function canonicalFor(route) {
  if (route.canonical) return route.canonical;
  if (route.path === "/") return SITE;
  return `${SITE}${route.path}/`;
}

function applyMeta(html, route) {
  const canonical = canonicalFor(route);
  const title = escapeHtml(route.title);
  const description = escapeHtml(route.description);
  let out = html.replace(/<title>[^<]*<\/title>/, `<title>${title}</title>`);
  out = out.replace(
    /(<meta\s+name="description"\s+content=")[^"]*(")/,
    `$1${description}$2`,
  );
  out = out.replace(/(property="og:title"\s+content=")[^"]*(")/, `$1${title}$2`);
  out = out.replace(/(property="og:description"\s+content=")[^"]*(")/g, `$1${description}$2`);
  out = out.replace(/(name="twitter:title"\s+content=")[^"]*(")/, `$1${title}$2`);
  out = out.replace(/(name="twitter:description"\s+content=")[^"]*(")/g, `$1${description}$2`);

  const extra = [
    `<link rel="canonical" href="${canonical}" />`,
    `<meta property="og:url" content="${canonical}" />`,
    `<noscript><h1>${escapeHtml(route.h1)}</h1><p>${escapeHtml(route.summary)}</p></noscript>`,
  ].join("\n    ");

  if (out.includes('rel="canonical"')) {
    out = out.replace(/<link rel="canonical" href="[^"]*"\s*\/?>/, `<link rel="canonical" href="${canonical}" />`);
  } else {
    out = out.replace("</head>", `    ${extra}\n  </head>`);
  }
  if (!out.includes('property="og:url"')) {
    out = out.replace("</head>", `    <meta property="og:url" content="${canonical}" />\n  </head>`);
  } else {
    out = out.replace(/(property="og:url"\s+content=")[^"]*(")/, `$1${canonical}$2`);
  }
  if (!out.includes("<noscript>")) {
    out = out.replace("<div id=\"root\"></div>", `<div id="root"></div>\n    <noscript><h1>${escapeHtml(route.h1)}</h1><p>${escapeHtml(route.summary)}</p></noscript>`);
  }
  if (route.image) {
    const image = escapeHtml(route.image);
    out = out.replace(/(property="og:image"\s+content=")[^"]*(")/, `$1${image}$2`);
    out = out.replace(/(name="twitter:image"\s+content=")[^"]*(")/, `$1${image}$2`);
  }
  if (route.imageAlt) {
    const imageAlt = escapeHtml(route.imageAlt);
    out = out.replace(/(property="og:image:alt"\s+content=")[^"]*(")/, `$1${imageAlt}$2`);
    out = out.replace(/(name="twitter:image:alt"\s+content=")[^"]*(")/, `$1${imageAlt}$2`);
  }
  if (route.imageWidth) {
    out = out.replace(
      /(property="og:image:width"\s+content=")[^"]*(")/,
      `$1${escapeHtml(route.imageWidth)}$2`,
    );
  }
  if (route.imageHeight) {
    out = out.replace(
      /(property="og:image:height"\s+content=")[^"]*(")/,
      `$1${escapeHtml(route.imageHeight)}$2`,
    );
  }
  if (route.imageType) {
    const imageType = escapeHtml(route.imageType);
    if (out.includes('property="og:image:type"')) {
      out = out.replace(
        /(property="og:image:type"\s+content=")[^"]*(")/,
        `$1${imageType}$2`,
      );
    } else {
      out = out.replace(
        /(property="og:image:height"\s+content="[^"]*"\s*\/?>)/,
        `$1\n    <meta property="og:image:type" content="${imageType}" />`,
      );
    }
  }
  if (route.robots) {
    const robots = escapeHtml(route.robots);
    if (out.includes('name="robots"')) {
      out = out.replace(/(name="robots"\s+content=")[^"]*(")/, `$1${robots}$2`);
    } else {
      out = out.replace("</head>", `    <meta name="robots" content="${robots}" />\n  </head>`);
    }
  }
  if (route.path !== "/") {
    out = out.replace(/<script id="home-jsonld"[\s\S]*?<\/script>/, "");
  }
  return out;
}

const home = ROUTES.find((route) => route.path === "/");
writeFileSync(join(dist, "index.html"), applyMeta(template, home));

for (const route of ROUTES) {
  if (route.path === "/") continue;
  const file = join(dist, route.path.replace(/^\//, ""), "index.html");
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, applyMeta(template, route));
}

console.log(`prerender-routes: wrote unique HTML for ${String(ROUTES.length)} paths`);
