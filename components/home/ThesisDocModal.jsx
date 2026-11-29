"use client";
import { thesis } from "@/data";
import { tr, format } from "@/lib/i18n";
import { useLang } from "../LangProvider";
import SnapSequence from "./SnapSequence";
import DocDialog from "../ui/DocDialog";
import { useHashDialog } from "./useHashDialog";
import { btn, chip, monoLabel } from "../ui/styles";

const HASH = "#case-thesis";

// Technical doc of the thesis (slot #05), opened at #case-thesis. Content = data/thesis.js,
// which follows the code that runs (StockAnalysisService). Same dialog behaviour as the case study.
export default function ThesisDocModal({ project, triggerClassName = btn.secondary, children }) {
  const { t, lang } = useLang();
  const td = t.thesisDoc;
  const { open, openModal, closeModal, dialogRef, triggerRef } = useHashDialog({ hash: HASH, slotId: project.slug });
  const id = "case-thesis";
  const titleId = `${id}-title`;
  const th = "px-3 py-2 text-left align-top font-mono text-xs font-medium uppercase tracking-wider text-muted";
  const td_ = "px-3 py-2.5 align-top";

  return (
    <>
      <button ref={triggerRef} type="button" className={triggerClassName} onClick={openModal} aria-haspopup="dialog">
        {children || td.open}
      </button>
      <DocDialog
        dialogRef={dialogRef}
        titleId={titleId}
        eyebrow={format(td.eyebrow, { slot: format(t.work.slotLabel, { n: String(project.slot).padStart(2, "0") }) })}
        title={thesis.officialTitle}
        titleLang="id"
        closeLabel={td.close}
        onClose={closeModal}
      >
        {/* Content only while open (keeps tables and diagrams out of the page DOM). */}
        {open && (
        <div className="space-y-10">
          <p className={monoLabel}>{format(t.work.thesisMeta, { grade: thesis.grade, year: thesis.year })} · {thesis.institution}</p>

          <section aria-labelledby={`${id}-problem`}>
            <h3 id={`${id}-problem`} className={monoLabel}>{td.problem}</h3>
            <p className="mt-2 max-w-[44rem]">{tr(thesis.problem, lang)}</p>
          </section>

          <section aria-labelledby={`${id}-flow`}>
            <h3 id={`${id}-flow`} className={monoLabel}>{td.flow}</h3>
            <p className="mt-2 mb-4 text-sm text-muted">{td.flowNote}</p>
            <SnapSequence
              lifelines={thesis.architecture.lifelines}
              flow={thesis.architecture.flow}
              idPrefix={`${id}-diagram`}
              title={td.diagramTitle}
              desc={td.diagramDesc}
              stepsLabel={td.stepsLabel}
            />
          </section>

          <section aria-labelledby={`${id}-rules`}>
            <h3 id={`${id}-rules`} className={monoLabel}>{td.rules}</h3>
            <p className="mt-2 mb-4 text-sm text-muted">{td.rulesNote}</p>
            <div className="overflow-x-auto border border-line" role="region" tabIndex={0} aria-labelledby={`${id}-rules-caption`}>
              <table className="w-full min-w-[44rem] border-collapse text-sm">
                <caption id={`${id}-rules-caption`} className="sr-only">{td.rulesCaption}</caption>
                <thead className="border-b border-line-strong bg-surface">
                  <tr>
                    <th scope="col" className={`${th} w-10`}>{td.colPriority}</th>
                    <th scope="col" className={th}>{td.colRule}</th>
                    <th scope="col" className={th}>{td.colCondition}</th>
                    <th scope="col" className={th}>{td.colRecommendation}</th>
                    <th scope="col" className={th}>{td.colMessage}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {thesis.rules.map((r) => (
                    <tr key={r.code}>
                      <td className={`${td_} font-mono text-accent`}>{String(r.priority).padStart(2, "0")}</td>
                      <th scope="row" className={`${td_} text-left font-normal`}>
                        <span className="block font-mono text-xs text-text">{r.code}</span>
                        <span className="mt-0.5 block text-xs text-muted">{r.label}</span>
                      </th>
                      <td className={td_}>
                        {tr(r.condition, lang)}
                        <code className="mt-1 block font-mono text-xs text-muted [font-variant-ligatures:none]">{r.expression}</code>
                      </td>
                      <td className={td_}>{tr(r.recommendation, lang)}</td>
                      <td className={`${td_} text-muted`}>{tr(r.message, lang)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="mt-2 text-xs text-muted">{td.messageNote}</p>
          </section>

          <section aria-labelledby={`${id}-facts`}>
            <h3 id={`${id}-facts`} className={monoLabel}>{td.facts}</h3>
            <div className="mt-4 overflow-x-auto border border-line" role="region" tabIndex={0} aria-labelledby={`${id}-facts-caption`}>
              <table className="w-full min-w-[36rem] border-collapse text-sm">
                <caption id={`${id}-facts-caption`} className="sr-only">{td.factsCaption}</caption>
                <thead className="border-b border-line-strong bg-surface">
                  <tr>
                    <th scope="col" className={th}>{td.colFact}</th>
                    <th scope="col" className={th}>{td.colFormula}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {thesis.facts.map((f) => (
                    <tr key={f.id}>
                      <th scope="row" className={`${td_} text-left font-normal`}>
                        <span className="block font-mono text-xs text-text">{f.id}</span>
                        <span className="mt-0.5 block text-xs text-muted">{tr(f.label, lang)}</span>
                      </th>
                      <td className={`${td_} font-mono text-xs [font-variant-ligatures:none]`}>{f.formula}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <h4 className={`${monoLabel} mt-6`}>{td.constants}</h4>
            <dl className="mt-3 grid grid-cols-1 gap-x-6 gap-y-1.5 font-mono text-xs sm:grid-cols-2">
              {thesis.constants.map((c) => (
                <div key={c.name} className="flex min-w-0 justify-between gap-3 border-b border-line py-1.5">
                  <dt className="min-w-0 truncate text-muted">{c.name}</dt>
                  <dd className="text-accent">{c.value}</dd>
                </div>
              ))}
            </dl>
          </section>

          <section aria-labelledby={`${id}-stack`}>
            <h3 id={`${id}-stack`} className={monoLabel}>{td.stack}</h3>
            <ul className="mt-3 flex flex-wrap gap-1.5">
              {thesis.stack.map((x) => (
                <li key={x} className={chip}>{x}</li>
              ))}
            </ul>
            <p className="mt-5 text-sm text-muted">
              <span className="font-mono text-xs uppercase tracking-wider">{td.testing}:</span> {tr(thesis.meta, lang)}
            </p>
          </section>
        </div>
        )}
      </DocDialog>
    </>
  );
}
