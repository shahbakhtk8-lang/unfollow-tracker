export const SITE_URL = "https://igunfollowed.com";

export const HOME_META_TITLE = "Unfollow Tracker for Instagram | No Password Needed";

export const HOME_META_DESCRIPTION =
  "Use this free Unfollow Tracker to see who doesn't follow you back. Compare two Instagram ZIP exports to find unfollowers. No Instagram password needed.";

export const FEATURED_IMAGE_PATH = "/images/instagram-unfollow-tracker-featured.jpg";
export const FEATURED_IMAGE_PATH_800 = "/images/instagram-unfollow-tracker-featured-800.jpg";
export const FEATURED_IMAGE_URL = `${SITE_URL}${FEATURED_IMAGE_PATH}`;
export const FEATURED_IMAGE_ALT = "Unfollow Tracker for Instagram | No Password Needed";
export const FEATURED_IMAGE_WIDTH = 1280;
export const FEATURED_IMAGE_HEIGHT = 850;
export const FEATURED_IMAGE_WIDTH_800 = 800;
export const FEATURED_IMAGE_HEIGHT_800 = 531;

export const YOUTUBE_VIDEO_ID = "X_kvk9f7_sA";
export const YOUTUBE_WATCH_URL = `https://www.youtube.com/watch?v=${YOUTUBE_VIDEO_ID}`;
export const YOUTUBE_EMBED_URL = `https://www.youtube.com/embed/${YOUTUBE_VIDEO_ID}?si=yrjNuHBdYUMGtjQZ`;
export const YOUTUBE_VIDEO_TITLE = "See Who Doesn't Follow You Back on Instagram | IGUnfollowed.com";
export const YOUTUBE_THUMBNAIL_URL = `https://i.ytimg.com/vi/${YOUTUBE_VIDEO_ID}/hqdefault.jpg`;

export const homeFaqs = [
  {
    question: "Can I see who unfollowed me with one Instagram export?",
    answer:
      "No. One export shows only your current lists. You can see who doesn't follow you back but that is not proof of an unfollow. You need a second export or a saved snapshot to compare.",
  },
  {
    question: "Is an unfollow tracker safe without login?",
    answer:
      "A no-login tracker avoids the risk of giving it your password. You should still check how it handles your file. This tool analyzes your ZIP in your browser. It cannot guarantee complete account safety.",
  },
  {
    question: "Why are my followers files missing from the ZIP?",
    answer:
      "The export may not include Followers and following. It is also possible that you picked the wrong profile or downloaded an older file. Create a new export and check each setting. Then upload the whole ZIP again.",
  },
  {
    question: "Should I download Instagram data in JSON or HTML format?",
    answer:
      "Both formats work with this tool when they are inside the ZIP. JSON is a structured data format that software reads easily. HTML is easier to open and read in a browser. Choose HTML if you also want to look through the files yourself.",
  },
  {
    question: "Does a missing username always mean someone unfollowed me?",
    answer:
      "No. The person may have changed their username. Their account may also be unavailable or your export may be incomplete. Check the profile on Instagram if you can find it.",
  },
  {
    question: "Can I see the exact date someone unfollowed me?",
    answer:
      "No. The comparison only shows that a name is missing from the newer list. If the person did unfollow you, it happened between your two records. Regular exports can make that period shorter.",
  },
] as const;

export function buildHomeJsonLd(): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": `${SITE_URL}/#website`,
        name: "Unfollow Tracker",
        url: `${SITE_URL}/`,
        description: HOME_META_DESCRIPTION,
        inLanguage: "en",
      },
      {
        "@type": "WebPage",
        "@id": `${SITE_URL}/#webpage`,
        url: `${SITE_URL}/`,
        name: HOME_META_TITLE,
        description: HOME_META_DESCRIPTION,
        isPartOf: { "@id": `${SITE_URL}/#website` },
        primaryImageOfPage: { "@id": `${SITE_URL}/#featured-image` },
        about: { "@id": `${SITE_URL}/#app` },
        video: { "@id": `${SITE_URL}/#video` },
        inLanguage: "en",
      },
      {
        "@type": "ImageObject",
        "@id": `${SITE_URL}/#featured-image`,
        url: FEATURED_IMAGE_URL,
        contentUrl: FEATURED_IMAGE_URL,
        width: FEATURED_IMAGE_WIDTH,
        height: FEATURED_IMAGE_HEIGHT,
        caption: FEATURED_IMAGE_ALT,
        inLanguage: "en",
      },
      {
        "@type": "SoftwareApplication",
        "@id": `${SITE_URL}/#app`,
        name: HOME_META_TITLE,
        applicationCategory: "UtilitiesApplication",
        operatingSystem: "Web Browser",
        offers: {
          "@type": "Offer",
          price: "0",
          priceCurrency: "USD",
        },
        description: HOME_META_DESCRIPTION,
        url: `${SITE_URL}/`,
        image: FEATURED_IMAGE_URL,
        featureList: [
          "No Instagram login or password",
          "Local in-browser ZIP analysis",
          "See who doesn't follow you back",
          "Free to use",
        ],
      },
      {
        "@type": "VideoObject",
        "@id": `${SITE_URL}/#video`,
        name: YOUTUBE_VIDEO_TITLE,
        description: HOME_META_DESCRIPTION,
        thumbnailUrl: YOUTUBE_THUMBNAIL_URL,
        embedUrl: `https://www.youtube.com/embed/${YOUTUBE_VIDEO_ID}`,
        contentUrl: YOUTUBE_WATCH_URL,
        uploadDate: "2026-10-01",
        publisher: {
          "@type": "Organization",
          name: "Unfollow Tracker",
          url: `${SITE_URL}/`,
        },
      },
      {
        "@type": "FAQPage",
        "@id": `${SITE_URL}/#faq`,
        mainEntity: homeFaqs.map((item) => ({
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
