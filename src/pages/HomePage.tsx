import { useMemo } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { ZipDropzone } from "@/components/analyzer/ZipDropzone";
import { YouTubeEmbed } from "@/components/content/YouTubeEmbed";
import { ToolPageLayout } from "@/components/layout/ToolPageLayout";
import { useDocumentMeta } from "@/hooks/useDocumentMeta";
import {
  FEATURED_IMAGE_ALT,
  FEATURED_IMAGE_HEIGHT,
  FEATURED_IMAGE_HEIGHT_800,
  FEATURED_IMAGE_PATH,
  FEATURED_IMAGE_PATH_800,
  FEATURED_IMAGE_URL,
  FEATURED_IMAGE_WIDTH,
  FEATURED_IMAGE_WIDTH_800,
  HOME_META_DESCRIPTION,
  HOME_META_TITLE,
  SITE_URL,
  buildHomeJsonLd,
  homeFaqs,
} from "@/content/seo";

const linkClass =
  "font-semibold text-primary underline underline-offset-2 hover:text-accent";
const h2Class = "font-display mt-14 text-3xl font-bold";
const h3Class = "font-display mt-8 text-xl font-bold";
const pClass = "mt-4 leading-relaxed text-muted";

const moreTools = [
  { label: "Check pending follow requests", to: "/pending-requests/" },
  { label: "Threads Unfollow Tracker", to: "/threads-unfollow-tracker/" },
  { label: "Instagram Font Generator", to: "/instagram-font-generator/" },
  { label: "Instagram Grid Maker", to: "/instagram-grid-maker/" },
  {
    label: "Instagram Engagement Rate Calculator",
    to: "/instagram-engagement-rate-calculator/",
  },
  { label: "Instagram Highlights Viewer", to: "/instagram-highlights-viewer/" },
];

const exampleRows: [string, string][] = [
  ["Older followers", "demo_ava, demo_ben, demo_cara, demo_dev, demo_eli"],
  ["Newer followers", "demo_ava, demo_cara, demo_dev, demo_eli, demo_finn"],
  ["Following", "demo_ava, demo_ben, demo_cara, demo_gia, demo_hugo"],
  ["Followers result", "demo_ava, demo_cara, demo_dev, demo_eli, demo_finn (5)"],
  ["Following result", "demo_ava, demo_ben, demo_cara, demo_gia, demo_hugo (5)"],
  ["Mutuals", "demo_ava, demo_cara (2)"],
  ["Not back", "demo_ben, demo_gia, demo_hugo (3)"],
  ["Fans", "demo_dev, demo_eli, demo_finn (3)"],
  ["Unfollowed", "demo_ben (1)"],
  ["New", "demo_finn (1)"],
];

const comparisonRows: [string, string, string][] = [
  ["Account access", "Uses an export file", "Connects or signs in to your account"],
  ["Freshness", "As recent as your export", "Depends on the service"],
  ["Effort", "Needs you to request and download a file", "Often needs less manual work"],
  [
    "What to check",
    "Where the file is processed",
    "How your login and data are handled",
  ],
];

const uploadProblems: [string, string][] = [
  [
    "Please upload a .zip file",
    "Choose the ZIP you downloaded. Do not upload a single JSON or HTML file.",
  ],
  [
    "Could not find followers or following files",
    "Create a new export that includes Followers and following.",
  ],
  [
    "Your lists look too short",
    "Request the export again with the date range set to All time.",
  ],
  [
    "The ZIP will not open or upload",
    "Download the ZIP again and let the download complete before uploading.",
  ],
  [
    "You can't find the download",
    "Check your Downloads folder or the Files app on your phone.",
  ],
  [
    "The export link no longer works",
    "Create a new export in Accounts Center.",
  ],
];

const limitations = [
  "It cannot show the exact date or time someone unfollowed you.",
  "One export cannot reveal past unfollows.",
  "A username change can affect a comparison.",
  "An incomplete export can make names look missing.",
  "A missing name does not prove that the person chose to unfollow you.",
  "It does not unfollow anyone for you.",
];

export default function HomePage() {
  const jsonLd = useMemo(() => buildHomeJsonLd(), []);
  useDocumentMeta({
    title: HOME_META_TITLE,
    description: HOME_META_DESCRIPTION,
    canonical: `${SITE_URL}/`,
    image: FEATURED_IMAGE_URL,
    imageAlt: FEATURED_IMAGE_ALT,
    imageWidth: FEATURED_IMAGE_WIDTH,
    imageHeight: FEATURED_IMAGE_HEIGHT,
    jsonLd,
  });
  const navigate = useNavigate();

  const goAnalyzeWithFile = async (file: File) => {
    navigate("/analyze/");
    const [{ parseZipFile }, { useAnalyzerStore }] = await Promise.all([
      import("@/lib/parseClient"),
      import("@/store/analyzerStore"),
    ]);
    const store = useAnalyzerStore.getState();
    store.setParsing(true);
    store.setError(null);
    store.setProgress({ stage: "reading", percent: 0, message: "Starting…" });
    try {
      const result = await parseZipFile(file, (p) => store.setProgress(p));
      store.setResults({
        fileName: file.name,
        insights: result.insights,
        followerUsernames: result.followerUsernames,
        followingUsernames: result.followingUsernames,
        followerTimestamps: result.followerTimestamps,
        followingTimestamps: result.followingTimestamps,
        exportDate: result.exportDate,
        exportDateSource: result.exportDateSource,
      });
    } catch (e) {
      store.setError(e instanceof Error ? e.message : "Parse failed");
      store.setParsing(false);
      store.setProgress(null);
    }
  };

  const tryDemo = async () => {
    const res = await fetch("/demo/instagram-demo.zip");
    if (!res.ok) {
      navigate("/analyze/");
      const { useAnalyzerStore } = await import("@/store/analyzerStore");
      useAnalyzerStore.getState().setError("Demo file is missing. Upload your own Instagram ZIP instead.");
      return;
    }
    const blob = await res.blob();
    const file = new File([blob], "instagram-demo.zip", { type: "application/zip" });
    await goAnalyzeWithFile(file);
  };

  return (
    <ToolPageLayout toolSlug="unfollow-tracker" hideRelatedTools>
      <div className="mesh-bg">
        <section className="relative overflow-hidden px-4 pb-16 pt-12 sm:px-6 sm:pt-20">
          <div
            aria-hidden
            className="pointer-events-none absolute -right-32 top-10 h-96 w-96 rounded-full bg-primary/20 blur-3xl"
          />
          <div className="mx-auto grid max-w-6xl gap-12 lg:grid-cols-2 lg:items-center">
            <div>
              <p className="mb-4 inline-flex rounded-full border border-primary/30 bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
                No password · Local analysis
              </p>
              <h1 className="font-display text-3xl font-extrabold leading-[1.15] tracking-tight sm:text-4xl lg:text-5xl">
                Unfollow Tracker
              </h1>
              <p className="mt-5 max-w-lg text-lg text-muted">
                This free Unfollow Tracker shows who doesn&apos;t follow you back on
                Instagram. You upload the ZIP file from your own data export. The tool
                reads it inside your browser and never asks for your Instagram password.
                Add a second export later to see which names left your followers list.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Button asChild size="lg">
                  <Link to="/analyze/">
                    Get started
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </Button>
                <Button type="button" size="lg" variant="secondary" onClick={() => void tryDemo()}>
                  Try demo (10 sec)
                </Button>
              </div>
            </div>

            <div>
              <ZipDropzone onFile={(f) => void goAnalyzeWithFile(f)} label="Drop your Instagram ZIP file here" />
            </div>
          </div>
          <figure className="mx-auto mt-16 max-w-6xl">
            <img
              src={FEATURED_IMAGE_PATH_800}
              srcSet={`${FEATURED_IMAGE_PATH_800} ${String(FEATURED_IMAGE_WIDTH_800)}w, ${FEATURED_IMAGE_PATH} ${String(FEATURED_IMAGE_WIDTH)}w`}
              sizes="(min-width: 1152px) 1152px, calc(100vw - 32px)"
              width={FEATURED_IMAGE_WIDTH_800}
              height={FEATURED_IMAGE_HEIGHT_800}
              alt={FEATURED_IMAGE_ALT}
              loading="lazy"
              decoding="async"
              className="h-auto w-full rounded-2xl border border-border bg-card shadow-sm"
            />
          </figure>
        </section>

        <section id="video" className="border-t border-border/80 px-4 py-20 sm:px-6">
          <div className="mx-auto max-w-4xl">
            <h2 className="font-display text-center text-3xl font-bold">Watch the demo</h2>
            <div className="relative mt-10 aspect-video overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
              <YouTubeEmbed />
            </div>
          </div>
        </section>

        <article className="border-t border-border/80 px-4 py-16 sm:px-6">
          <div className="mx-auto max-w-3xl">
            <h2 className="font-display text-3xl font-bold">What Your Instagram Results Mean</h2>
            <p className={pClass}>
              Your results are split into tabs with a count on each one. One ZIP file shows
              how your followers and following lists match at the time of the export. Two
              exports show what changed between them.
            </p>

            <h3 className={h3Class}>Not Back, Mutuals and Fans</h3>
            <p className={pClass}>
              These three tabs compare the people you follow with the people who follow
              you. They answer the most common questions from a single export. Here is what
              each one means.
            </p>
            <ul className="mt-4 list-disc space-y-2 pl-5 text-muted">
              <li>
                <strong className="text-foreground">Not back:</strong> You follow these
                accounts but they are not following you back.
              </li>
              <li>
                <strong className="text-foreground">Mutuals:</strong> You follow each
                other. These are your mutual followers.
              </li>
              <li>
                <strong className="text-foreground">Fans:</strong> These accounts follow
                you but you don&apos;t follow them back.
              </li>
            </ul>

            <h3 className={h3Class}>Followers, Following and Ignored</h3>
            <p className={pClass}>
              The Followers tab lists the accounts that follow you in your export. The
              Following tab lists the accounts you follow. You will also see an Ignored tab
              with its own count. Use the search box when you want to find one username
              quickly.
            </p>

            <h3 className={h3Class}>Unfollowed and New Followers</h3>
            <p className={pClass}>
              These two tabs need something to compare. Unfollowed lists accounts that were
              in your older followers list but are missing from the newer one. New lists
              accounts that appear only in the newer followers list. Both tabs stay inactive
              until you compare two points in time. To spot your newest names, read our
              guide to{" "}
              <Link to="/blog/recent-followers/" className={linkClass}>
                recent followers on Instagram
              </Link>
              .
            </p>

            <h2 className={h2Class}>How to Use the Unfollow Tracker</h2>
            <p className={pClass}>
              The process has three steps. You request your data from Instagram and then
              upload the ZIP file. Your results appear after the ZIP file is processed.
            </p>

            <h3 className={h3Class}>Download Your Instagram Data</h3>
            <p className={pClass}>
              Instagram lets you export your own information through Meta Accounts Center.
              Menu names can change as the app gets updates. Follow these steps to request
              only what you need.
            </p>
            <ol className="mt-4 list-decimal space-y-2 pl-5 text-muted">
              <li>
                Open{" "}
                <a
                  href="https://accountscenter.instagram.com/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className={linkClass}
                >
                  Accounts Center
                </a>{" "}
                and select Your information and permissions.
              </li>
              <li>Select Export your information and then Create export.</li>
              <li>Choose your Instagram profile and select Export to device.</li>
              <li>Customize the export to include Followers and following.</li>
              <li>Set the date range to All time.</li>
              <li>Choose JSON or HTML and start the export.</li>
            </ol>
            <p className={pClass}>
              The wait can vary and Instagram will tell you when the file is ready. Go back
              to the export page. Download it soon because it will not stay available
              forever. Our{" "}
              <Link to="/guide/" className={linkClass}>
                Instagram data export guide
              </Link>{" "}
              walks you through the process.
            </p>

            <h3 className={h3Class}>Upload Your ZIP File</h3>
            <p className={pClass}>
              Keep the download as a ZIP file. There is no need to unzip it or pick files by
              hand. Select the upload area at the top of this page and choose your ZIP. The
              tool accepts only .zip files even though the data inside can be JSON or HTML.
            </p>

            <h3 className={h3Class}>Review Your Results</h3>
            <p className={pClass}>
              Start with the Not back tab if you want to know who isn&apos;t following you.
              Search for a name or copy it from its row. You can also download your results
              as a CSV file. Check an account on Instagram before you decide to unfollow it.
            </p>

            <h2 className={h2Class}>How to See Who Unfollowed You on Instagram</h2>
            <p className={pClass}>
              You need two records of your followers to spot an unfollow. The tool compares
              the older list with the newer one. A name that disappears is your clue.
            </p>

            <h3 className={h3Class}>What One Export Can Show</h3>
            <p className={pClass}>
              One export is a picture of your account at a single moment. It shows who you
              follow that doesn&apos;t follow back. It also shows your fans and mutuals. It
              cannot tell you who followed you before and then left.
            </p>

            <h3 className={h3Class}>What Two Exports Can Show</h3>
            <p className={pClass}>
              Save your first ZIP file and request a new export later. Upload both so the
              tool can compare the two followers lists. The Unfollowed tab then helps you
              check who unfollowed you on Instagram between those exports. It cannot show
              changes from before your older file.
            </p>

            <h3 className={h3Class}>Compare Using Saved Snapshots</h3>
            <p className={pClass}>
              A snapshot lets you skip keeping the old ZIP file. Save one after your first
              upload and compare it with a new ZIP next time. Snapshots stay in your browser
              on your device and you can keep up to 10. Clearing site data or deleting a
              snapshot removes it.
            </p>

            <h2 className={h2Class}>Unfollow Tracker With a Practical Example</h2>
            <p className={pClass}>
              The names below are made up to show how the math works. Imagine that you
              exported your data twice. Your following list stayed the same while your
              followers list changed.
            </p>
            <div className="mt-6 overflow-x-auto rounded-2xl border border-border">
              <table className="w-full text-left text-sm">
                <tbody>
                  {exampleRows.map(([label, value]) => (
                    <tr key={label} className="border-b border-border last:border-0">
                      <th scope="row" className="whitespace-nowrap bg-card px-4 py-3 font-semibold">
                        {label}
                      </th>
                      <td className="px-4 py-3 text-muted">{value}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className={pClass}>
              Look at demo_ben first. He appears under Unfollowed because he left the
              followers list. He also appears under Not back because you still follow him.
              The accounts demo_gia and demo_hugo are not following back either but the two
              exports don&apos;t show that they ever did.
            </p>

            <h2 className={h2Class}>Is This Unfollow Tracker Safe?</h2>
            <p className={pClass}>
              This tool works from a file that you download yourself. It does not sign in to
              your Instagram account. That means it takes no actions on your profile. No
              tool can promise that your account will never face any risk.
            </p>

            <h3 className={h3Class}>No Instagram Password Required</h3>
            <p className={pClass}>
              You never type your Instagram password into this tool. You sign in only on
              Instagram or Accounts Center to request your export. Be careful with any site
              that asks for your login details just to show a list. Change your password if
              you have shared it with a service you don&apos;t trust.
            </p>

            <h3 className={h3Class}>Local Browser Processing</h3>
            <p className={pClass}>
              Your follower analysis happens in your own browser. The ZIP file is not
              uploaded to our server. The website can still make other network requests for
              things like ads. Read our{" "}
              <Link to="/privacy/" className={linkClass}>
                privacy page
              </Link>{" "}
              to learn more.
            </p>

            <h3 className={h3Class}>ZIP-Based vs Login-Based Tools</h3>
            <p className={pClass}>
              The main difference is how a tool gets your lists. Login-based tools are not
              all unsafe but they ask you to place more trust in them. Compare these points
              before you choose.
            </p>
            <div className="mt-6 overflow-x-auto rounded-2xl border border-border">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-border bg-card">
                    <th scope="col" className="px-4 py-3 font-semibold">Point</th>
                    <th scope="col" className="px-4 py-3 font-semibold">ZIP-based tool</th>
                    <th scope="col" className="px-4 py-3 font-semibold">Login-based tool</th>
                  </tr>
                </thead>
                <tbody>
                  {comparisonRows.map(([point, zip, login]) => (
                    <tr key={point} className="border-b border-border last:border-0">
                      <th scope="row" className="whitespace-nowrap px-4 py-3 font-semibold">
                        {point}
                      </th>
                      <td className="px-4 py-3 text-muted">{zip}</td>
                      <td className="px-4 py-3 text-muted">{login}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className={pClass}>
              Our guide to{" "}
              <Link to="/blog/app-to-monitor-instagram-followers/" className={linkClass}>
                apps that monitor Instagram followers
              </Link>{" "}
              explains these choices further.
            </p>

            <h2 className={h2Class}>Common ZIP Upload Problems and Solutions</h2>
            <p className={pClass}>
              Most upload problems come from the file itself. A fresh export with the right
              settings often helps. Find your problem below.
            </p>
            <ul className="mt-4 list-disc space-y-2 pl-5 text-muted">
              {uploadProblems.map(([problem, solution]) => (
                <li key={problem}>
                  <strong className="text-foreground">{problem}:</strong> {solution}
                </li>
              ))}
            </ul>

            <h2 className={h2Class}>Limitations You Should Know</h2>
            <p className={pClass}>
              An export-based tracker is useful but it has clear limits. It does not watch
              your account in real time. It also cannot look up another person&apos;s
              followers from a username. Keep these points in mind.
            </p>
            <ul className="mt-4 list-disc space-y-2 pl-5 text-muted">
              {limitations.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>

            <h2 className={h2Class}>More Free Instagram Tools</h2>
            <p className={pClass}>
              You may need help with more than follower lists. These free tools cover other
              common tasks. Pick the one that fits your goal.
            </p>
            <ul className="mt-6 grid gap-3 sm:grid-cols-2">
              {moreTools.map((tool) => (
                <li key={tool.to}>
                  <Link
                    to={tool.to}
                    className="block rounded-2xl border border-border bg-card px-5 py-4 font-semibold text-primary underline-offset-2 hover:text-accent hover:underline"
                  >
                    {tool.label}
                  </Link>
                </li>
              ))}
            </ul>

            <h2 className={h2Class}>Frequently Asked Questions</h2>
            <Accordion type="single" collapsible className="mt-8">
              {homeFaqs.map((item, index) => (
                <AccordionItem key={item.question} value={`home-faq-${String(index)}`}>
                  <AccordionTrigger>{item.question}</AccordionTrigger>
                  <AccordionContent forceMount>
                    {item.answer}
                    {index === 0 ? (
                      <>
                        {" "}
                        Learn more about{" "}
                        <Link to="/blog/who-doesnt-follow-back-instagram/" className={linkClass}>
                          who doesn&apos;t follow back on Instagram
                        </Link>
                        .
                      </>
                    ) : null}
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>

            <p className="mt-12 text-sm text-muted">
              Built by Nehrosh Jadoon, founder of IGUnfollowed.com.
            </p>
          </div>
        </article>
      </div>
    </ToolPageLayout>
  );
}
