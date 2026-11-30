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
