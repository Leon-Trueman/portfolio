"use client";
import { projects, modules, thesis } from "@/data";
import { tr, format, formatPeriod } from "@/lib/i18n";
import { useLang } from "../LangProvider";
import Chapter from "../layout/Chapter";
import StatusDot from "../ui/StatusDot";
import LivePreview from "./LivePreview";
import CaseStudyModal from "./CaseStudyModal";
import { ExternalIcon } from "../Icons";
import { btn, chip, monoLabel } from "../ui/styles";

// Unpublished slots are visible in development only.
const showAll = process.env.NODE_ENV !== "production";
const statusTone = { live: "accent", thesis: "muted", planned: "muted" };

function SlotMeta({ p }) {
  const { t, lang } = useLang();
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-2 font-mono text-xs uppercase tracking-wider lg:flex-col lg:items-start">
      <span className="text-accent">{format(t.work.slotLabel, { n: String(p.slot).padStart(2, "0") })}</span>
      <span className="inline-flex items-center gap-2 text-text">
        <StatusDot tone={statusTone[p.status]} />
        {t.work.status[p.status]}
      </span>
      {p.period && <span className="text-muted normal-case">{formatPeriod(p.period, lang, t.work.present)}</span>}
    </div>
  );
}

function Chips({ items, label }) {
  if (!items.length) return null;
  return (
    <ul aria-label={label} className="flex flex-wrap gap-1.5">
      {items.map((x) => (
        <li key={x} className={chip}>{x}</li>
      ))}
    </ul>
  );
}

function LiveCase({ p }) {
  const { t, lang } = useLang();
  const moduleLabels = p.modules.map((id) => modules.find((m) => m.id === id).label);
  return (
    <>
      <h3 className="text-3xl font-bold">{tr(p.title, lang)}</h3>
      <p className="mt-3 max-w-[42rem] text-muted">{tr(p.summary, lang)}</p>
      <div className="mt-5">
        <Chips items={moduleLabels} label={t.work.modulesLabel} />
      </div>
      <div className="mt-6">
        <LivePreview project={p} />
      </div>
      <div className="mt-5 flex flex-wrap items-center gap-3">
        {p.caseStudy && <CaseStudyModal project={p} />}
      </div>
    </>
  );
}

// Published "live" slot (Creative Coding): summary, modules, click-to-load preview, source link.
function LiveSlot({ p }) {
  const { t, lang } = useLang();
  const moduleLabels = p.modules.map((id) => modules.find((m) => m.id === id).label);
  const title = tr(p.title, lang);
  return (
    <>
      <h3 className="text-3xl font-bold">{title}</h3>
      <p className="mt-3 max-w-[42rem] text-muted">{tr(p.summary, lang)}</p>
      <div className="mt-5">
        <Chips items={moduleLabels} label={t.work.modulesLabel} />
      </div>
      <div className="mt-6">
        <LivePreview project={p} />
      </div>
      {p.repoUrl && (
        <div className="mt-5">
          <a
            className={btn.secondary}
            href={p.repoUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={format(t.work.sourceCodeLabel, { title })}
          >
            <ExternalIcon />
            {t.work.sourceCode}
          </a>
        </div>
      )}
    </>
  );
}

function ThesisCard({ p }) {
  const { t, lang } = useLang();
  return (
    <>
      <p className={monoLabel}>{format(t.work.thesisMeta, { grade: thesis.grade, year: thesis.year })}</p>
      <h3 lang="id" className="mt-3 max-w-[48rem] text-2xl font-bold text-balance">{thesis.officialTitle}</h3>
      <p className="mt-3 max-w-[42rem] text-muted">{tr(p.summary, lang)}</p>
      <h4 className={`${monoLabel} mt-6 mb-2`}>{t.work.stockStatuses}</h4>
      <Chips items={thesis.rules.map((r) => tr(r.status, lang))} label={t.work.stockStatuses} />
      <h4 className={`${monoLabel} mt-5 mb-2`}>{t.work.stackLabel}</h4>
      <Chips items={thesis.stack} label={t.work.stackLabel} />
    </>
  );
}

function PlannedSlot({ p }) {
  const { lang } = useLang();
  return (
    <>
      <h3 className="text-2xl font-bold text-muted">{tr(p.title, lang)}</h3>
      <p className="mt-3 max-w-[42rem] text-muted">{tr(p.summary, lang)}</p>
    </>
  );
}

export default function WorkChapter() {
  const { t } = useLang();
  const chapter = t.chapters.find((c) => c.id === "work");
  const slots = [...projects].sort((a, b) => a.slot - b.slot).filter((p) => p.published || showAll);

  return (
    <Chapter id={chapter.id} number={chapter.number} title={chapter.title}>
      <ol className="border-b border-line">
        {slots.map((p) => (
          <li
            key={p.slug}
            id={p.slug}
            className="grid scroll-mt-20 grid-cols-4 gap-x-4 gap-y-5 border-t border-line py-10 md:grid-cols-6 md:gap-x-6 lg:grid-cols-12"
          >
            <div className="col-span-4 md:col-span-6 lg:col-span-3">
              <SlotMeta p={p} />
            </div>
            <article className="col-span-4 min-w-0 md:col-span-6 lg:col-span-9">
              {p.published === false ? (
                <PlannedSlot p={p} />
              ) : p.kind === "live-case" ? (
                <LiveCase p={p} />
              ) : p.kind === "doc" ? (
                <ThesisCard p={p} />
              ) : (
                <LiveSlot p={p} />
              )}
            </article>
          </li>
        ))}
      </ol>
    </Chapter>
  );
}
