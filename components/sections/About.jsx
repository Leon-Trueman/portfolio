"use client";
import { useEffect, useRef } from "react";
import { useLang } from "../LangProvider";
import RoundButton from "../ui/RoundButton";
import { Scramble, splitKeywords } from "../motion/Type";
import { gsap, MOTION_OK, deferIn } from "../motion/gsap";
import { monoLabel } from "../ui/styles";

// 02 About (cream): one big sentence. Words rise out of their masks once, and their weight follows the
// scroll (thin → heavy, word by word; color stays, so contrast never drops). Keywords are orange (large bold type only).
export default function About() {
  const { t } = useLang();
  const ref = useRef(null);
  const parts = splitKeywords(t.about.statement);

  useEffect(() => {
    const el = ref.current;
    const mm = gsap.matchMedia();
    mm.add(MOTION_OK, (ctx) => deferIn(ctx, () => {
      const words = el.querySelectorAll("[data-word]");
      gsap.from(words, { yPercent: 110, duration: 0.9, ease: "expo.out", stagger: 0.035, scrollTrigger: { trigger: el, start: "top 80%", once: true } });
      gsap.fromTo(
        words,
        { "--wght": 200 },
        { "--wght": 760, ease: "none", stagger: 0.08, scrollTrigger: { trigger: el, start: "top 75%", end: "bottom 45%", scrub: 0.6 } },
      );
    }));
    return () => mm.revert();
  }, [t.about.statement]);

  // Words (keeping the spaces) inside masks; the statement is read as one sentence.
  let n = 0;
  const words = parts.flatMap((p, pi) =>
    p.text.split(/(\s+)/).map((w, wi) =>
      /^\s+$/.test(w) || !w ? (
        w
      ) : (
        <span key={`${pi}-${wi}`} className="split-mask">
          <span data-word={n++} className={`vf inline-block [--wght:760] ${p.key ? "text-graphic" : ""}`}>
            {w}
          </span>
        </span>
      ),
    ),
  );

  return (
    <section id="about" tabIndex={-1} data-theme="cream" aria-labelledby="about-title" className="theme-cream relative scroll-mt-0 bg-bg px-safe py-28 text-text focus:outline-none sm:py-40">
      <div className="mx-auto max-w-[1600px]">
        <h2 id="about-title" className={monoLabel}>
          <Scramble text={`${t.chapters[1].number} — ${t.chapters[1].title}`} />
        </h2>
        <p ref={ref} key={t.about.statement} className="mt-8 max-w-[22ch] text-statement tracking-[-0.03em] text-balance sm:max-w-[24ch]">
          {words}
        </p>
        <div className="mt-14 grid gap-10 sm:mt-20 sm:grid-cols-[1fr_auto] sm:items-end">
          <p className="max-w-[46ch] border-t border-line pt-5 text-lg text-muted">{t.intro}</p>
          <RoundButton href="#journey">{t.about.button}</RoundButton>
        </div>
      </div>
    </section>
  );
}
