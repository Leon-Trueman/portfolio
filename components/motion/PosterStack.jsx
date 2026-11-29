"use client";
import { useEffect } from "react";
import { gsap, ScrollTrigger, MOTION_OK } from "./gsap";

// "Color blocks stack up": while poster N+1 rises into view, poster N's inner block sinks a little,
// shrinks slightly and darkens, so N+1 reads as a sheet laid on top of it.
// Only the inner block moves (the outer <section> stays put for every other scroll trigger), and its
// transform is cleared at progress 0 so nothing creates a containing block while the work track is pinned.
// Off with reduced motion and below 768px (plain scrolling there).
function apply(inner, p) {
  if (!inner) return;
  if (p <= 0) {
    inner.style.transform = "";
    inner.style.removeProperty("--exit");
    return;
  }
  const y = p * window.innerHeight * 0.28;
  inner.style.transform = `translate3d(0, ${y.toFixed(1)}px, 0) scale(${(1 - 0.045 * p).toFixed(4)})`;
  inner.style.setProperty("--exit", p.toFixed(3));
}

export default function PosterStack() {
  useEffect(() => {
    const mm = gsap.matchMedia();
    mm.add(`${MOTION_OK} and (min-width: 768px)`, () => {
      const sections = [...document.querySelectorAll("[data-poster]")];
      const inners = sections.map((s) => s.querySelector(":scope > .poster-inner"));
      sections.forEach((s, i) => (s.style.zIndex = String(i + 1)));
      inners.forEach((el) => el && (el.style.transformOrigin = "50% 0"));
      // Measure every trigger with untransformed blocks.
      const clear = () => inners.forEach((el) => apply(el, 0));
      ScrollTrigger.addEventListener("refreshInit", clear);
      const triggers = sections.slice(1).map((next, i) =>
        ScrollTrigger.create({
          trigger: next,
          start: "top bottom",
          end: "top top",
          onUpdate: (self) => apply(inners[i], self.progress),
          onRefresh: (self) => apply(inners[i], self.progress),
        }),
      );
      ScrollTrigger.sort();
      return () => {
        ScrollTrigger.removeEventListener("refreshInit", clear);
        triggers.forEach((st) => st.kill());
        clear();
        sections.forEach((s) => (s.style.zIndex = ""));
        inners.forEach((el) => el && (el.style.transformOrigin = ""));
      };
    });
    return () => mm.revert();
  }, []);
  return null;
}
