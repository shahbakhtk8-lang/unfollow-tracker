import { lazy, Suspense } from "react";
import { BrowserRouter, Outlet, Route, Routes, useLocation } from "react-router-dom";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { useDocumentMeta } from "@/hooks/useDocumentMeta";
import { SITE_URL } from "@/content/seo";
import HomePage from "@/pages/HomePage";

const PendingRequestsPage = lazy(() => import("@/pages/PendingRequestsPage"));
const FontGeneratorPage = lazy(() => import("@/pages/FontGeneratorPage"));
const GridMakerPage = lazy(() => import("@/pages/GridMakerPage"));
const ThreadsUnfollowTrackerPage = lazy(() => import("@/pages/ThreadsUnfollowTrackerPage"));
const EngagementRateCalculatorPage = lazy(() => import("@/pages/EngagementRateCalculatorPage"));
const AnalyzePage = lazy(() => import("@/pages/AnalyzePage"));
const GuidePage = lazy(() => import("@/pages/GuidePage"));
const PrivacyPage = lazy(() => import("@/pages/PrivacyPage"));
const TermsPage = lazy(() => import("@/pages/TermsPage"));
const AboutPage = lazy(() => import("@/pages/AboutPage"));
const DisclaimerPage = lazy(() => import("@/pages/DisclaimerPage"));
const ContactPage = lazy(() => import("@/pages/ContactPage"));
const BlogPage = lazy(() => import("@/pages/BlogPage"));
const BlogPostPage = lazy(() => import("@/pages/BlogPostPage"));

function PageLoader({ reserveGuideHeight = false, reserveHighlightsBlogHeight = false }: { reserveGuideHeight?: boolean; reserveHighlightsBlogHeight?: boolean }) {
  return (
    <div
      className={
        reserveGuideHeight
          ? "guide-page-loader flex items-start justify-center pt-16 text-sm text-muted"
          : reserveHighlightsBlogHeight
            ? "highlights-blog-page-loader flex items-start justify-center pt-16 text-sm text-muted"
            : "flex min-h-[40vh] items-center justify-center text-sm text-muted"
      }
    >
      Loading…
    </div>
  );
}

/** Header/footer shell for non-tool pages. Tool pages bring their own via ToolPageLayout. */
function SiteShell() {
  const { pathname } = useLocation();
  const isGuide = pathname === "/guide" || pathname === "/guide/";
  const isHighlightsBlog =
    pathname === "/blog/can-people-see-if-you-view-their-highlights-on-instagram" ||
    pathname === "/blog/can-people-see-if-you-view-their-highlights-on-instagram/" ||
    pathname === "/blog/how-to-hide-following-list-on-instagram" ||
    pathname === "/blog/how-to-hide-following-list-on-instagram/";
  return (
    <div className="flex min-h-dvh flex-col">
      <SiteHeader />
      <main className="flex-1">
        <Suspense fallback={<PageLoader reserveGuideHeight={isGuide} reserveHighlightsBlogHeight={isHighlightsBlog} />}>
          <Outlet />
        </Suspense>
      </main>
      <SiteFooter />
    </div>
  );
}

/** Document meta for /analyze without editing AnalyzePage.tsx */
function AnalyzeRoute() {
  useDocumentMeta({
    title: "Analyze Instagram Export — Unfollow Tracker",
    description:
      "Upload an Instagram ZIP export (JSON or HTML inside) to list accounts that do not follow you back. Compare two exports to see who left. Processing stays in your browser.",
    canonical: `${SITE_URL}/analyze/`,
    robots: "noindex, follow",
  });
  return <AnalyzePage />;
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route
          path="/pending-requests"
          element={
            <Suspense fallback={<PageLoader />}>
              <PendingRequestsPage />
            </Suspense>
          }
        />
        <Route
          path="/instagram-font-generator"
          element={
            <Suspense fallback={<PageLoader />}>
              <FontGeneratorPage />
            </Suspense>
          }
        />
        <Route
          path="/instagram-grid-maker"
          element={
            <Suspense fallback={<PageLoader />}>
              <GridMakerPage />
            </Suspense>
          }
        />
        <Route
          path="/threads-unfollow-tracker"
          element={
            <Suspense fallback={<PageLoader />}>
              <ThreadsUnfollowTrackerPage />
            </Suspense>
          }
        />
        <Route
          path="/instagram-engagement-rate-calculator"
          element={
            <Suspense fallback={<PageLoader />}>
              <EngagementRateCalculatorPage />
            </Suspense>
          }
        />
        {/* Trailing-slash twin: matches Cloudflare directory URL + tools.ts href. */}
        <Route
          path="/instagram-engagement-rate-calculator/"
          element={
            <Suspense fallback={<PageLoader />}>
              <EngagementRateCalculatorPage />
            </Suspense>
          }
        />
        <Route element={<SiteShell />}>
          <Route path="/analyze" element={<AnalyzeRoute />} />
          <Route path="/guide" element={<GuidePage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/disclaimer" element={<DisclaimerPage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="/blog" element={<BlogPage />} />
          <Route path="/blog/:slug" element={<BlogPostPage />} />
          <Route path="/privacy" element={<PrivacyPage />} />
          <Route path="/terms" element={<TermsPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
