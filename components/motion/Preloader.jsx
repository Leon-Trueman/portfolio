"use client";
import { useEffect, useRef } from "react";
import { useLang } from "../LangProvider";
import { gsap } from "./gsap";
import Logo from "../ui/Logo";
import { lockScroll, unlockScroll } from "@/lib/scroll";

// Session key; also read by the inline boot script in app/layout.jsx.
export const BOOT_KEY = "leon-boot";
/** Inline <head> script: marks html[data-boot] on the first visit of the session (motion allowed only),
 *  before the first paint, so the overlay shows from the start without a flash of the page. */
export const bootScript = `try{if(!sessionStorage.getItem("${BOOT_KEY}")&&matchMedia("(prefers-reduced-motion: no-preference)").matches)document.documentElement.dataset.boot="1"}catch(e){}`;

// Preloader: the elegant LT draws itself (≈ 0.8 s), then "Halo · Hello" alternate, then the curtain rises (≈ 2 s). Once per session,
// skippable by click or any key, never shown with reduced motion. The page is always rendered behind it
// (it is only an overlay), so it does not block LCP or SEO.
export default function Preloader() {
  const { t } = useLang();
  const ref = useRef(null);
  const wordRef = useRef(null);
  const logoRef = useRef(null);
  const words = t.preloader.words;

  useEffect(() => {
    const root = document.documentElement;
    if (!root.dataset.boot) return;
    try {
      sessionStorage.setItem(BOOT_KEY, "1");
    } catch {}
    lockScroll();
    const el = ref.current;
    const word = wordRef.current;
    let i = 0;
    const tl = gsap.timeline({
      onComplete: () => {
        delete root.dataset.boot;
        unlockScroll();
        el.style.display = "none";
        window.dispatchEvent(new Event("boot:done"));
      },
    });
    // 1. The elegant LT draws itself (≈ 0.8 s): outlines trace in, then the fill comes in.
    const parts = [...logoRef.current.querySelectorAll("[data-logo-part]")];
    parts.forEach((p) => {
      const len = p.getTotalLength();
      gsap.set(p, { strokeWidth: 0.6, strokeDasharray: len, strokeDashoffset: len, fillOpacity: 0 });
    });
    gsap.set(word.parentElement, { autoAlpha: 0 });
    tl.to(parts, { strokeDashoffset: 0, duration: 0.55, ease: "power2.inOut", stagger: 0.08 });
    tl.to(parts, { fillOpacity: 1, strokeWidth: 0, duration: 0.2, ease: "power1.out" }, "-=0.12");
    tl.set(word.parentElement, { autoAlpha: 1 });
    // 2. Then 4 words × 0.18 s, then the curtain (0.45 s): ≈ 2 s in total.
    for (let n = 0; n < 4; n++) {
      tl.call(() => {
        word.textContent = words[i++ % words.length];
        word.lang = word.textContent === "Halo" ? "id" : "en";
      });
      tl.fromTo(word, { "--wght": 200, yPercent: 30, autoAlpha: 0 }, { "--wght": 820, yPercent: 0, autoAlpha: 1, duration: 0.16, ease: "power2.out" });
      tl.to({}, { duration: 0.02 });
    }
    tl.to(el, { yPercent: -100, borderBottomLeftRadius: "50% 14vh", borderBottomRightRadius: "50% 14vh", duration: 0.45, ease: "power3.inOut" });

    const skip = () => tl.progress(1);
    el.addEventListener("click", skip);
    window.addEventListener("keydown", skip, { once: true });
    return () => {
      el.removeEventListener("click", skip);
      window.removeEventListener("keydown", skip);
      if (tl.progress() < 1) tl.progress(1);
    };
    // Runs once on load; the words are the same in both languages.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div ref={ref} aria-hidden="true" className="boot-overlay theme-navy fixed inset-0 z-[90] grid cursor-pointer place-items-center bg-bg text-text">
      <div className="flex flex-col items-center gap-[4svh]">
      <Logo svgRef={logoRef} tone="cream" className="size-[clamp(4.5rem,11vw,7.5rem)]" />
      <p className="flex items-center gap-[0.35em] text-[clamp(3rem,12vw,10rem)] leading-none">
        <span className="inline-block size-[0.22em] rounded-full bg-graphic" />
        <span ref={wordRef} lang="id" className="font-display-xl inline-block">
          {words[0]}
        </span>
      </p>
      </div>
      <p className="absolute bottom-8 font-mono text-xs uppercase tracking-[0.12em] text-muted">{t.preloader.skip}</p>
    </div>
  );
}
