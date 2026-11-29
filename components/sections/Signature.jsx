"use client";
import { useEffect, useRef } from "react";
import { signature } from "@/data";
import { ScrollTrigger, gsap, MOTION_OK, deferIn } from "../motion/gsap";

const TOTAL_MS = 2500;

// Handwritten signature (data/signature.js, vectorized with scripts/vectorize-signature.mjs).
// Decorative (aria-hidden). Once in view, the outlines "write" themselves in ≈ 2.5 s, then fill in.
// Reduced motion / no JS: shown complete. Renders nothing while there is no signature.
export default function Signature({ className = "" }) {
  const ref = useRef(null);
  useEffect(() => {
    const svg = ref.current;
    if (!svg) return;
    const mm = gsap.matchMedia();
    mm.add(MOTION_OK, (ctx) => deferIn(ctx, () => {
      const paths = [...svg.querySelectorAll("path")];
      const lens = paths.map((p) => p.getTotalLength());
      const sum = lens.reduce((a, b) => a + b, 0) || 1;
      let at = 0;
      paths.forEach((p, i) => {
        const dur = (lens[i] / sum) * TOTAL_MS;
        p.style.setProperty("--len", `${lens[i]}`);
        p.style.strokeDasharray = `${lens[i]}`;
        p.style.setProperty("--dur", `${Math.max(120, dur)}ms`);
        p.style.setProperty("--delay", `${at}ms`);
        at += dur;
      });
      svg.dataset.sign = "off";
      const st = ScrollTrigger.create({ trigger: svg, start: "top 85%", once: true, onEnter: () => (svg.dataset.sign = "on") });
      return () => {
        st.kill();
        delete svg.dataset.sign;
        paths.forEach((p) => p.removeAttribute("style"));
      };
    }));
    return () => mm.revert();
  }, []);

  if (!signature) return null;
  // Outline stroke ≈ 1.5px at the rendered size, expressed in viewBox units.
  const strokeWidth = (Number(signature.viewBox.split(" ")[2]) / 150).toFixed(1);
  return (
    <svg ref={ref} viewBox={signature.viewBox} aria-hidden="true" focusable="false" className={className}>
      {signature.paths.map((d, i) => (
        <path key={i} d={d} className="fill-graphic stroke-graphic" fillRule="evenodd" strokeWidth={strokeWidth} strokeLinejoin="round" />
      ))}
    </svg>
  );
}
