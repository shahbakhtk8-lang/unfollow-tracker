import { SITE_URL } from "@/content/seo";
import { loadArticle, splitArticleFaq } from "@/lib/content";

export function pendingRequestsJsonLd(): Record<string, unknown> {
  const source = loadArticle("pending-requests") ?? "";
  const { faqItems } = splitArticleFaq(source);
  const pageUrl = `${SITE_URL}/pending-requests/`;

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
            name: "See Pending Follow Requests on Instagram",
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
