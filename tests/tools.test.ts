import { describe, expect, it } from "vitest";
import { relatedLiveTools, tools, isToolActive } from "../src/content/tools";

describe("tools registry", () => {
  it("lists Unfollow Tracker as the live tool on /", () => {
    const tracker = tools.find((tool) => tool.slug === "unfollow-tracker");
    expect(tracker).toMatchObject({
      href: "/",
      status: "live",
      name: "Unfollow Tracker",
    });
  });

  it("lists Pending Requests Checker as live", () => {
    const pending = tools.find((tool) => tool.slug === "pending-requests");
    expect(pending).toMatchObject({
      href: "/pending-requests/",
      status: "live",
      name: "Pending Requests Checker",
    });
  });

  it("registers Instagram Font Generator as live and cross-links with Unfollow Tracker", () => {
    const font = tools.find((tool) => tool.slug === "instagram-font-generator");
    expect(font).toMatchObject({
      href: "/instagram-font-generator/",
      status: "live",
      name: "Instagram Font Generator",
      icon: "type",
    });
    expect(relatedLiveTools("instagram-font-generator").map((t) => t.slug)).toEqual([
      "unfollow-tracker",
      "pending-requests",
      "instagram-highlights-viewer",
      "instagram-grid-maker",
      "threads-unfollow-tracker",
      "instagram-engagement-rate-calculator",
    ]);
    expect(relatedLiveTools("unfollow-tracker").map((t) => t.slug)).toContain(
      "instagram-font-generator",
    );
    expect(relatedLiveTools("unfollow-tracker").map((t) => t.slug)).toContain("pending-requests");
    expect(relatedLiveTools("unfollow-tracker").map((t) => t.slug)).toContain(
      "instagram-highlights-viewer",
    );
    expect(relatedLiveTools("unfollow-tracker").map((t) => t.slug)).toContain(
      "instagram-grid-maker",
    );
    expect(relatedLiveTools("unfollow-tracker").map((t) => t.slug)).toContain(
      "threads-unfollow-tracker",
    );
  });

  it("registers Threads Unfollow Tracker as live", () => {
    const threads = tools.find((tool) => tool.slug === "threads-unfollow-tracker");
    expect(threads).toMatchObject({
      href: "/threads-unfollow-tracker/",
      status: "live",
      name: "Threads Unfollow Tracker",
      icon: "at-sign",
    });
    expect(isToolActive(threads!, "/threads-unfollow-tracker")).toBe(true);
    expect(isToolActive(threads!, "/")).toBe(false);
  });

  it("registers Engagement Rate Calculator as live", () => {
    const calc = tools.find((tool) => tool.slug === "instagram-engagement-rate-calculator");
    expect(calc).toMatchObject({
      href: "/instagram-engagement-rate-calculator/",
      status: "live",
      name: "Engagement Rate Calculator",
      icon: "percent",
    });
    expect(isToolActive(calc!, "/instagram-engagement-rate-calculator")).toBe(true);
    expect(isToolActive(calc!, "/instagram-engagement-rate-calculator/")).toBe(true);
    expect(isToolActive(calc!, "/")).toBe(false);
    expect(relatedLiveTools("unfollow-tracker").map((t) => t.slug)).toContain(
      "instagram-engagement-rate-calculator",
    );
  });

  it("registers Instagram Grid Maker as live", () => {
    const grid = tools.find((tool) => tool.slug === "instagram-grid-maker");
    expect(grid).toMatchObject({
      href: "/instagram-grid-maker/",
      status: "live",
      name: "Instagram Grid Maker",
      icon: "layout-grid",
    });
    expect(isToolActive(grid!, "/instagram-grid-maker")).toBe(true);
    expect(isToolActive(grid!, "/")).toBe(false);
  });

  it("registers Instagram Highlights Viewer as live", () => {
    const highlights = tools.find((tool) => tool.slug === "instagram-highlights-viewer");
    expect(highlights).toMatchObject({
      href: "/instagram-highlights-viewer/",
      status: "live",
      name: "Instagram Highlights Viewer",
      icon: "sparkles",
    });
    expect(isToolActive(highlights!, "/instagram-highlights-viewer")).toBe(true);
  });

  it("treats /instagram-font-generator as the Font Generator tool", () => {
    const font = tools.find((tool) => tool.slug === "instagram-font-generator");
    expect(font).toBeDefined();
    expect(isToolActive(font!, "/instagram-font-generator")).toBe(true);
    expect(isToolActive(font!, "/")).toBe(false);
  });

  it("treats / and /analyze as the Unfollow Tracker tool", () => {
    const tracker = tools.find((tool) => tool.slug === "unfollow-tracker");
    expect(tracker).toBeDefined();
    expect(isToolActive(tracker!, "/")).toBe(true);
    expect(isToolActive(tracker!, "/analyze")).toBe(true);
    expect(isToolActive(tracker!, "/guide")).toBe(false);
  });

  it("treats /pending-requests as the Pending Requests tool", () => {
    const pending = tools.find((tool) => tool.slug === "pending-requests");
    expect(pending).toBeDefined();
    expect(isToolActive(pending!, "/pending-requests")).toBe(true);
    expect(isToolActive(pending!, "/")).toBe(false);
  });
});
