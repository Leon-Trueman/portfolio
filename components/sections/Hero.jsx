"use client";
import { useEffect, useRef } from "react";
import { site } from "@/data";
import { tr } from "@/lib/i18n";
import { useLang } from "../LangProvider";
import Portrait from "../ui/Portrait";
import LocalClock from "../ui/LocalClock";
import { useMarquee, Scramble } from "../motion/Type";
import { gsap, MOTION_OK, FINE_POINTER } from "../motion/gsap";

const REPEATS = 3;
// Cursor reaction: letters near the pointer get thinner and wider (Archivo wght + wdth axes).
const RADIUS = 320;
const BASE = { wght: 820, wdth: 112 };
const NEAR = { wght: 380, wdth: 125 };

// 01 Hero (navy): giant marquee "LEON TRUEMAN —" in two synced layers, one behind and one in front of
// the portrait (sandwich: the front copy only shows the lower part of the letters).
export default function Hero() {
  const { t, lang } = useLang();
  const sectionRef = useRef(null);
  const backRef = useRef(null);
  const frontRef = useRef(null);
  useMarquee([backRef, frontRef], { speed: 55 });

  const segment = [...`${site.marqueeName} — `.toUpperCase()];

  // Letters react to the cursor (mouse only, motion OK).
  useEffect(() => {
    const section = sectionRef.current;
    const mm = gsap.matchMedia();
    mm.add(FINE_POINTER, () => {
      const back = [...backRef.current.querySelectorAll("[data-ci]")];
      const front = [...frontRef.current.querySelectorAll("[data-ci]")];
      let px = -1e4;
      let active = false;
      const set = (i, w, d) => {
        for (const el of [back[i], front[i]]) {
          el.style.setProperty("--wght", w.toFixed(0));
          el.style.setProperty("--wdth", d.toFixed(1));
        }
      };
      const tick = () => {
        if (!active) return;
        for (let i = 0; i < back.length; i++) {
          const r = back[i].getBoundingClientRect();
          if (r.right < 0 || r.left > innerWidth) continue;
          const k = Math.max(0, 1 - Math.abs(r.left + r.width / 2 - px) / RADIUS);
          const e = k * k * (3 - 2 * k); // smoothstep
          set(i, BASE.wght + (NEAR.wght - BASE.wght) * e, BASE.wdth + (NEAR.wdth - BASE.wdth) * e);
        }
      };
      const move = (e) => {
        px = e.clientX;
        active = true;
      };
      const leave = () => {
        active = false;
        back.forEach((_, i) => set(i, BASE.wght, BASE.wdth));
      };
      section.addEventListener("pointermove", move);
      section.addEventListener("pointerleave", leave);
      gsap.ticker.add(tick);
      return () => {
        section.removeEventListener("pointermove", move);
        section.removeEventListener("pointerleave", leave);
        gsap.ticker.remove(tick);
        for (const el of [...back, ...front]) {
          el.style.removeProperty("--wght");
          el.style.removeProperty("--wdth");
        }
      };
    });
    // Entrance after the preloader only (a returning visitor sees the hero as is).
    mm.add(MOTION_OK, () => {
      if (!document.documentElement.dataset.boot) return;
      const letters = [...backRef.current.querySelectorAll("[data-ci]"), ...frontRef.current.querySelectorAll("[data-ci]")];
      const tl = gsap.timeline({ paused: true });
      tl.from(letters, { yPercent: 105, duration: 1.1, ease: "expo.out", stagger: { each: 0.025, from: "start" } }, 0);
      tl.from("[data-hero-fade]", { autoAlpha: 0, y: 16, duration: 0.6, ease: "power2.out", stagger: 0.08 }, 0.35);
      const play = () => tl.play();
      window.addEventListener("boot:done", play, { once: true });
      return () => {
        window.removeEventListener("boot:done", play);
        tl.revert();
      };
    });
    return () => mm.revert();
  }, []);

  const track = (ref) => (
    <div ref={ref} className="flex w-max will-change-transform">
      {Array.from({ length: REPEATS }, (_, r) => (
        <span key={r} className="flex shrink-0 whitespace-pre">
          {segment.map((c, i) => (
            <span key={i} data-ci={r * segment.length + i} className="inline-block [transition:--wght_350ms,--wdth_350ms]">
              {c === " " ? " " : c}
            </span>
          ))}
        </span>
      ))}
    </div>
  );

  const layer = "font-display-xl pointer-events-none absolute inset-x-0 top-[71%] overflow-clip text-mega text-cream select-none motion-reduce:hidden sm:top-[44%]";

  return (
    <section
      ref={sectionRef}
      id="intro"
      tabIndex={-1}
      data-theme="navy"
      aria-labelledby="intro-title"
      className="theme-navy relative flex h-svh min-h-[600px] scroll-mt-0 flex-col overflow-clip bg-bg text-text focus:outline-none"
    >
      <h1 id="intro-title" className="sr-only">
        {site.name}, {t.role}
      </h1>

      {/* Behind the portrait */}
      <div aria-hidden="true" className={`${layer} z-0`}>
        {track(backRef)}
      </div>

      {/* Reduced motion: no marquee, the name sits still on two lines. */}
      <p aria-hidden="true" className="font-display-xl pointer-events-none absolute inset-x-0 top-[22%] z-0 hidden px-safe text-[16vw] leading-[0.82] text-cream motion-reduce:block">
        {site.marqueeName.split(" ").map((w) => (
          <span key={w} className="block">
            {w}
          </span>
        ))}
      </p>

      {/* Portrait: medium size, anchored to the bottom */}
      <div className={`absolute bottom-0 left-1/2 z-10 h-[64svh] max-h-[760px] w-auto -translate-x-1/2 sm:h-[72svh] ${site.heroPhoto ? "aspect-[3/4]" : "aspect-[400/480]"}`}>
        <Portrait priority className="h-full w-full" />
      </div>

      {/* In front of the portrait: only the lower part of the letters */}
      <div aria-hidden="true" className={`${layer} z-20 [clip-path:inset(70%_0_0_0)]`}>
        {track(frontRef)}
      </div>

      {/* Corners */}
      <div className="relative z-30 mt-auto px-safe pb-6 max-sm:bg-bg sm:pb-8">
        <div className="flex items-end justify-between gap-6 border-t border-line pt-4">
          <p data-hero-fade className="vf text-lg leading-tight [--wght:650] sm:text-2xl">
            {t.role}
            <span aria-hidden="true" className="text-graphic"> · </span>
            <span className="sr-only">, </span>
            {site.city}
          </p>
          <p data-hero-fade className="text-right font-mono text-xs leading-relaxed text-muted sm:text-sm">
            <Scramble text={`${t.hero.localTime} ${site.utcOffset}`} className="block uppercase tracking-[0.12em]" />
            <LocalClock timeZone={site.timeZone} className="text-base text-text sm:text-lg" />
          </p>
        </div>
      </div>

      {/* Availability, top left under the bar */}
      <p data-hero-fade className="absolute top-[calc(var(--topbar-h)+0.75rem)] left-0 z-30 flex items-center gap-2 px-safe font-mono text-xs uppercase tracking-[0.12em] text-muted">
        <span aria-hidden="true" className="size-2 rounded-full bg-graphic" />
        {tr(site.availability.label, lang)}
      </p>
    </section>
  );
}
