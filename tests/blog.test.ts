import { describe, expect, it } from "vitest";
import { BLOG_POSTS, getBlogPost } from "../src/content/blog/posts";
import { loadBlogMarkdown, renderBlogHtml, splitArticleFaq } from "../src/lib/content";

describe("blog recent-followers post", () => {
  it("is registered with recent-followers SEO fields", () => {
    const post = getBlogPost("recent-followers");
    expect(post).toBeDefined();
    expect(post?.metaTitle).toBe("Who Recently Followed You on Instagram? (Free Tool)");
    expect(post?.metaDescription).toBe(
      "See who recently followed you on Instagram for free. Sort by follow date, compare snapshots, and check your official export — no login, 100% private.",
    );
    expect(post?.imagePath.endsWith(".webp")).toBe(true);
    expect(post?.youtubeVideoId).toBe("y0KEl_pHsMc");
    expect(BLOG_POSTS.length).toBeGreaterThan(0);
  });

  it("loads markdown with internal links and FAQ pairs", () => {
    const source = loadBlogMarkdown("recent-followers");
    expect(source).toBeTruthy();
    expect(source).toContain("](/guide)");
    expect(source).toContain("](/)");
    expect(source).toContain("](/analyze)");
    expect(source).toContain("](/pending-requests)");
    expect(source).not.toContain("](/instagram-grid-maker)");
    expect(source?.toLowerCase()).toContain("recent followers");

    const { body, faqItems } = splitArticleFaq(source!);
    expect(faqItems.length).toBeGreaterThanOrEqual(4);
    const html = renderBlogHtml(body);
    expect(html).toContain("article-table-wrap");
    expect(html).toContain('href="/guide"');
  });
});

describe("blog ghost-followers-instagram post", () => {
  it("parses the FAQ and renders both tables without numbered headings", () => {
    const post = getBlogPost("ghost-followers-instagram");
    expect(post?.metaTitle).toBe(
      "Ghost Followers on Instagram: How to Find and Remove Them",
    );
    expect(post?.metaDescription).toBe(
      "Learn what ghost followers on Instagram are and how to find inactive or fake accounts. Remove unwanted followers safely without sharing your password.",
    );
    expect(post?.imageWidth).toBe(1280);
    expect(post?.imageHeight).toBe(720);
    const source = loadBlogMarkdown("ghost-followers-instagram");
    expect(source).toBeTruthy();
    expect(source).not.toMatch(/,/);
    expect(source).not.toMatch(/[—–]/);
    expect(source).toContain("https://help.instagram.com/413012278753813/");
    expect(source).toContain("https://help.instagram.com/ipad-app/1542122179895279");
    expect(source).toContain("https://help.instagram.com/454180787965921/");
    expect(source).toContain("https://help.instagram.com/2638385956221960/");
    expect(source).toContain("https://igunfollowed.com/analyze");
    expect(source).toContain("https://igunfollowed.com/guide");
    expect(source).toContain("https://igunfollowed.com/instagram-engagement-rate-calculator/");
    expect(source).toContain("https://igunfollowed.com/blog/who-doesnt-follow-back-instagram/");
    expect(source).toContain("https://igunfollowed.com/blog/followers-vs-following-instagram/");
    expect(source).toContain("https://igunfollowed.com/blog/does-instagram-notify-when-you-unfollow/");
    expect(source).not.toContain("ghost-followers-signs.webp");
    expect(source).not.toContain("ghost-followers-engagementrate.webp");
    expect(source).not.toContain("remove-ghost-followersinstagram.webp");

    const { body, faqHeading, faqItems, afterFaq } = splitArticleFaq(source!);
    expect(faqHeading).toBe("Frequently Asked Questions");
    expect(afterFaq).toContain("## Final Thoughts");
    expect(renderBlogHtml(afterFaq)).toContain("Ghost followers on Instagram are not always fake accounts.");
    expect(faqItems.map((item) => item.question)).toEqual([
      "Are ghost followers the same as fake followers?",
      "Do ghost followers hurt Instagram reach?",
      "Is it good to remove ghost followers?",
      "Does Instagram notify someone when you remove them as a follower?",
      "How many ghost followers is normal?",
      "Can a tool identify every ghost follower?",
      "Does Instagram automatically remove spam followers?",
    ]);
    expect(body).not.toContain("**Are ghost followers the same as fake followers?**");

    const html = renderBlogHtml(body);
    expect(html.match(/article-table-wrap--cols-many/g)).toHaveLength(2);
    expect(html).toContain('href="https://help.instagram.com/413012278753813/"');
    expect(html).toContain('href="https://help.instagram.com/ipad-app/1542122179895279"');
    expect(html).toContain('target="_blank"');
    expect(html).not.toContain("article-section-step-number");
    expect(html).not.toMatch(/<h[23]\b[^>]*>\s*\d+\s*</);
  });
});

describe("blog does-instagram-notify-when-you-unfollow post", () => {
  it("parses the FAQ and renders the comparison table without numbered headings", () => {
    const post = getBlogPost("does-instagram-notify-when-you-unfollow");
    expect(post?.metaTitle).toBe(
      "Does Instagram Notify When You Unfollow Someone? (2026)",
    );
    expect(post?.metaDescription).toBe(
      "Does Instagram notify when you unfollow someone? See what Instagram says about unfollow and mute and block and remove follower in one table.",
    );
    const source = loadBlogMarkdown("does-instagram-notify-when-you-unfollow");
    expect(source).toBeTruthy();
    expect(source).toContain("https://help.instagram.com/286340048138725/");
    expect(source).toContain("https://help.instagram.com/469042960409432/");
    expect(source).toContain("https://help.instagram.com/2638385956221960/");
    expect(source).toContain("https://help.instagram.com/413012278753813/");
    expect(source).toContain("https://help.instagram.com/454180787965921/");
    expect(source).toContain("https://accountscenter.instagram.com/");
    expect(source).toContain("https://igunfollowed.com/analyze");
    expect(source).toContain("https://igunfollowed.com/guide");
    expect(source).toContain("https://igunfollowed.com/blog/who-doesnt-follow-back-instagram/");
    expect(source).toContain("https://igunfollowed.com/blog/app-to-monitor-instagram-followers/");
    expect(source).toContain("https://igunfollowed.com/blog/followers-vs-following-instagram/");

    const { body, faqHeading, faqItems } = splitArticleFaq(source!);
    expect(faqHeading).toBe("Frequently Asked Questions");
    expect(faqItems.map((item) => item.question)).toEqual([
      "Will someone know if I unfollow them on Instagram?",
      "Does Instagram notify you when someone unfollows you?",
      "Does Instagram notify when you remove a follower?",
      "Does Instagram notify when you block someone?",
      "Does Instagram notify someone when you mute them?",
      "How can I tell who unfollowed me on Instagram?",
    ]);
    expect(body).not.toContain("**Will someone know if I unfollow them on Instagram?**");

    const html = renderBlogHtml(body);
    expect(html).toContain("article-table-wrap--cols-many");
    expect(html).toContain('href="https://help.instagram.com/286340048138725/"');
    expect(html).toContain('target="_blank"');
    expect(html).not.toContain("article-section-step-number");
    expect(html).not.toMatch(/<h[23]\b[^>]*>\s*\d+\s*</);
  });
});

describe("blog followers-vs-following-instagram post", () => {
  it("parses the FAQ and renders the ratio table without numbered h3 cards", () => {
    const post = getBlogPost("followers-vs-following-instagram");
    expect(post?.metaTitle).toBe(
      "Followers vs Following on Instagram: Ratio and Meaning (2026)",
    );
    expect(post?.metaDescription).toBe(
      "Learn what followers vs following means on Instagram and how to work out your ratio. See the real lists behind the numbers free with no password.",
    );
    const source = loadBlogMarkdown("followers-vs-following-instagram");
    expect(source).toBeTruthy();
    expect(source).not.toContain("accountscenter.meta.com");
    expect(source).toContain("https://accountscenter.instagram.com/");
    expect(source).toContain("https://igunfollowed.com/instagram-engagement-rate-calculator/");
    expect(source).toContain("https://igunfollowed.com/analyze");
    expect(source).toContain("https://igunfollowed.com/guide");
    expect(source).toContain("https://igunfollowed.com/blog/who-doesnt-follow-back-instagram/");
    expect(source).toContain("https://igunfollowed.com/blog/app-to-monitor-instagram-followers/");

    const { body, faqHeading, faqItems } = splitArticleFaq(source!);
    expect(faqHeading).toBe("Frequently Asked Questions");
    expect(faqItems.map((item) => item.question)).toEqual([
      "How do I compare followers vs following on Instagram?",
      "Is the follower to following ratio the same as the follow back rate?",
      "Does a low ratio mean my account is bad?",
      "How often should I check my lists?",
      "Do I have to unfollow accounts that do not follow me back?",
    ]);
    expect(body).not.toContain("**How do I compare followers vs following on Instagram?**");

    const html = renderBlogHtml(body);
    expect(html).toContain("article-table-wrap--cols-many");
    expect(html).toContain("article-img--wide");
    expect(html).toContain("/images/analyze-demo-result-cards.webp");
    expect(html).not.toContain("article-section-step-number");
    expect(html).not.toMatch(/<h[23]\b[^>]*>\s*\d+\s*</);
  });
});

describe("blog app-to-monitor-instagram-followers post", () => {
  it("parses FAQ into accordion pairs and does not number body h3s", () => {
    const source = loadBlogMarkdown("app-to-monitor-instagram-followers");
    expect(source).toBeTruthy();
    expect(source).toMatch(/^\*\*Do follower trackers work\?\*\*\s*$/m);
    expect(source).not.toMatch(/^#{1,3}\s+Do follower trackers work/m);

    const { body, faqHeading, faqItems } = splitArticleFaq(source!);
    expect(faqHeading).toBe("Frequently Asked Questions");
    expect(faqItems).toHaveLength(6);
    expect(faqItems.map((item) => item.question)).toEqual([
      "Do follower trackers work?",
      "Is there a free app that can report followers?",
      "Can I track someone else's Instagram followers?",
      "Do I need to give a tracker my password?",
      "Can a tracker show who unfollowed before I started?",
      "How long does the Instagram export take?",
    ]);
    expect(faqItems.every((item) => item.answer.length > 0)).toBe(true);
    expect(body).not.toContain("Frequently Asked Questions");
    expect(body).not.toContain("**Do follower trackers work?**");

    const html = renderBlogHtml(body);
    expect(html).toContain("Why trackers compare two lists");
    expect(html).toContain("Step 1: Request your data from Instagram");
    expect(html).not.toContain("article-section-step-number");
    expect(html).not.toMatch(/<h3\b[^>]*>Do follower trackers work\?/);
  });
});


describe("blog can-people-see-if-you-view-their-highlights-on-instagram post", () => {
  it("registers approved metadata and parses exact FAQs", () => {
    const post = getBlogPost("can-people-see-if-you-view-their-highlights-on-instagram");
    expect(post?.title).toBe("Can People See If You View Their Highlights on Instagram?");
    expect(post?.metaTitle).toBe("Can People See If You View Their Instagram Highlights?");
    expect(post?.metaDescription).toBe(
      "Can people see if you view their highlights on Instagram? Learn what the 48 hour story viewer limit means and who can see public and private Highlights.",
    );
    expect(post?.authorName).toBe("Nehrosh Jadoon");
    expect(post?.includeFaqSchema).toBe(true);
    const source = loadBlogMarkdown("can-people-see-if-you-view-their-highlights-on-instagram");
    expect(source).toContain("By Nehrosh Jadoon, founder of IGUnfollowed.com");
    expect(source).toContain("Our previous Instagram Highlights Viewer has been retired.");
    expect(source).not.toContain("Publishing Notes");
    const { body, faqItems, afterFaq } = splitArticleFaq(source!);
    expect(faqItems.map((item) => item.question)).toEqual([
      "Does Instagram send a notification when you view a Highlight?",
      "Do Instagram Highlights expire?",
      "Can you view highlights without an Instagram account?",
    ]);
    expect(body).toContain("## The Bottom Line");
    expect(afterFaq).toBe("");
    const html = renderBlogHtml(body);
    expect(html.match(/article-table-wrap--cols-2/g)).toHaveLength(1);
    expect(html.match(/article-table-wrap--cols-many/g)).toHaveLength(1);
    expect(html).toContain("/images/instagram-highlights-viewer-timeline.webp");
  });
});
