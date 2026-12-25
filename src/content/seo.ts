export const SITE_URL = "https://igunfollowed.com";

export const HOME_META_TITLE = "Instagram Unfollow Tracker Free online - Without Login 2026";

export const HOME_META_DESCRIPTION =
  "Upload your official Instagram ZIP and see who doesn't follow you back. Private in-browser analysis — no Instagram password required.";

export const FEATURED_IMAGE_PATH = "/images/instagram-unfollow-tracker-featured.jpg";
export const FEATURED_IMAGE_PATH_800 = "/images/instagram-unfollow-tracker-featured-800.jpg";
export const FEATURED_IMAGE_URL = `${SITE_URL}${FEATURED_IMAGE_PATH}`;
export const FEATURED_IMAGE_ALT = "Instagram Unfollow Tracker Free online - Without Login 2026";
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
    question: "How can we see who unfollowed you on instagram?",
    answer:
      "A single Instagram export shows who does not follow you back in that file. To see who left since last time, compare an older export with a newer one on Analyze. Igunfollowed does not log into Instagram.",
  },
  {
    question: "Is igunfollowed safe to use?",
    answer:
      "No Instagram password is required. The same Instagram ZIP upload analysis runs in your browser and is not uploaded to our servers. The Highlights Viewer is separate: it looks up a public username through our API.",
  },
  {
    question: "Can I check non followers of multiple accounts?",
    answer: "Yes, by exporting multiple zip files you can analyze their data separately.",
  },
  {
    question: "Difference between unfollowers and users who don't follow you back",
    answer:
      '"Not following back" means you follow someone who is not on your followers list in the current export. Comparing two exports identifies accounts that appeared in an older followers list but are missing from a newer one. Read our guide on who does not follow you back on Instagram for more information.',
  },
  {
    question: "Can I see who blocked me on Instagram?",
    answer:
      "No there is not any app or software to see this, when someone blocked you on instagram, you cannot see their profile from any other sources.",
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
