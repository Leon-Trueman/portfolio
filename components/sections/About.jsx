"use client";
import { useEffect, useRef } from "react";
import { education, site } from "@/data";
import { format, formatNumber } from "@/lib/i18n";
import { useLang } from "../LangProvider";
import RoundButton from "../ui/RoundButton";
import { Scramble, splitKeywords } from "../motion/Type";
import { gsap, MOTION_OK, deferIn } from "../motion/gsap";
import { monoLabel } from "../ui/styles";

// 02 About (cream): one big sentence. Words rise out of their masks once, and their weight follows the
// scroll (thin → heavy, word by word; color stays, so contrast never drops). Keywords are orange (large bold type only).
export default function About() {
  const { t, lang } = useLang();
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

  // Words inside masks; the statement is read as one sentence. Pieces with no space between them (a keyword and
  // the comma after it) share one mask, so a line can never start with the punctuation.
  const groups = [];
  let glue = false; // the previous piece did not end with a space
  for (const p of parts) {
    for (const tok of p.text.split(/(\s+)/)) {
      if (!tok) continue;
      if (/^\s+$/.test(tok)) {
        groups.push(tok);
        glue = false;
        continue;
      }
      const chunk = { text: tok, key: p.key };
      const last = groups[groups.length - 1];
      if (glue && Array.isArray(last)) last.push(chunk);
      else groups.push([chunk]);
      glue = true;
    }
  }
  let n = 0;
  const words = groups.map((g, gi) =>
    typeof g === "string" ? (
      g
    ) : (
      <span key={gi} className="split-mask">
        <span data-word={n++} className="vf inline-block [--wght:760]">
          {g.map((c, ci) => (
            <span key={ci} className={c.key ? "text-graphic" : undefined}>
              {c.text}
            </span>
          ))}
        </span>
      </span>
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
          <div className="max-w-[58ch] border-t border-line pt-6">
            <p className="text-xl leading-relaxed text-text sm:text-[1.375rem]">{t.about.bio}</p>
            <ul className="mt-6 flex flex-wrap gap-x-3 gap-y-1 font-mono text-xs uppercase tracking-[0.1em] text-muted">
              {t.about.facts.map((f) => (
                <li key={f} className="after:ml-3 after:text-accent after:content-['·'] last:after:content-none">
                  {format(f, { gpa: formatNumber(education.gpa, lang), city: site.city, utc: site.utcOffset })}
                </li>
              ))}
            </ul>
          </div>
          <RoundButton href="#journey">{t.about.button}</RoundButton>
        </div>
      </div>
    </section>
  );
}
