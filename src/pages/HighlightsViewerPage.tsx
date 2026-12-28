import { useState, type FormEvent } from "react";
import { Loader2 } from "lucide-react";
import { Link } from "react-router-dom";
import { HighlightsGrid } from "@/components/highlights/HighlightsGrid";
import { HighlightViewer } from "@/components/highlights/HighlightViewer";
import { ToolPageLayout } from "@/components/layout/ToolPageLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { HIGHLIGHTS_BLOG_LISTING_POST } from "@/content/blog/posts";
import { SITE_URL } from "@/content/seo";
import { useDocumentMeta } from "@/hooks/useDocumentMeta";
import { requestHighlights } from "@/lib/instagramHighlights/client";
import {
  HighlightsApiError,
  type HighlightTray,
  type HighlightsResult,
} from "@/lib/instagramHighlights";

const META_TITLE = "View Instagram Highlights Anonymously – Free, No Login";
const META_DESCRIPTION =
  "View anyone's public Instagram Highlights anonymously by username — no login needed. Browse stories, download photos and videos in original quality, free.";
const FEATURED_IMAGE_PATH = "/images/instagram-highlights-viewer-featured.webp";
const FEATURED_IMAGE_ALT =
  "Instagram Highlights Viewer — browse public highlight covers and download stories without login";
const FEATURED_IMAGE_WIDTH = 1280;
const FEATURED_IMAGE_HEIGHT = 720;

export default function HighlightsViewerPage() {
  useDocumentMeta({
    title: META_TITLE,
    description: META_DESCRIPTION,
    canonical: `${SITE_URL}/instagram-highlights-viewer/`,
    image: `${SITE_URL}${FEATURED_IMAGE_PATH}`,
    imageAlt: FEATURED_IMAGE_ALT,
    imageWidth: FEATURED_IMAGE_WIDTH,
    imageHeight: FEATURED_IMAGE_HEIGHT,
  });

  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<HighlightsResult | null>(null);
  const [activeTray, setActiveTray] = useState<HighlightTray | null>(null);
  const [storyIndex, setStoryIndex] = useState(0);

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setResult(null);
    setActiveTray(null);
    try {
      const data = await requestHighlights(query);
      setResult(data);
    } catch (err) {
      const message =
        err instanceof HighlightsApiError
          ? err.message
          : "Something went wrong loading Highlights.";
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  const openTray = (tray: HighlightTray) => {
    setActiveTray(tray);
    setStoryIndex(0);
  };

  const publishedLabel = new Date(
    `${HIGHLIGHTS_BLOG_LISTING_POST.publishedAt}T12:00:00`,
  ).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  return (
    <ToolPageLayout
      articleSlug="instagram-highlights-viewer"
      toolSlug="instagram-highlights-viewer"
      hideRelatedTools
      blogArticle
      compactArticleTop
    >
      <article className="mx-auto max-w-3xl px-4 py-12 sm:px-6 sm:py-16">
        <p className="text-sm text-muted">
          <Link
            to="/blog/"
            className="font-semibold text-primary underline-offset-2 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
          >
            Blog
          </Link>
          <span aria-hidden="true"> · </span>
          <time dateTime={HIGHLIGHTS_BLOG_LISTING_POST.publishedAt}>{publishedLabel}</time>
        </p>

        <h1 className="mt-3 font-display text-4xl font-bold tracking-tight">
          Instagram Highlights Viewer
        </h1>
        <p className="mt-4 text-lg text-muted">
          Paste a public Instagram username or profile link to browse Highlights, step through
          stories, and download photos — without signing in.
        </p>

        <figure className="mt-8 overflow-hidden rounded-2xl border border-border bg-card">
          <img
            src={FEATURED_IMAGE_PATH}
            alt={FEATURED_IMAGE_ALT}
            width={FEATURED_IMAGE_WIDTH}
            height={FEATURED_IMAGE_HEIGHT}
            className="h-auto w-full object-cover"
            decoding="async"
          />
        </figure>

        <section className="mt-10" aria-label="Instagram Highlights Viewer">
          <form
            onSubmit={(e) => void onSubmit(e)}
            className="flex w-full flex-col gap-3 sm:flex-row"
          >
            <label className="sr-only" htmlFor="highlights-username">
              Instagram username or profile link
            </label>
            <Input
              id="highlights-username"
              name="username"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="@username or instagram.com/username"
              autoComplete="off"
              spellCheck={false}
              disabled={loading}
              className="sm:flex-1"
            />
            <Button type="submit" size="lg" disabled={loading || query.trim().length === 0}>
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden />
                  Loading…
                </>
              ) : (
                "View Highlights"
              )}
            </Button>
          </form>
          <p className="mt-3 text-xs text-muted">
            Try <span className="font-medium text-foreground">demo</span> for sample data, or{" "}
            <span className="font-medium text-foreground">private</span> /{" "}
            <span className="font-medium text-foreground">notfound</span> /{" "}
            <span className="font-medium text-foreground">empty</span> /{" "}
            <span className="font-medium text-foreground">ratelimit</span> to preview error states.
          </p>

          {loading ? (
            <div
              className="mt-8 flex min-h-40 flex-col items-center justify-center gap-3 rounded-2xl border border-border bg-card p-8 text-sm text-muted"
              role="status"
              aria-live="polite"
            >
              <Loader2 className="h-8 w-8 animate-spin text-primary" aria-hidden />
              Fetching Highlights…
            </div>
          ) : null}

          {!loading && error ? (
            <div
              className="mt-8 rounded-2xl border border-danger/30 bg-danger/5 px-5 py-4 text-sm text-foreground"
              role="alert"
            >
              <p className="font-display font-semibold text-danger">Couldn’t load Highlights</p>
              <p className="mt-1 text-muted">{error}</p>
            </div>
          ) : null}

          {!loading && result ? (
            <div className="mt-8">
              <HighlightsGrid
                username={result.username}
                highlights={result.highlights}
                onSelect={openTray}
              />
            </div>
          ) : null}
        </section>
      </article>

      {activeTray ? (
        <HighlightViewer
          tray={activeTray}
          index={storyIndex}
          onIndexChange={setStoryIndex}
          onClose={() => setActiveTray(null)}
        />
      ) : null}
    </ToolPageLayout>
  );
}
