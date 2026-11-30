import { useMemo } from "react";
import { Link } from "react-router-dom";
import { Percent } from "lucide-react";
import { EngagementRateCalculator } from "@/components/engagement/EngagementRateCalculator";
import { engagementRateJsonLd } from "@/components/engagement/jsonLd";
import { ToolPageLayout } from "@/components/layout/ToolPageLayout";
import { SITE_URL } from "@/content/seo";
import { useDocumentMeta } from "@/hooks/useDocumentMeta";

const META_TITLE = "Instagram Engagement Rate Calculator – Free, No Login | IGUnfollowed";
const META_DESCRIPTION =
  "Calculate your Instagram engagement rate by followers or by reach. Free, no login, nothing uploaded — enter your numbers and get your rate with 2026 benchmarks.";
const LAST_UPDATED_ISO = "2026-11-30";
const LAST_UPDATED_LABEL = "November 30, 2026";

export default function EngagementRateCalculatorPage() {
  const jsonLd = useMemo(() => engagementRateJsonLd(), []);
  useDocumentMeta({
    title: META_TITLE,
    description: META_DESCRIPTION,
    canonical: `${SITE_URL}/instagram-engagement-rate-calculator/`,
    jsonLd,
    jsonLdId: "engagement-rate-jsonld",
  });

  return (
    <ToolPageLayout
      articleSlug="instagram-engagement-rate-calculator"
      toolSlug="instagram-engagement-rate-calculator"
      afterArticle={
        <section className="border-t border-border px-4 py-10 sm:px-6" aria-label="Related tools">
          <div className="mx-auto max-w-3xl text-sm text-muted">
            <span className="font-semibold text-foreground">Related tools: </span>
            <Link
              to="/analyze"
              className="font-semibold text-primary underline underline-offset-2 hover:text-accent"
            >
              Unfollow Tracker
            </Link>
            <span aria-hidden="true"> · </span>
            <Link
              to="/threads-unfollow-tracker"
              className="font-semibold text-primary underline underline-offset-2 hover:text-accent"
            >
              Threads Unfollow Tracker
            </Link>
            <span aria-hidden="true"> · </span>
            <Link
              to="/instagram-highlights-viewer"
              className="font-semibold text-primary underline underline-offset-2 hover:text-accent"
            >
              Instagram Highlights Viewer
            </Link>
          </div>
        </section>
      }
    >
      <div className="mesh-bg">
        <section className="relative overflow-hidden px-4 pb-12 pt-12 sm:px-6 sm:pt-20">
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
            <p className="mx-auto mt-5 max-w-xl text-lg text-muted">
              Enter followers, likes, and comments to get your engagement rate by followers — or by
              reach when you have Insights numbers. Everything runs in your browser.
            </p>
            <p className="mt-3 text-sm text-muted">
              Last updated:{" "}
              <time dateTime={LAST_UPDATED_ISO}>{LAST_UPDATED_LABEL}</time>
            </p>

            <div className="mt-8">
              <EngagementRateCalculator />
            </div>
          </div>
        </section>
      </div>
    </ToolPageLayout>
  );
}
