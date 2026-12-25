export type ToolStatus = "live" | "coming-soon";

/** Lucide icon names used by related-tool cards. Add names here when a new tool needs a new icon. */
export type ToolIconName =
  | "shield"
  | "users"
  | "file-text"
  | "sparkles"
  | "type"
  | "layout-grid"
  | "at-sign"
  | "percent";

export interface ToolEntry {
  slug: string;
  name: string;
  shortDescription: string;
  href: string;
  status: ToolStatus;
  icon: ToolIconName;
}

export const tools: ToolEntry[] = [
  {
    slug: "unfollow-tracker",
    name: "Unfollow Tracker",
    shortDescription:
      "See who doesn’t follow you back from your official Instagram export. ZIP analysis runs in your browser.",
    href: "/",
    status: "live",
    icon: "shield",
  },
  {
    slug: "pending-requests",
    name: "Pending Requests Checker",
    shortDescription:
      "See which follow requests you sent are still waiting — even from years ago.",
    href: "/pending-requests/",
    status: "live",
    icon: "users",
  },
  {
    slug: "instagram-font-generator",
    name: "Instagram Font Generator",
    shortDescription:
      "Style bio, display name, or caption text with Unicode lettering — free, in your browser.",
    href: "/instagram-font-generator/",
    status: "live",
    icon: "type",
  },
  {
    slug: "instagram-highlights-viewer",
    name: "Instagram Highlights Viewer",
    shortDescription:
      "View public Instagram Highlights by username — browse covers, stories, and download photos. No Instagram login.",
    href: "/instagram-highlights-viewer/",
    status: "live",
    icon: "sparkles",
  },
  {
    slug: "instagram-grid-maker",
    name: "Instagram Grid Maker",
    shortDescription:
      "Split one photo into a profile grid or carousel — crop, preview 3:4 thumbnails, download tiles in your browser.",
    href: "/instagram-grid-maker/",
    status: "live",
    icon: "layout-grid",
  },
  {
    slug: "threads-unfollow-tracker",
    name: "Threads Unfollow Tracker",
    shortDescription:
      "See who doesn’t follow you back on Threads from your official Meta export — local ZIP analysis, no login.",
    href: "/threads-unfollow-tracker/",
    status: "live",
    icon: "at-sign",
  },
  {
    slug: "instagram-engagement-rate-calculator",
    name: "Engagement Rate Calculator",
    shortDescription:
      "Calculate Instagram engagement rate by followers or by reach — free, no login, nothing uploaded.",
    href: "/instagram-engagement-rate-calculator/",
    status: "live",
    icon: "percent",
  },
  // PLACEHOLDER — do not uncomment until the tool is ready.
  // {
  //   slug: "example-tool-three",
  //   name: "Example Tool Three",
  //   shortDescription: "Short description for the third tool.",
  //   href: "/example-three/",
  //   status: "coming-soon",
  //   icon: "file-text",
  // },
  // PLACEHOLDER — do not uncomment until the tool is ready.
  // {
  //   slug: "example-tool-four",
  //   name: "Example Tool Four",
  //   shortDescription: "Short description for the fourth tool.",
  //   href: "/example-four/",
  //   status: "coming-soon",
  //   icon: "sparkles",
  // },
];

export function getTool(slug: string): ToolEntry | undefined {
  return tools.find((tool) => tool.slug === slug);
}

export function liveRelatedTools(currentSlug: string): ToolEntry[] {
  return tools.filter((tool) => tool.status === "live" && tool.slug !== currentSlug);
}

export { liveRelatedTools as relatedLiveTools };

function stripTrailingSlash(path: string): string {
  if (path.length > 1 && path.endsWith("/")) return path.slice(0, -1);
  return path;
}

/** True when this tool is the one the visitor is on (including nested routes). */
export function isToolActive(tool: ToolEntry, pathname: string): boolean {
  const path = stripTrailingSlash(pathname);
  const href = stripTrailingSlash(tool.href);
  if (href === "/") {
    return path === "/" || path === "/analyze";
  }
  return path === href || path.startsWith(`${href}/`);
}
