"use client";
import { useEffect, useRef, useState } from "react";
import { tr, format, formatMonth } from "@/lib/i18n";
import { useLang } from "../LangProvider";
import Shot from "../ui/Shot";
import { shots } from "@/data";
import { Scramble, SplitReveal } from "../motion/Type";
import { gsap, FINE_POINTER } from "../motion/gsap";
import { CATEGORY_ORDER, DEFAULT_SELECTED, indexModules, isDefaultSelection, projectsUsing, projectsUsingAll, trainingsFor } from "@/lib/rack";
import { btn, monoLabel } from "../ui/styles";

const pad2 = (n) => String(n).padStart(2, "0");

// 05 Stack (cream): a giant typographic index of every tool with an honest source. Hover / focus a name:
// it gets heavier and its projects show up (plus a screenshot thumbnail that follows the mouse).
// Select names (aria-pressed) to filter: projects that use ALL of them + related training (rack logic).
export default function Stack() {
  const { t, lang } = useLang();
  const s = t.stack;
  const chapter = t.chapters.find((c) => c.id === "stack");
  const [selected, setSelected] = useState(DEFAULT_SELECTED);
  const [hovered, setHovered] = useState(null);
  const sectionRef = useRef(null);
  const thumbRef = useRef(null);

  const toggle = (id) => setSelected((list) => (list.includes(id) ? list.filter((x) => x !== id) : [...list, id]));
  const matches = projectsUsingAll(selected);
  const training = trainingsFor(selected);
  const hoverProjects = hovered ? projectsUsing(hovered) : [];
  const thumbProject = hoverProjects.find((p) => shots[p.slug]);

  // Thumbnail follows the cursor (mouse only, motion OK).
  useEffect(() => {
    const mm = gsap.matchMedia();
    mm.add(FINE_POINTER, () => {
      const el = thumbRef.current;
      const xTo = gsap.quickTo(el, "x", { duration: 0.45, ease: "power3.out" });
      const yTo = gsap.quickTo(el, "y", { duration: 0.45, ease: "power3.out" });
      const move = (e) => {
        xTo(e.clientX + 24);
        yTo(e.clientY - 80);
      };
      const section = sectionRef.current;
      section.addEventListener("pointermove", move);
      return () => section.removeEventListener("pointermove", move);
    });
    return () => mm.revert();
  }, []);

  return (
    <section ref={sectionRef} id="stack" tabIndex={-1} data-theme="cream" aria-labelledby="stack-title" className="theme-cream relative scroll-mt-0 border-t border-line bg-bg px-safe py-24 text-text focus:outline-none sm:py-36">
      <div className="mx-auto max-w-[1600px]">
        <p className={monoLabel}>
          <Scramble text={`${chapter.number} — ${s.eyebrow}`} />
        </p>
        <SplitReveal as="h2" id="stack-title" className="font-display-xl mt-6 text-giant leading-[0.84]">
          {chapter.title}
        </SplitReveal>
        <p className="mt-8 max-w-[60ch] text-lg text-muted">{s.note}</p>

        <div className="mt-14 grid gap-12 lg:grid-cols-12">
          {/* The index */}
          <div className="lg:col-span-8" onPointerLeave={() => setHovered(null)}>
            {CATEGORY_ORDER.map((cat) => {
              const items = indexModules.filter((m) => m.category === cat);
              if (!items.length) return null;
              return (
                <div key={cat} className="border-t border-line py-5 first:border-t-0 first:pt-0">
                  <h3 className={`${monoLabel} mb-2`}>{s.categories[cat]}</h3>
                  <ul className="flex flex-wrap items-baseline gap-x-[0.35em] text-[clamp(1.875rem,4.4vw,5rem)] leading-[1.02] tracking-[-0.035em]">
                    {items.map((m) => {
                      const on = selected.includes(m.id);
                      const used = projectsUsing(m.id);
                      return (
                        <li key={m.id} className="after:ml-[0.35em] after:font-light after:text-line after:content-['/'] last:after:content-none">
                          <button
                            type="button"
                            aria-pressed={on}
                            aria-describedby={`stack-${m.id}-desc`}
                            onClick={() => toggle(m.id)}
                            onPointerEnter={() => setHovered(m.id)}
                            onFocus={() => setHovered(m.id)}
                            onBlur={() => setHovered(null)}
                            className={`vf cursor-pointer text-left transition-[--wght,color] duration-300 ease-out hover:[--wght:860] focus-visible:[--wght:860] ${
                              on ? "text-accent [--wght:800]" : "text-text [--wght:300]"
                            }`}
                          >
                            {m.label}
                            {on && <span aria-hidden="true" className="ml-1 inline-block size-[0.18em] translate-y-[-0.6em] rounded-full bg-graphic" />}
                          </button>
                          <span id={`stack-${m.id}-desc`} className="sr-only">
                            {used.length ? `${s.usedIn}: ${used.map((p) => tr(p.title, lang)).join(", ")}` : s.trainingOnly}
                          </span>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              );
            })}
          </div>

          {/* Hover info + filter result */}
          <aside className="lg:col-span-4">
            <div className="lg:sticky lg:top-[calc(var(--topbar-h)+1.5rem)]">
              <div aria-hidden="true" className="border-t border-text pt-4">
                <p className={monoLabel}>{s.usedIn}</p>
                <p key={hovered || "none"} className="vf mt-2 line-clamp-2 h-[2.5em] animate-fade-in text-2xl leading-[1.25] [--wght:700]">
                  {hovered ? (hoverProjects.length ? hoverProjects.map((p) => tr(p.title, lang)).join(" · ") : s.trainingOnly) : "—"}
                </p>
              </div>

              <div aria-live="polite" className="mt-10 border-t border-line pt-4">
                <div className="flex items-baseline justify-between gap-4">
                  <p className={monoLabel}>
                    {s.selected} <span className="text-text">{pad2(selected.length)}</span>
                  </p>
                  <button type="button" className={btn.small} onClick={() => setSelected(DEFAULT_SELECTED)} disabled={isDefaultSelection(selected)}>
                    {s.reset}
                  </button>
                </div>
                {!selected.length ? (
                  <p className="mt-4 text-muted">{s.idle}</p>
                ) : (
                  <>
                    <h3 className={`${monoLabel} mt-6`}>{s.projectsLabel}</h3>
                    {matches.length ? (
                      <ul className="mt-2">
                        {matches.map((p) => (
                          <li key={p.slug} className="border-b border-line">
                            <a href={`#${p.slug}`} className="vf flex items-baseline justify-between gap-4 py-3 text-xl no-underline transition-[--wght,color] duration-200 [--wght:600] hover:text-accent hover:[--wght:800]">
                              {tr(p.title, lang)}
                              <span aria-hidden="true" className="font-mono text-xs text-muted">
                                {pad2(p.slot)} →
                              </span>
                            </a>
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className="mt-3 text-muted">{s.noProjects}</p>
                    )}
                    {training.length > 0 && (
                      <>
                        <h3 className={`${monoLabel} mt-8`}>{s.trainingLabel}</h3>
                        <ul className="mt-2">
                          {training.map((x) => (
                            <li key={x.id} className="flex items-baseline justify-between gap-4 border-b border-line py-2.5">
                              <span>{x.name}</span>
                              <span className="font-mono text-xs text-muted">{formatMonth(x.date, lang)}</span>
                            </li>
                          ))}
                        </ul>
                      </>
                    )}
                  </>
                )}
                <p className="mt-6 font-mono text-xs text-muted">{format(s.count, { n: indexModules.length })}</p>
              </div>
            </div>
          </aside>
        </div>
      </div>

      {/* Cursor thumbnail (decorative) */}
      <div ref={thumbRef} aria-hidden="true" className="pointer-events-none fixed top-0 left-0 z-40 hidden w-64 [@media(hover:hover)_and_(pointer:fine)]:block motion-reduce:!hidden">
        <div className={`-rotate-3 transition-[opacity,scale] duration-200 ${thumbProject ? "scale-100 opacity-100" : "scale-90 opacity-0"}`}>
          {thumbProject && <Shot key={thumbProject.slug} slug={thumbProject.slug} sizes="256px" />}
        </div>
      </div>
    </section>
  );
}
