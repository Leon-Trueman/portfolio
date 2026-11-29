"use client";
// Single place that registers GSAP plugins. Import gsap / plugins from here in client components.
// SplitText and ScrambleText ship free with gsap ≥ 3.13 (no extra dependency).
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { ScrambleTextPlugin } from "gsap/ScrambleTextPlugin";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger, SplitText, ScrambleTextPlugin);
  // No automatic full refresh on window "load": every image has width/height, and SmoothScroll refreshes
  // once when the fonts are ready. Saves one full-page layout during start-up.
  ScrollTrigger.config({ autoRefreshEvents: "visibilitychange,DOMContentLoaded,resize" });
}

/** gsap.matchMedia condition: every scroll / type animation is off with reduced motion. */
export const MOTION_OK = "(prefers-reduced-motion: no-preference)";
/** Cursor effects (magnetic buttons, reactive letters, thumbnails) only with a real mouse. */
export const FINE_POINTER = `${MOTION_OK} and (hover: hover) and (pointer: fine)`;

export const motionOk = () => typeof window !== "undefined" && window.matchMedia(MOTION_OK).matches;

export { gsap, ScrollTrigger, SplitText };

/** Run `fn` when the browser is idle (spreads animation setup out of the hydration task).
 *  Returns a cancel function. */
export function afterIdle(fn, timeout = 1200) {
  if (typeof window.requestIdleCallback === "function") {
    const id = window.requestIdleCallback(fn, { timeout });
    return () => window.cancelIdleCallback(id);
  }
  const t = setTimeout(fn, 120);
  return () => clearTimeout(t);
}

/** Inside a gsap.matchMedia / context callback: defer `fn` to idle time but keep everything it creates
 *  (and the cleanup it returns) inside the context, so a revert still undoes it. */
export function deferIn(ctx, fn) {
  return afterIdle(ctx.add(null, fn)); // named form (null) returns the wrapped fn instead of running it now
}
