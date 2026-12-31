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
  authorName?: string;
  includeFaqSchema?: boolean;
};

export const BLOG_POSTS: readonly BlogPostMeta[] = [
  {
    slug: "how-to-hide-following-list-on-instagram",
    title: "How to Hide Your Following List on Instagram",
    metaTitle: "How to Hide Your Following List on Instagram",
    metaDescription:
      "Learn how to limit who can see your Instagram following list. Compare public and private accounts and see what removing or blocking a follower changes.",
    publishedAt: "2026-12-31",
    imagePath: "/images/hide-following-list-on-instagram-featured.webp",
    imageAlt: "How to hide your following list on Instagram with a private account",
    imageWidth: 1280,
    imageHeight: 850,
    youtubeVideoId: "",
    youtubeTitle: "",
    authorName: "Nehrosh Jadoon",
    includeFaqSchema: true,
  },
  {
    slug: "can-people-see-if-you-view-their-highlights-on-instagram",
    title: "Can People See If You View Their Highlights on Instagram?",
    metaTitle: "Can People See If You View Their Instagram Highlights?",
    metaDescription:
      "Can people see if you view their highlights on Instagram? Learn what the 48 hour story viewer limit means and who can see public and private Highlights.",
    publishedAt: "2026-12-28",
    imagePath: "/images/can-people-see-if-you-view-their-highlights-on-instagram-featured.webp",
    imageAlt: "Phone profile with round Highlight covers and an eye icon",
    imageWidth: 1280,
    imageHeight: 720,
    youtubeVideoId: "",
    youtubeTitle: "",
    authorName: "Nehrosh Jadoon",
    includeFaqSchema: true,
  },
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

export function getBlogPost(slug: string): BlogPostMeta | undefined {
  return BLOG_POSTS.find((post) => post.slug === slug);
}

export function blogPostCanonical(slug: string): string {
  return `${SITE_URL}/blog/${slug}/`;
}

export function blogPostImageUrl(post: BlogPostMeta): string {
  return `${SITE_URL}${post.imagePath}`;
}
