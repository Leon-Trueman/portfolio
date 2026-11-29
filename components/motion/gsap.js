"use client";
// Single place that registers GSAP plugins. Import gsap / ScrollTrigger from here in client components.
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

if (typeof window !== "undefined") gsap.registerPlugin(ScrollTrigger);

/** gsap.matchMedia condition: every scroll animation is off with reduced motion. */
export const MOTION_OK = "(prefers-reduced-motion: no-preference)";

export { gsap, ScrollTrigger };
