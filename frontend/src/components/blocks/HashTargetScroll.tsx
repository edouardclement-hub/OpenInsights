"use client";

import { useEffect } from "react";

/**
 * Re-aligns a section opened through its own #link. The dashboard above takes
 * its full height only once the page is interactive, after the browser has
 * already scrolled, which would leave the reader short of the section.
 */
export function HashTargetScroll({ id }: { id: string }) {
  useEffect(() => {
    if (window.location.hash !== `#${id}`) return;
    // A restored scroll position (reload, back) is the reader's own: keep it.
    const nav = performance.getEntriesByType("navigation")[0] as
      | PerformanceNavigationTiming
      | undefined;
    if (nav && nav.type !== "navigate") return;
    let second = 0;
    const first = requestAnimationFrame(() => {
      second = requestAnimationFrame(() => document.getElementById(id)?.scrollIntoView());
    });
    return () => {
      cancelAnimationFrame(first);
      cancelAnimationFrame(second);
    };
  }, [id]);
  return null;
}
