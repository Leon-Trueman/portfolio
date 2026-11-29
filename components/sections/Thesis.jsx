"use client";
import { projects, thesis } from "@/data";
import { format } from "@/lib/i18n";
import { useLang } from "../LangProvider";
import ThesisDocModal from "../home/ThesisDocModal";
import { FillWipe, Scramble, SplitReveal } from "../motion/Type";
import { btn, monoLabel } from "../ui/styles";

const project = projects.find((p) => p.slug === thesis.slug);

// 04 Thesis (cream): short and typographic. Giant title (outline → solid), the one line, the official
// title, the rule order as a mono line, and a link that opens the technical doc (#case-thesis).
export default function Thesis() {
  const { t } = useLang();
  const chapter = t.chapters.find((c) => c.id === "thesis");
  return (
    <section id="thesis" tabIndex={-1} data-theme="cream" aria-labelledby="thesis-title" className="theme-cream relative scroll-mt-0 overflow-clip border-t border-line bg-bg px-safe py-24 text-text focus:outline-none sm:py-36">
      <article id={project.slug} tabIndex={-1} aria-labelledby="thesis-title" className="mx-auto max-w-[1600px] focus:outline-none">
        <p className={monoLabel}>
          <Scramble text={`${chapter.number} — ${format(t.thesis.eyebrow, { institution: thesis.institution, year: thesis.year })}`} />
        </p>
        <h2 id="thesis-title" className="mt-6">
          <FillWipe className="font-display-xl block text-giant leading-[0.84] [--stroke:2px]">{chapter.title}</FillWipe>
          <span className="sr-only">: </span>
          <SplitReveal as="span" type="words" className="vf mt-6 block text-[clamp(1.75rem,4.2vw,4rem)] leading-[1.02] tracking-[-0.03em] [--wght:720]">
            {format(t.thesis.line, { grade: thesis.grade })}
          </SplitReveal>
        </h2>

        <div className="mt-12 grid gap-10 border-t border-line pt-6 lg:grid-cols-12">
          <p lang="id" className="text-xl leading-snug text-balance lg:col-span-6">
            {thesis.officialTitle}
          </p>
          <div className="lg:col-span-5 lg:col-start-8">
            <p className={monoLabel}>{t.thesis.rulesLabel}</p>
            <ol className="mt-3 flex flex-wrap gap-x-3 gap-y-1 font-mono text-sm">
              {thesis.rules.map((r) => (
                <li key={r.code} className="after:ml-3 after:text-graphic after:content-['→'] last:after:content-none">
                  {r.code}
                </li>
              ))}
            </ol>
            <div className="mt-8">
              <ThesisDocModal project={project} triggerClassName={`${btn.primary} text-xl`}>
                {t.thesisDoc.open} <span aria-hidden="true">→</span>
              </ThesisDocModal>
            </div>
          </div>
        </div>
      </article>
    </section>
  );
}
