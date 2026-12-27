import { useMemo } from "react";
import { ArticleSection } from "@/components/content/ArticleSection";
import { guideJsonLd } from "@/components/guide/jsonLd";
import { useDocumentMeta } from "@/hooks/useDocumentMeta";
import { SITE_URL } from "@/content/seo";

export default function GuidePage() {
  const jsonLd = useMemo(() => guideJsonLd(), []);

  useDocumentMeta({
    title: "How to Download Instagram Data: Followers and Following",
    description:
      "Learn how to download Instagram data on iPhone, Android or computer. Choose Followers and following, All time and JSON. Then save your ZIP within 4 days.",
    canonical: `${SITE_URL}/guide/`,
    jsonLd,
    jsonLdId: "guide-jsonld",
  });

  return <ArticleSection slug="guide" variant="home" preserveHeadingLevels />;
}
