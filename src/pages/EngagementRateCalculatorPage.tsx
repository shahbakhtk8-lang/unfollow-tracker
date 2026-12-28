import { useMemo } from "react";
import { Percent } from "lucide-react";
import { EngagementRateCalculator } from "@/components/engagement/EngagementRateCalculator";
import { engagementRateJsonLd } from "@/components/engagement/jsonLd";
import { ToolPageLayout } from "@/components/layout/ToolPageLayout";
import {
  ENGAGEMENT_RATE_FEATURED_IMAGE_ALT,
  ENGAGEMENT_RATE_FEATURED_IMAGE_HEIGHT,
  ENGAGEMENT_RATE_FEATURED_IMAGE_PATH,
  ENGAGEMENT_RATE_FEATURED_IMAGE_URL,
  ENGAGEMENT_RATE_FEATURED_IMAGE_WIDTH,
  ENGAGEMENT_RATE_META_DESCRIPTION,
  ENGAGEMENT_RATE_META_TITLE,
} from "@/content/engagementRateSeo";
import { SITE_URL } from "@/content/seo";
import { useDocumentMeta } from "@/hooks/useDocumentMeta";

export default function EngagementRateCalculatorPage() {
  const jsonLd = useMemo(() => engagementRateJsonLd(), []);
  useDocumentMeta({
    title: ENGAGEMENT_RATE_META_TITLE,
    description: ENGAGEMENT_RATE_META_DESCRIPTION,
    canonical: `${SITE_URL}/instagram-engagement-rate-calculator/`,
    image: ENGAGEMENT_RATE_FEATURED_IMAGE_URL,
    imageAlt: ENGAGEMENT_RATE_FEATURED_IMAGE_ALT,
    imageWidth: ENGAGEMENT_RATE_FEATURED_IMAGE_WIDTH,
    imageHeight: ENGAGEMENT_RATE_FEATURED_IMAGE_HEIGHT,
    jsonLd,
    jsonLdId: "engagement-rate-jsonld",
  });

  return (
    <ToolPageLayout
      articleSlug="instagram-engagement-rate-calculator"
      toolSlug="instagram-engagement-rate-calculator"
      articleFeaturedImage={{
        src: ENGAGEMENT_RATE_FEATURED_IMAGE_PATH,
        alt: ENGAGEMENT_RATE_FEATURED_IMAGE_ALT,
        width: ENGAGEMENT_RATE_FEATURED_IMAGE_WIDTH,
        height: ENGAGEMENT_RATE_FEATURED_IMAGE_HEIGHT,
      }}
      hideRelatedTools
      plainArticle
      preserveArticleHeadingLevels
      compactArticleTop
    >
      <div className="mesh-bg">
        <section className="relative overflow-hidden px-4 pb-8 pt-12 sm:px-6 sm:pt-20">
          <div
            aria-hidden
            className="pointer-events-none absolute -right-32 top-10 h-96 w-96 rounded-full bg-primary/20 blur-3xl"
          />
          <div className="mx-auto max-w-3xl text-center">
            <p className="mb-4 inline-flex items-center gap-1.5 rounded-full border border-primary/30 bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
              <Percent className="h-3.5 w-3.5" aria-hidden />
              Free · No login
            </p>
            <h1 className="font-display text-3xl font-extrabold leading-[1.15] tracking-tight sm:text-4xl lg:text-5xl">
              Instagram Engagement Rate Calculator
            </h1>
            <div className="mt-8">
              <EngagementRateCalculator />
            </div>
          </div>
        </section>
      </div>
    </ToolPageLayout>
  );
}
