import { Link } from "react-router-dom";
import { useDocumentMeta } from "@/hooks/useDocumentMeta";
import { SITE_URL } from "@/content/seo";

export default function AboutPage() {
  useDocumentMeta({
    title: "About — Unfollow Tracker",
    description:
      "Why Unfollow Tracker exists: private, password-free Instagram unfollow checks from your official export.",
    canonical: `${SITE_URL}/about/`,
  });

  return (
    <article className="mx-auto max-w-3xl space-y-6 px-4 py-12 text-sm leading-relaxed sm:px-6 sm:py-16">
      <h1 className="font-display text-4xl font-bold">About Unfollow Tracker</h1>
      <p className="text-muted">
        Unfollow Tracker is a small, independent tool built to answer one simple question: who
        doesn&apos;t follow you back on Instagram — without ever asking for your password. Instagram
        ZIP and JSON exports are read in your browser. The Highlights Viewer is a separate tool that
        looks up a public username through our API.
      </p>

      <section>
        <h2 className="font-display text-xl font-bold">Why we built this</h2>
        <p className="mt-2 text-muted">
          Instagram doesn&apos;t tell you when someone unfollows you, and third-party apps that
          promise to show you usually ask for your login credentials, which puts your account at
          risk. We wanted a tool that uses only the official data export Instagram already gives
          you, and does all the analysis on your own device.
        </p>
      </section>

      <section>
        <h2 className="font-display text-xl font-bold">Private local analysis</h2>
        <p className="mt-2 text-muted">
          You request your official data export from Instagram, choose the ZIP or JSON here, and
          reading the file, comparing followers and following, and showing results happens in your
          browser. That export is not uploaded to our servers. Other tools on this site work
          differently: Highlights lookups go through our API. You can read the full details in our{" "}
          <Link
            to="/privacy"
            className="font-semibold text-primary underline underline-offset-2 hover:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
          >
            Privacy Policy
          </Link>
          .
        </p>
      </section>

      <section>
        <h2 className="font-display text-xl font-bold">Who&apos;s behind it</h2>
        <p className="mt-2 text-muted">
          Unfollow Tracker is built and maintained independently. It isn&apos;t affiliated with,
          endorsed by, or sponsored by Instagram or Meta — see our{" "}
          <Link
            to="/disclaimer"
            className="font-semibold text-primary underline underline-offset-2 hover:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
          >
            Disclaimer
          </Link>{" "}
          for the formal statement.
        </p>
      </section>

      <section>
        <h2 className="font-display text-xl font-bold">Questions or feedback?</h2>
        <p className="mt-2 text-muted">
          Reach out any time — see our{" "}
          <Link
            to="/contact"
            className="font-semibold text-primary underline underline-offset-2 hover:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
          >
            Contact page
          </Link>
          .
        </p>
      </section>
    </article>
  );
}
