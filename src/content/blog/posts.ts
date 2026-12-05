import { SITE_URL } from "@/content/seo";

export type BlogPostMeta = {
  slug: string;
  /** Visible H1 */
  title: string;
  /** <title> / og:title */
  metaTitle: string;
  metaDescription: string;
  /** ISO date YYYY-MM-DD */
  publishedAt: string;
  /** Path under /public */
  imagePath: string;
  imageAlt: string;
  imageWidth: number;
  imageHeight: number;
  youtubeVideoId: string;
  youtubeTitle: string;
};

export const BLOG_POSTS: readonly BlogPostMeta[] = [
  {
    slug: "app-to-monitor-instagram-followers",
    title: "App to Monitor Instagram Followers: Do You Need One? (2026)",
    metaTitle: "App to Monitor Instagram Followers: Do You Need One? (2026)",
    metaDescription:
      "Do you need an app to monitor Instagram followers? See how trackers work and how to check unfollowers online for free with no password.",
    publishedAt: "2026-12-05",
    imagePath: "/images/app-to-monitor-instagram-followers-featured.webp",
    imageAlt: "App to Monitor Instagram Followers: Do You Need One? (2026)",
    imageWidth: 1280,
    imageHeight: 720,
    youtubeVideoId: "X_kvk9f7_sA",
    youtubeTitle: "See Who Doesn't Follow You Back on Instagram | IGUnfollowed.com",
  },
  {
    slug: "who-doesnt-follow-back-instagram",
    title: "Who Doesn't Follow Me Back on Instagram? (No App Needed)",
    metaTitle: "Who Doesn't Follow Me Back on Instagram? (No App Needed)",
    metaDescription:
      "See who doesn't follow you back on Instagram without any app. Check one profile instantly or compare your export for free with no login required.",
    publishedAt: "2026-12-03",
    imagePath: "/images/who-doesnt-follow-back-instagram-featured.webp",
    imageAlt: "Who Doesn't Follow Me Back on Instagram? (No App Needed)",
    imageWidth: 1280,
    imageHeight: 720,
    youtubeVideoId: "",
    youtubeTitle: "",
  },
  {
    slug: "recent-followers",
    title: "How to See Recent Followers on Instagram",
    metaTitle: "How to See Recent Followers on Instagram (No Login)",
    metaDescription:
      "Check recent followers on Instagram manually or with your official export. Sort by date followed, compare Followers snapshots, and analyze your ZIP privately on igunfollowed.com — no login required.",
    publishedAt: "2026-10-28",
    imagePath: "/images/recent-followers-featured.webp",
    imageAlt: "How to see recent followers on Instagram — Followers list with recent dates highlighted",
    imageWidth: 1280,
    imageHeight: 720,
    youtubeVideoId: "y0KEl_pHsMc",
    youtubeTitle: "How to see recent followers on Instagram | IGUnfollowed.com",
  },
] as const;

export function getBlogPost(slug: string): BlogPostMeta | undefined {
  return BLOG_POSTS.find((post) => post.slug === slug);
}

export function blogPostCanonical(slug: string): string {
  return `${SITE_URL}/blog/${slug}`;
}

export function blogPostImageUrl(post: BlogPostMeta): string {
  return `${SITE_URL}${post.imagePath}`;
}
