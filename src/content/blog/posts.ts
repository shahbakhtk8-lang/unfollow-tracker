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
    slug: "see-sent-follow-requests-instagram",
    title: "How to See Sent Follow Requests on Instagram",
    metaTitle: "How to See Sent Follow Requests on Instagram",
    metaDescription:
      "Learn how to see sent follow requests on Instagram using your phone or computer. Check pending requests and cancel them without sharing your password.",
    publishedAt: "2026-12-25",
    imagePath: "/images/sent-follow-requests-instagram.webp",
    imageAlt: "Three steps to review sent follow requests using Accounts Center and an Instagram data export.",
    imageWidth: 1280,
    imageHeight: 850,
    youtubeVideoId: "",
    youtubeTitle: "",
  },
  {
    slug: "ghost-followers-instagram",
    title: "Ghost Followers on Instagram: How to Find and Remove Them",
    metaTitle: "Ghost Followers on Instagram: How to Find and Remove Them",
    metaDescription:
      "Learn what ghost followers on Instagram are and how to find inactive or fake accounts. Remove unwanted followers safely without sharing your password.",
    publishedAt: "2026-12-15",
    imagePath: "/images/ghost-followers-instagram-featured.webp",
    imageAlt: "How to find and remove ghost followers on Instagram",
    imageWidth: 1280,
    imageHeight: 720,
    youtubeVideoId: "",
    youtubeTitle: "",
  },
  {
    slug: "does-instagram-notify-when-you-unfollow",
    title: "Does Instagram Notify When You Unfollow Someone? (2026)",
    metaTitle: "Does Instagram Notify When You Unfollow Someone? (2026)",
    metaDescription:
      "Does Instagram notify when you unfollow someone? See what Instagram says about unfollow and mute and block and remove follower in one table.",
    publishedAt: "2026-12-10",
    imagePath: "/images/does-instagram-notify-when-you-unfollow-featured.webp",
    imageAlt: "Does Instagram notify when you unfollow someone",
    imageWidth: 1280,
    imageHeight: 720,
    youtubeVideoId: "",
    youtubeTitle: "",
  },
  {
    slug: "followers-vs-following-instagram",
    title: "Followers vs Following on Instagram: Ratio and Meaning (2026)",
    metaTitle: "Followers vs Following on Instagram: Ratio and Meaning (2026)",
    metaDescription:
      "Learn what followers vs following means on Instagram and how to work out your ratio. See the real lists behind the numbers free with no password.",
    publishedAt: "2026-12-08",
    imagePath: "/images/followers-vs-following-instagram-featured.webp",
    imageAlt: "Followers vs following on Instagram explained with a ratio example",
    imageWidth: 1280,
    imageHeight: 720,
    youtubeVideoId: "",
    youtubeTitle: "",
  },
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
    metaTitle: "Who Recently Followed You on Instagram? (Free Tool)",
    metaDescription:
      "See who recently followed you on Instagram for free. Sort by follow date, compare snapshots, and check your official export — no login, 100% private.",
    publishedAt: "2026-10-28",
    imagePath: "/images/recent-followers-featured.webp",
    imageAlt: "How to see recent followers on Instagram — Followers list with recent dates highlighted",
    imageWidth: 1280,
    imageHeight: 720,
    youtubeVideoId: "y0KEl_pHsMc",
    youtubeTitle: "How to see recent followers on Instagram | IGUnfollowed.com",
  },
] as const;

export type BlogListingPost = BlogPostMeta & {
  /** Listing destination. Highlights keeps its existing non-/blog/ URL for now. */
  href: string;
};

export const HIGHLIGHTS_BLOG_LISTING_POST: BlogListingPost = {
  slug: "instagram-highlights-viewer",
  title: "Instagram Highlights Viewer",
  metaTitle: "View Instagram Highlights Anonymously – Free, No Login",
  metaDescription:
    "View anyone's public Instagram Highlights anonymously by username — no login needed. Browse stories, download photos and videos in original quality, free.",
  publishedAt: "2026-11-09",
  imagePath: "/images/instagram-highlights-viewer-featured.webp",
  imageAlt:
    "Instagram Highlights Viewer — browse public highlight covers and download stories without login",
  imageWidth: 1280,
  imageHeight: 720,
  youtubeVideoId: "",
  youtubeTitle: "",
  href: "/instagram-highlights-viewer/",
};

/** Blog listing only; the Highlights page itself remains at its existing URL. */
export const BLOG_LISTING_POSTS: readonly BlogListingPost[] = [
  ...BLOG_POSTS.slice(0, -1).map((post) => ({ ...post, href: `/blog/${post.slug}/` })),
  HIGHLIGHTS_BLOG_LISTING_POST,
  { ...BLOG_POSTS[BLOG_POSTS.length - 1]!, href: `/blog/${BLOG_POSTS[BLOG_POSTS.length - 1]!.slug}/` },
];

export function getBlogPost(slug: string): BlogPostMeta | undefined {
  return BLOG_POSTS.find((post) => post.slug === slug);
}

export function blogPostCanonical(slug: string): string {
  return `${SITE_URL}/blog/${slug}/`;
}

export function blogPostImageUrl(post: BlogPostMeta): string {
  return `${SITE_URL}${post.imagePath}`;
}
