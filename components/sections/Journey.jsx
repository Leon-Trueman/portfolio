"use client";
import { education, projects, trainings } from "@/data";
import { tr, format, formatMonth, formatDay, formatNumber, formatPeriod } from "@/lib/i18n";
import { useLang } from "../LangProvider";
import { FillWipe, Scramble, SplitReveal } from "../motion/Type";
import { monoLabel } from "../ui/styles";

const neverbux = projects.find((p) => p.slug === "neverbux");

// Entries from data only, newest first: freelance (NeverBux), graduation, LEPKOM courses, study start.
function useEntries() {
  const { t, lang } = useLang();
  const j = t.journey;
  const degree = tr(education.degree, lang);
  const entries = [
    {
      key: "neverbux",
      sort: neverbux.period.start,
      tag: j.tags.work,
      date: formatPeriod(neverbux.period, lang, t.work.present),
      title: j.freelanceTitle,
      detail: tr(neverbux.summary, lang),
    },
    {
      key: "graduated",
      sort: education.graduated,
      tag: j.tags.education,
      date: formatDay(education.graduated, lang),
      title: format(j.graduated, { degree }),
      detail: `${education.school} · ${format(j.educationDetail, { gpa: formatNumber(education.gpa, lang), scale: education.gpaScale, grade: education.thesisGrade })}`,
    },
    ...trainings.map((x) => ({
      key: x.id,
      sort: x.date,
      tag: j.tags.training,
      date: formatMonth(x.date, lang),
      title: x.name,
      detail: `${x.issuer} · ${tr(x.topics, lang)}`,
    })),
    {
      key: "started",
      sort: education.start,
      tag: j.tags.education,
      date: education.start,
      title: format(j.started, { degree }),
      detail: education.school,
    },
  ].sort((a, b) => (a.sort < b.sort ? 1 : -1));
  const years = [...new Set(entries.map((e) => e.sort.slice(0, 4)))];
  return years.map((y) => ({ year: y, items: entries.filter((e) => e.sort.startsWith(y)) }));
}

// 06 Journey (glacier, the only glacier section): giant outline year sticky on the left (fills in while
// its group is on screen), text items with hair-lines on the right.
export default function Journey() {
  const { t } = useLang();
  const chapter = t.chapters.find((c) => c.id === "journey");
  const groups = useEntries();
  return (
    <section id="journey" tabIndex={-1} data-theme="glacier" aria-labelledby="journey-title" className="theme-glacier relative scroll-mt-0 bg-bg px-safe py-24 text-text focus:outline-none sm:py-36">
      <div className="mx-auto max-w-[1600px]">
        <p className={monoLabel}>
          <Scramble text={`${chapter.number} — ${t.journey.eyebrow}`} />
        </p>
        <SplitReveal as="h2" id="journey-title" className="font-display-xl mt-6 text-giant leading-[0.84]">
          {chapter.title}
        </SplitReveal>
        <p className="mt-8 max-w-[52ch] text-lg text-muted">{t.journey.note}</p>

        <ol className="mt-16">
          {groups.map((g) => (
            <li key={g.year} className="grid gap-x-10 border-t border-text py-8 md:grid-cols-12">
              <div className="md:col-span-5">
                <FillWipe
                  aria-hidden="true"
                  start="top 75%"
                  end="top 35%"
                  className="font-display-xl block text-[clamp(4.5rem,13vw,13rem)] leading-[0.82] md:sticky md:top-[calc(var(--topbar-h)+1rem)] [--stroke:2px]"
                >
                  {g.year}
                </FillWipe>
                <h3 className="sr-only">{g.year}</h3>
              </div>
              <ol className="mt-6 md:col-span-7 md:mt-2">
                {g.items.map((e) => (
                  <li key={e.key} className="grid gap-x-6 gap-y-1 border-b border-line py-5 first:pt-0 sm:grid-cols-[9rem_1fr]">
                    <p className="font-mono text-xs uppercase tracking-[0.12em] text-muted">
                      {e.date}
                      <span className="block text-text">{e.tag}</span>
                    </p>
                    <div>
                      <p className="vf text-[clamp(1.375rem,2.2vw,2rem)] leading-tight tracking-[-0.02em] [--wght:700]">{e.title}</p>
                      <p className="mt-2 max-w-[62ch] text-muted">{e.detail}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
