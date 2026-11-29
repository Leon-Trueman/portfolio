"use client";
import { useEffect } from "react";
import Lenis from "lenis";
import { gsap, ScrollTrigger, MOTION_OK } from "./gsap";
import { setLenis } from "@/lib/scroll";

// Lenis smooth scrolling, driven by the GSAP ticker so ScrollTrigger stays in sync.
// Only with prefers-reduced-motion: no-preference; switches off live when the setting changes.
export default function SmoothScroll() {
  useEffect(() => {
    const mm = gsap.matchMedia();
    mm.add(MOTION_OK, () => {
      const lenis = new Lenis({
        lerp: 0.12,
        anchors: false,
        // Dialogs, the drawer and scrollable boxes keep native scrolling.
        prevent: (node) => !!node.closest?.("dialog, [data-lenis-prevent]"),
      });
      setLenis(lenis);
      lenis.on("scroll", ScrollTrigger.update);
      const raf = (time) => lenis.raf(time * 1000);
      gsap.ticker.add(raf);
      gsap.ticker.lagSmoothing(0);
      return () => {
        gsap.ticker.remove(raf);
        setLenis(null);
        lenis.destroy();
      };
    });
    // Font swap changes the giant type's size: recompute every trigger once fonts are in.
    document.fonts?.ready.then(() => ScrollTrigger.refresh());
    return () => mm.revert();
  }, []);
  return null;
}
