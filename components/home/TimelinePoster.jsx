"use client";
import { useEffect, useRef } from "react";
import { education, projects, trainings, thesis } from "@/data";
import { tr, format, formatDay, formatMonth, formatNumber, formatPeriod } from "@/lib/i18n";
import { useLang } from "../LangProvider";
import Poster from "../layout/Poster";
import { gsap, ScrollTrigger, MOTION_OK } from "../motion/gsap";
import { monoLabel } from "../ui/styles";

// Only data that exists: the NeverBux freelance period, the degree, and the LEPKOM courses. Newest first.
function useItems() {
  const { t, lang } = useLang();
  const neverbux = projects.find((p) => p.slug === "neverbux");
  const items = [
    {
      key: "neverbux",
      sort: neverbux.period.start,
      date: neverbux.period.start,
      when: formatPeriod(neverbux.period, lang, t.work.present),
      tag: t.timeline.tags.work,
      title: tr(neverbux.title, lang),
      sub: tr(neverbux.role, lang),
      detail: tr(neverbux.summary, lang),
    },
    {
      key: "education",
      sort: education.graduated,
      date: education.graduated,
      when: `${education.start} – ${education.end}`,
      tag: t.timeline.tags.education,
      title: education.school,
      sub: tr(education.degree, lang),
      detail: format(t.timeline.educationDetail, {
        gpa: formatNumber(education.gpa, lang),
        scale: formatNumber(education.gpaScale, lang),
        grade: thesis.grade,
        date: formatDay(education.graduated, lang),
      }),
      highlight: true,
    },
    ...trainings.map((x) => ({
      key: x.id,
      sort: x.date,
      date: x.date,
      when: formatMonth(x.date, lang),
      tag: t.timeline.tags.training,
      title: x.name,
      sub: x.issuer,
      detail: tr(x.topics, lang),
    })),
  ];
  return items.sort((a, b) => (a.sort < b.sort ? 1 : a.sort > b.sort ? -1 : 0));
}

// Poster 04 (glacier): the line draws itself while scrolling; items reveal once.
export default function TimelinePoster() {
  const { t, lang } = useLang();
  const chapter = t.chapters.find((c) => c.id === "timeline");
  const listRef = useRef(null);
  const lineRef = useRef(null);
  const items = useItems();
  const specs = [
    { label: t.spec.period, value: `${education.start} – ${t.work.present}` },
    { label: t.spec.gpa, value: formatNumber(education.gpa, lang) },
  ];

  useEffect(() => {
    const mm = gsap.matchMedia();
    mm.add(MOTION_OK, () => {
      const list = listRef.current;
      gsap.fromTo(
        lineRef.current,
        { scaleY: 0 },
        { scaleY: 1, ease: "none", scrollTrigger: { trigger: list, start: "top 75%", end: "bottom 60%", scrub: true } },
      );
      const rows = [...list.querySelectorAll("[data-row]")];
      rows.forEach((el) => (el.dataset.reveal = "off"));
      const triggers = rows.map((el) =>
        ScrollTrigger.create({ trigger: el, start: "top 88%", once: true, onEnter: () => (el.dataset.reveal = "on") }),
      );
      return () => {
        triggers.forEach((st) => st.kill());
        rows.forEach((el) => delete el.dataset.reveal);
      };
    });
    return () => mm.revert();
  }, []);

  return (
    <Poster id={chapter.id} number={chapter.number} title={chapter.title} theme="glacier" specs={specs}>
      <p className="mt-6 max-w-[38rem] text-muted">{t.timeline.note}</p>
      <ol ref={listRef} className="relative mt-12 lg:mt-16">
        {/* The line: a static track plus the part that draws itself. */}
        <span aria-hidden="true" className="absolute top-2 bottom-2 left-[0.3125rem] w-0.5 bg-line md:left-[calc(9rem+0.3125rem)]" />
        <span
          ref={lineRef}
          aria-hidden="true"
          className="absolute top-2 bottom-2 left-[0.3125rem] w-0.5 origin-top bg-text md:left-[calc(9rem+0.3125rem)]"
        />
        {items.map((it) => (
          <li key={it.key} data-row className="relative grid gap-y-1 pb-10 pl-8 last:pb-0 md:grid-cols-[9rem_minmax(0,1fr)] md:pl-0">
            <time dateTime={it.date} className="font-mono text-sm font-medium tabular-nums md:pt-0.5 md:pr-8 md:text-right">
              {it.when}
            </time>
            <span
              aria-hidden="true"
              className={`absolute top-1 left-0 size-3 border-2 border-text md:left-[9rem] ${it.highlight ? "bg-text" : "bg-bg"}`}
            />
            <div className="min-w-0 md:pl-8">
              <p className={`${monoLabel} flex flex-wrap items-center gap-x-3`}>
                <span className="border border-line-strong px-1.5 py-0.5 text-text">{it.tag}</span>
                <span className="normal-case tracking-normal">{it.sub}</span>
              </p>
              <h3 className={`mt-2 font-bold text-balance ${it.highlight ? "text-3xl" : "text-xl"}`}>{it.title}</h3>
              <p className="mt-1.5 max-w-[46rem] text-sm text-muted">{it.detail}</p>
            </div>
          </li>
        ))}
      </ol>
    </Poster>
  );
}
