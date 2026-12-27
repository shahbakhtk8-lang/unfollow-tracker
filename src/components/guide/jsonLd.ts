import { SITE_URL } from "@/content/seo";
import { loadArticle, splitArticleFaq } from "@/lib/content";

export function guideJsonLd(): Record<string, unknown> {
  const source = loadArticle("guide") ?? "";
  const { faqItems } = splitArticleFaq(source);
  const pageUrl = `${SITE_URL}/guide/`;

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
            name: "How to Download Instagram Data for Followers and Following",
            item: pageUrl,
          },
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
