"use client";
import { education, trainings } from "@/data";
import { tr, format, formatMonth, formatNumber } from "@/lib/i18n";
import { useLang } from "../LangProvider";
import Chapter from "../layout/Chapter";
import Grid from "../layout/Grid";
import ServerRack from "../stack/ServerRack";
import GitHubTelemetry from "../stack/GitHubTelemetry";

// `github` comes from the server (lib/github.js via app/page.jsx); null → fallback card.
export default function StackChapter({ github }) {
  const { t, lang } = useLang();
  const chapter = t.chapters.find((c) => c.id === "stack");
  const s = t.stack;

  return (
    <Chapter id={chapter.id} number={chapter.number} title={chapter.title}>
      <ServerRack />

      <div className="mt-20">
        <GitHubTelemetry data={github} />
      </div>

      <Grid className="mt-20 gap-y-12">
        <section aria-labelledby="education-title" className="col-span-4 md:col-span-6 lg:col-span-4">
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

        <section aria-labelledby="training-title" className="col-span-4 md:col-span-6 lg:col-span-8">
          <h3 id="training-title" className="text-2xl font-bold">{s.trainingTitle}</h3>
          <p className="mt-2 text-sm text-muted">{format(s.trainingNote, { n: trainings.length })}</p>
          <ol className="mt-6 border-t border-line">
            {trainings.map((x) => (
              <li key={x.id} className="grid gap-1 border-b border-line py-4 sm:grid-cols-[6.5rem_1fr] sm:gap-x-6">
                <time dateTime={x.date} className="font-mono text-sm text-muted tabular-nums sm:row-span-2">
                  {formatMonth(x.date, lang)}
                </time>
                <span className="font-medium">{x.name}</span>
                <span className="text-sm text-muted">{tr(x.topics, lang)}</span>
              </li>
            ))}
          </ol>
        </section>
      </Grid>
    </Chapter>
  );
}
