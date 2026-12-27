import { SITE_URL } from "@/content/seo";
import { loadArticle, splitArticleFaq } from "@/lib/content";

export function fontJsonLd(): Record<string, unknown> {
  const source = loadArticle("instagram-font-generator") ?? "";
  const { faqItems } = splitArticleFaq(source);
  const pageUrl = `${SITE_URL}/instagram-font-generator/`;
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BreadcrumbList",
        "@id": `${pageUrl}#breadcrumb`,
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Unfollow Tracker", item: `${SITE_URL}/` },
          {
            "@type": "ListItem",
            position: 2,
            name: "Instagram Bio Fonts with 59 Styles plus Plain to Copy and Paste",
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
