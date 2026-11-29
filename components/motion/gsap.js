"use client";
// Single place that registers GSAP plugins. Import gsap / plugins from here in client components.
// SplitText and ScrambleText ship free with gsap ≥ 3.13 (no extra dependency).
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { ScrambleTextPlugin } from "gsap/ScrambleTextPlugin";

if (typeof window !== "undefined") gsap.registerPlugin(ScrollTrigger, SplitText, ScrambleTextPlugin);

/** gsap.matchMedia condition: every scroll / type animation is off with reduced motion. */
export const MOTION_OK = "(prefers-reduced-motion: no-preference)";
/** Cursor effects (magnetic buttons, reactive letters, thumbnails) only with a real mouse. */
export const FINE_POINTER = `${MOTION_OK} and (hover: hover) and (pointer: fine)`;

export const motionOk = () => typeof window !== "undefined" && window.matchMedia(MOTION_OK).matches;

export { gsap, ScrollTrigger, SplitText };
