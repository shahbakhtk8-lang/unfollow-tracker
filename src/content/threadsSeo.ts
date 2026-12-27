import { SITE_URL } from "@/content/seo";

export const THREADS_META_TITLE =
  "Threads Unfollow Tracker | See Who Unfollowed You";

export const THREADS_META_DESCRIPTION =
  "Use the Threads Unfollow Tracker with your own Threads export to see who does not follow you back. Compare two exports to find who left. No password needed.";

export const THREADS_FEATURED_IMAGE_PATH = "/images/threads-unfollow-tracker-featured.webp";
export const THREADS_FEATURED_IMAGE_PATH_800 = "/images/threads-unfollow-tracker-featured-800.webp";
export const THREADS_FEATURED_IMAGE_URL = `${SITE_URL}${THREADS_FEATURED_IMAGE_PATH}`;
export const THREADS_FEATURED_IMAGE_ALT = THREADS_META_TITLE;
export const THREADS_FEATURED_IMAGE_WIDTH = 1280;
export const THREADS_FEATURED_IMAGE_HEIGHT = 850;
export const THREADS_FEATURED_IMAGE_WIDTH_800 = 800;
export const THREADS_FEATURED_IMAGE_HEIGHT_800 = 531;

export const THREADS_YOUTUBE_VIDEO_ID = "3F87NQ8hf-8";
export const THREADS_YOUTUBE_WATCH_URL = `https://www.youtube.com/watch?v=${THREADS_YOUTUBE_VIDEO_ID}`;
export const THREADS_YOUTUBE_EMBED_URL = `https://www.youtube.com/embed/${THREADS_YOUTUBE_VIDEO_ID}`;
export const THREADS_YOUTUBE_THUMBNAIL_URL = `https://i.ytimg.com/vi/${THREADS_YOUTUBE_VIDEO_ID}/hqdefault.jpg`;
export const THREADS_YOUTUBE_VIDEO_TITLE =
  "Threads Unfollow Tracker — See Who Unfollowed You | IGUnfollowed.com";

export const THREADS_FAQS = [
  {
    question: "Does Threads tell you who unfollowed you?",
    answer:
      "We did not find an official Threads list of people who unfollowed you. Your follower count can change without showing you why. Comparing two exports is one way to find missing names.",
  },
  {
    question: "Is one export enough?",
    answer:
      "One export is enough to find who does not follow you back. It is not enough to prove that someone unfollowed you. You need an earlier followers list for that.",
  },
  {
    question: "Does the tool need my password?",
    answer:
      "No. You add your export file and the tool reads it in your browser. Meta may ask for your password during the export request but that step happens with Meta.",
  },
  {
    question: "How long does a Threads data request take?",
    answer:
      "We cannot promise a set time. We could not confirm one from Meta’s Threads help pages. Watch for Meta’s notice and check the export screen in Accounts Center.",
  },
  {
    question: "Can I check someone else’s Threads followers?",
    answer:
      "This method is made for your own export. The tool does not look up another person by username. Do not ask anyone for their password. Only work with another account’s file if you have clear permission.",
  },
  {
    question: "Is a Threads export the same as an Instagram export?",
    answer:
      "No. You need to select the profile you want to export. Check that your file is for Threads before you upload it here. An Instagram follower list does not show your Threads followers.",
  },
] as const;

export function buildThreadsJsonLd(): Record<string, unknown> {
  const pageUrl = `${SITE_URL}/threads-unfollow-tracker/`;
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebPage",
        "@id": `${pageUrl}#webpage`,
        url: pageUrl,
        name: THREADS_META_TITLE,
        description: THREADS_META_DESCRIPTION,
        isPartOf: { "@id": `${SITE_URL}/#website` },
        primaryImageOfPage: { "@id": `${pageUrl}#featured-image` },
        about: { "@id": `${pageUrl}#app` },
        video: { "@id": `${pageUrl}#video` },
        inLanguage: "en",
      },
      {
        "@type": "ImageObject",
        "@id": `${pageUrl}#featured-image`,
        url: THREADS_FEATURED_IMAGE_URL,
        contentUrl: THREADS_FEATURED_IMAGE_URL,
        width: THREADS_FEATURED_IMAGE_WIDTH,
        height: THREADS_FEATURED_IMAGE_HEIGHT,
        caption: THREADS_FEATURED_IMAGE_ALT,
        inLanguage: "en",
      },
      {
        "@type": "SoftwareApplication",
        "@id": `${pageUrl}#app`,
        name: THREADS_META_TITLE,
        applicationCategory: "UtilitiesApplication",
        operatingSystem: "Web Browser",
        offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
        description: THREADS_META_DESCRIPTION,
        url: pageUrl,
        image: THREADS_FEATURED_IMAGE_URL,
        featureList: [
          "No Threads login or password",
          "Local in-browser ZIP analysis",
          "Not following back and two-export unfollow compare",
          "Free to use",
        ],
      },
      {
        "@type": "VideoObject",
        "@id": `${pageUrl}#video`,
        name: THREADS_YOUTUBE_VIDEO_TITLE,
        description: THREADS_META_DESCRIPTION,
        thumbnailUrl: THREADS_YOUTUBE_THUMBNAIL_URL,
        embedUrl: THREADS_YOUTUBE_EMBED_URL,
        contentUrl: THREADS_YOUTUBE_WATCH_URL,
        uploadDate: "2026-11-01",
        publisher: {
          "@type": "Organization",
          name: "Unfollow Tracker",
          url: `${SITE_URL}/`,
        },
      },
      {
        "@type": "FAQPage",
        "@id": `${pageUrl}#faq`,
        mainEntity: THREADS_FAQS.map((item) => ({
          "@type": "Question",
          name: item.question,
          acceptedAnswer: {
            "@type": "Answer",
            text: item.answer,
          },
        })),
      },
    ],
  };
}
