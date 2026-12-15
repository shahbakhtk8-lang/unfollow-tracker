import { expect, test } from "@playwright/test";

const ROUTES: Array<{
  path: string;
  title: string;
  canonical: string;
  robots?: string;
}> = [
  {
    path: "/",
    title: "Instagram Unfollow Tracker Free online - Without Login 2026",
    canonical: "https://igunfollowed.com",
  },
  {
    path: "/analyze",
    title: "Analyze Instagram Export — Unfollow Tracker",
    canonical: "https://igunfollowed.com/analyze",
    robots: "noindex, follow",
  },
  {
    path: "/guide",
    title: "How to Download Your Instagram Export (Followers & Following)",
    canonical: "https://igunfollowed.com/guide",
  },
  {
    path: "/privacy",
    title: "Privacy Policy — Unfollow Tracker",
    canonical: "https://igunfollowed.com/privacy",
  },
  {
    path: "/terms",
    title: "Terms of Use — Unfollow Tracker",
    canonical: "https://igunfollowed.com/terms",
  },
  {
    path: "/about",
    title: "About — Unfollow Tracker",
    canonical: "https://igunfollowed.com/about",
  },
  {
    path: "/disclaimer",
    title: "Disclaimer — Unfollow Tracker",
    canonical: "https://igunfollowed.com/disclaimer",
  },
  {
    path: "/contact",
    title: "Contact — Unfollow Tracker",
    canonical: "https://igunfollowed.com/contact",
  },
  {
    path: "/blog",
    title: "Blog — IGUnfollowed",
    canonical: "https://igunfollowed.com/blog",
  },
  {
    path: "/blog/ghost-followers-instagram",
    title: "Ghost Followers on Instagram: How to Find and Remove Them",
    canonical: "https://igunfollowed.com/blog/ghost-followers-instagram",
  },
  {
    path: "/blog/does-instagram-notify-when-you-unfollow",
    title: "Does Instagram Notify When You Unfollow Someone? (2026)",
    canonical: "https://igunfollowed.com/blog/does-instagram-notify-when-you-unfollow",
  },
  {
    path: "/blog/followers-vs-following-instagram",
    title: "Followers vs Following on Instagram: Ratio and Meaning (2026)",
    canonical: "https://igunfollowed.com/blog/followers-vs-following-instagram",
  },
  {
    path: "/blog/recent-followers",
    title: "Who Recently Followed You on Instagram? (Free Tool)",
    canonical: "https://igunfollowed.com/blog/recent-followers",
  },
  {
    path: "/blog/who-doesnt-follow-back-instagram",
    title: "Who Doesn't Follow Me Back on Instagram? (No App Needed)",
    canonical: "https://igunfollowed.com/blog/who-doesnt-follow-back-instagram",
  },
  {
    path: "/blog/app-to-monitor-instagram-followers",
    title: "App to Monitor Instagram Followers: Do You Need One? (2026)",
    canonical: "https://igunfollowed.com/blog/app-to-monitor-instagram-followers",
  },
  {
    path: "/instagram-font-generator",
    title: "Instagram Font Generator: 60+ Styles to Copy & Paste",
    canonical: "https://igunfollowed.com/instagram-font-generator",
  },
  {
    path: "/pending-requests",
    title: "Instagram Pending Follow Requests Checker",
    canonical: "https://igunfollowed.com/pending-requests",
  },
  {
    path: "/instagram-grid-maker",
    title: "Instagram Grid Maker: Split Photos for Profile & Carousel",
    canonical: "https://igunfollowed.com/instagram-grid-maker",
  },
  {
    path: "/instagram-highlights-viewer",
    title: "View Instagram Highlights Anonymously – Free, No Login",
    canonical: "https://igunfollowed.com/instagram-highlights-viewer",
  },
  {
    path: "/instagram-engagement-rate-calculator/",
    title: "Instagram Engagement Rate Calculator: Free No Login | IGUnfollowed",
    canonical: "https://igunfollowed.com/instagram-engagement-rate-calculator/",
  },
];

for (const route of ROUTES) {
  test(`document meta for ${route.path}`, async ({ page }) => {
    await page.goto(route.path);
    await expect(page).toHaveTitle(route.title);

    const canonicals = page.locator('link[rel="canonical"]');
    await expect(canonicals).toHaveCount(1);
    await expect(canonicals).toHaveAttribute("href", route.canonical);

    const ogUrl = page.locator('meta[property="og:url"]');
    await expect(ogUrl).toHaveCount(1);
    await expect(ogUrl).toHaveAttribute("content", route.canonical);

    if (route.robots) {
      await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", route.robots);
    } else {
      await expect(page.locator('meta[name="robots"][content*="noindex"]')).toHaveCount(0);
    }
  });
}
