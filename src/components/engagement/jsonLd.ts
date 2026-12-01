import {
  ENGAGEMENT_RATE_FEATURED_IMAGE_ALT,
  ENGAGEMENT_RATE_FEATURED_IMAGE_HEIGHT,
  ENGAGEMENT_RATE_FEATURED_IMAGE_URL,
  ENGAGEMENT_RATE_FEATURED_IMAGE_WIDTH,
  ENGAGEMENT_RATE_META_DESCRIPTION,
  ENGAGEMENT_RATE_META_TITLE,
} from "@/content/engagementRateSeo";
import { SITE_URL } from "@/content/seo";
import { loadArticle, splitArticleFaq } from "@/lib/content";

export function engagementRateJsonLd(): Record<string, unknown> {
  const source = loadArticle("instagram-engagement-rate-calculator") ?? "";
  const { faqItems } = splitArticleFaq(source);
  const pageUrl = `${SITE_URL}/instagram-engagement-rate-calculator/`;

  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebPage",
        "@id": `${pageUrl}#webpage`,
        url: pageUrl,
        name: ENGAGEMENT_RATE_META_TITLE,
        description: ENGAGEMENT_RATE_META_DESCRIPTION,
        isPartOf: { "@id": `${SITE_URL}/#website` },
        primaryImageOfPage: { "@id": `${pageUrl}#featured-image` },
        about: { "@id": `${pageUrl}#app` },
        inLanguage: "en",
      },
      {
        "@type": "ImageObject",
        "@id": `${pageUrl}#featured-image`,
        url: ENGAGEMENT_RATE_FEATURED_IMAGE_URL,
        contentUrl: ENGAGEMENT_RATE_FEATURED_IMAGE_URL,
        width: ENGAGEMENT_RATE_FEATURED_IMAGE_WIDTH,
        height: ENGAGEMENT_RATE_FEATURED_IMAGE_HEIGHT,
        caption: ENGAGEMENT_RATE_FEATURED_IMAGE_ALT,
        encodingFormat: "image/webp",
        inLanguage: "en",
      },
      {
        "@type": "BreadcrumbList",
        "@id": `${pageUrl}#breadcrumb`,
        itemListElement: [
          {
            "@type": "ListItem",
            position: 1,
            name: "Unfollow Tracker",
            item: `${SITE_URL}/`,
          },
          {
            "@type": "ListItem",
            position: 2,
            name: "Instagram Engagement Rate Calculator",
            item: pageUrl,
          },
        ],
      },
      {
        "@type": "SoftwareApplication",
        "@id": `${pageUrl}#app`,
        name: "Instagram Engagement Rate Calculator",
        applicationCategory: "UtilitiesApplication",
        operatingSystem: "Web Browser",
        offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
        url: pageUrl,
        image: ENGAGEMENT_RATE_FEATURED_IMAGE_URL,
        description:
          "Calculate your Instagram engagement rate by followers or by reach. Free, no login, nothing uploaded — runs in your browser.",
        featureList: [
          "No Instagram login or password",
          "By-followers and by-reach formulas",
          "Optional averages from up to 12 posts",
          "2026 reference ranges by account size",
          "Free, client-side only",
        ],
      },
      {
        "@type": "FAQPage",
        "@id": `${pageUrl}#faq`,
        mainEntity: faqItems.map((item) => ({
          "@type": "Question",
          name: item.question,
          acceptedAnswer: { "@type": "Answer", text: item.answer },
        })),
      },
    ],
  };
}
