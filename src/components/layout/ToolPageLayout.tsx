import { lazy, Suspense, useEffect, useState, type ReactNode } from "react";
import { RelatedTools } from "@/components/content/RelatedTools";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";

const ArticleSection = lazy(() =>
  import("@/components/content/ArticleSection").then((mod) => ({ default: mod.ArticleSection })),
);

export type ArticleFeaturedImage = {
  src: string;
  alt: string;
  width: number;
  height: number;
};

interface ToolPageLayoutProps {
  articleSlug?: string;
  toolSlug: string;
  /** Shown directly above the article (below the tool UI). */
  articleFeaturedImage?: ArticleFeaturedImage;
  /** Optional block between the article and the More tools cards. */
  afterArticle?: ReactNode;
  /** Hide the More tools section (Pending Requests page only). */
  hideRelatedTools?: boolean;
  /** Homepage-style plain article (Pending Requests page only). */
  plainArticle?: boolean;
  /** Existing blog-page article chrome without numbered step cards. */
  blogArticle?: boolean;
  /** Keep article ##/### as H2/H3 under the tool page H1. */
  preserveArticleHeadingLevels?: boolean;
  /** Reduce empty space between tool, featured image and article. */
  compactArticleTop?: boolean;
  children: ReactNode;
}

/**
 * Defer article mount until after first paint via requestIdleCallback
 * (setTimeout fallback). Timeout ensures crawlers still receive the article
 * without requiring scroll.
 */
function useIdleMount(enabled: boolean, timeoutMs = 2000): boolean {
  const [ready, setReady] = useState(!enabled);

  useEffect(() => {
    if (!enabled) {
      setReady(true);
      return;
    }
    setReady(false);
    let cancelled = false;
    let idleId: number | undefined;
    let timeoutId: ReturnType<typeof setTimeout> | undefined;

    const mount = () => {
      if (!cancelled) setReady(true);
    };

    const w = window as Window & {
      requestIdleCallback?: (cb: IdleRequestCallback, opts?: IdleRequestOptions) => number;
      cancelIdleCallback?: (id: number) => void;
    };
    if (typeof w.requestIdleCallback === "function") {
      // Prefer after first paint; timeout still mounts without scroll (crawlers).
      idleId = w.requestIdleCallback(mount, { timeout: timeoutMs });
    } else {
      timeoutId = setTimeout(mount, Math.min(400, timeoutMs));
    }

    return () => {
      cancelled = true;
      if (idleId != null) w.cancelIdleCallback?.(idleId);
      if (timeoutId != null) clearTimeout(timeoutId);
    };
  }, [enabled, timeoutMs]);

  return ready;
}

export function ToolPageLayout({
  articleSlug,
  toolSlug,
  articleFeaturedImage,
  afterArticle,
  hideRelatedTools = false,
  plainArticle = false,
  blogArticle = false,
  preserveArticleHeadingLevels = false,
  compactArticleTop = false,
  children,
}: ToolPageLayoutProps) {
  const showArticle = useIdleMount(Boolean(articleSlug), 1600);
  const showRelated = useIdleMount(!hideRelatedTools, 1200);

  return (
    <div className="flex min-h-dvh flex-col">
      <SiteHeader />
      <main className="flex-1">
        {children}
        {articleSlug && showArticle ? (
          <>
            {articleFeaturedImage ? (
              <figure
                className={`mx-auto max-w-3xl px-4 sm:px-6 ${compactArticleTop ? "pt-6" : "pt-12"}`}
              >
                <img
                  src={articleFeaturedImage.src}
                  alt={articleFeaturedImage.alt}
                  width={articleFeaturedImage.width}
                  height={articleFeaturedImage.height}
                  className="h-auto w-full overflow-hidden rounded-2xl border border-border bg-card object-cover shadow-sm"
                  decoding="async"
                />
              </figure>
            ) : null}
            <Suspense fallback={null}>
              <ArticleSection
                slug={articleSlug}
                variant={plainArticle ? "home" : blogArticle ? "blog" : "cards"}
                preserveHeadingLevels={preserveArticleHeadingLevels}
                compactTop={compactArticleTop}
              />
            </Suspense>
            {afterArticle}
          </>
        ) : null}
        {!hideRelatedTools && showRelated ? <RelatedTools toolSlug={toolSlug} /> : null}
      </main>
      <SiteFooter />
    </div>
  );
}
