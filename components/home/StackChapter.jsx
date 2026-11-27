"use client";
import { modules, education, trainings } from "@/data";
import { tr, format, formatMonth, formatNumber } from "@/lib/i18n";
import { useLang } from "../LangProvider";
import Chapter from "../layout/Chapter";
import Grid from "../layout/Grid";
import { chip, monoLabel } from "../ui/styles";

const CATEGORY_ORDER = ["backend", "frontend", "data", "integration", "method"];

export default function StackChapter() {
  const { t, lang } = useLang();
  const chapter = t.chapters.find((c) => c.id === "stack");
  const s = t.stack;

  return (
    <Chapter id={chapter.id} number={chapter.number} title={chapter.title}>
      {/* Fase 3B: Architecture Server Rack + GitHub Telemetry (replaces the static module list below) */}
      <Grid className="gap-y-12">
        <section aria-labelledby="modules-title" className="col-span-4 md:col-span-6 lg:col-span-7">
          <h3 id="modules-title" className="text-2xl font-bold">{s.modulesTitle}</h3>
          <p className="mt-2 text-sm text-muted">{s.modulesNote}</p>
          <dl className="mt-6 divide-y divide-line border-y border-line">
            {CATEGORY_ORDER.map((cat) => {
              const items = modules.filter((m) => m.category === cat);
              if (!items.length) return null;
              return (
                <div key={cat} className="grid gap-2 py-4 sm:grid-cols-[9rem_1fr] sm:gap-4">
                  <dt className={monoLabel}>{s.categories[cat]}</dt>
                  <dd>
                    <ul className="flex flex-wrap gap-1.5">
                      {items.map((m) => (
                        <li key={m.id} className={chip}>{m.label}</li>
                      ))}
                    </ul>
                  </dd>
                </div>
              );
            })}
          </dl>
        </section>

        <section aria-labelledby="education-title" className="col-span-4 md:col-span-6 lg:col-span-5">
          <h3 id="education-title" className="text-2xl font-bold">{s.educationTitle}</h3>
          <div className="mt-6 rounded-lg border border-line bg-surface p-5">
            <p className="font-medium">{education.school}</p>
            <p className="mt-1 text-sm text-muted">{tr(education.degree, lang)}</p>
            <p className="mt-1 font-mono text-sm text-muted">
              {education.start} – {education.end}
            </p>
            <div className="mt-5 flex items-baseline gap-3 border-t border-line pt-4">
              <span className="font-mono text-3xl text-accent tabular-nums">{formatNumber(education.gpa, lang)}</span>
              <span className="font-mono text-sm text-muted">
                / {formatNumber(education.gpaScale, lang)} {s.gpaLabel}
              </span>
            </div>
            <p className="mt-2 text-sm text-muted">{format(s.graduated, { date: formatMonth(education.graduated, lang) })}</p>
          </div>
        </section>
      </Grid>

      <section aria-labelledby="training-title" className="mt-16">
        <h3 id="training-title" className="text-2xl font-bold">{s.trainingTitle}</h3>
        <p className="mt-2 text-sm text-muted">{format(s.trainingNote, { n: trainings.length })}</p>
        <ol className="mt-6 border-t border-line">
          {trainings.map((tr_) => (
            <li
              key={tr_.id}
              className="grid gap-1 border-b border-line py-4 sm:grid-cols-[7rem_1fr] sm:gap-6 lg:grid-cols-[7rem_18rem_1fr]"
            >
              <time dateTime={tr_.date} className="font-mono text-sm text-muted tabular-nums">
                {formatMonth(tr_.date, lang)}
              </time>
              <span className="font-medium">{tr_.name}</span>
              <span className="text-sm text-muted sm:col-start-2 lg:col-start-auto">{tr(tr_.topics, lang)}</span>
            </li>
          ))}
        </ol>
      </section>
    </Chapter>
  );
}
