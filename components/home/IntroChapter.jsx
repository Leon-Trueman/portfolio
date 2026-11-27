"use client";
import { site, education, projects, thesis, trainings } from "@/data";
import { tr, format, formatMonth, formatNumber } from "@/lib/i18n";
import { useLang } from "../LangProvider";
import Chapter from "../layout/Chapter";
import Grid from "../layout/Grid";
import CvModal from "../ui/CvModal";
import StatusDot from "../ui/StatusDot";
import { btn, monoLabel } from "../ui/styles";

function TelemetryPanel() {
  const { t, lang } = useLang();
  const tm = t.telemetry;
  const neverbux = projects.find((p) => p.slug === "neverbux");
  const rows = [
    {
      label: tm.gpa,
      value: `${formatNumber(education.gpa, lang)} / ${formatNumber(education.gpaScale, lang)}`,
    },
    {
      label: tm.neverbux,
      value: (
        <span className="inline-flex flex-wrap items-center justify-end gap-x-2">
          <StatusDot tone="accent" />
          <span className="text-accent">{t.work.status[neverbux.status].toUpperCase()}</span>
          <span className="text-muted">{format(tm.since, { date: formatMonth(neverbux.period.start, lang) })}</span>
        </span>
      ),
    },
    { label: tm.thesis, value: format(tm.grade, { grade: thesis.grade }) },
    { label: tm.training, value: format(tm.courses, { n: trainings.length }) },
    { label: tm.location, value: tr(site.location, lang) },
    { label: tm.workMode, value: t.workMode },
    { label: tm.readyToStart, value: site.availableFrom ? formatMonth(site.availableFrom, lang) : tm.immediately },
  ];

  return (
    <section aria-labelledby="telemetry-title" className="rounded-lg border border-line bg-surface">
      <div className="flex items-center justify-between border-b border-line px-4 py-3">
        <h2 id="telemetry-title" className={monoLabel}>{tm.title}</h2>
        <StatusDot tone="accent" />
      </div>
      <dl className="divide-y divide-line px-4 font-mono text-sm">
        {rows.map((r) => (
          <div key={r.label} className="flex items-baseline justify-between gap-4 py-3">
            <dt className="shrink-0 text-xs uppercase tracking-wider text-muted">{r.label}</dt>
            <dd className="text-right text-text tabular-nums">{r.value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

export default function IntroChapter() {
  const { t } = useLang();
  const chapter = t.chapters.find((c) => c.id === "intro");
  return (
    <Chapter id={chapter.id} number={chapter.number} title={chapter.title} titleAs="p">
      <Grid className="items-start gap-y-12">
        <div className="col-span-4 md:col-span-6 lg:col-span-7">
          <p className="flex items-center gap-3 text-sm text-muted">
            <StatusDot tone="accent" />
            {t.availability}
          </p>
          <p className="mt-8 font-mono text-sm text-muted">
            {site.name} <span aria-hidden="true">{"//"}</span> {t.role}
          </p>
          <h1 className="mt-3 text-4xl font-bold text-balance lg:text-5xl">{t.headline}</h1>
          <p className="mt-6 max-w-[38rem] text-lg text-muted">{t.intro}</p>
          <div className="mt-10 flex flex-wrap gap-3">
            <a href="#work" className={btn.primary}>{t.cta.work}</a>
            <CvModal />
          </div>
        </div>
        <div className="col-span-4 md:col-span-6 lg:col-span-5">
          <TelemetryPanel />
        </div>
      </Grid>
    </Chapter>
  );
}
