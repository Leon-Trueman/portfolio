"use client";
import { modules } from "@/data";
import { tr, format } from "@/lib/i18n";
import { useLang } from "../LangProvider";
import SnapSequence from "./SnapSequence";
import StatusDot from "../ui/StatusDot";
import DocDialog from "../ui/DocDialog";
import { useHashDialog } from "./useHashDialog";
import { ExternalIcon } from "../Icons";
import { btn, chip, monoLabel } from "../ui/styles";

// Case study dialog for a live-case slot (#case-<slug>). History, focus and scroll behaviour: useHashDialog.
// `hideTrigger`: no button of its own (v3 opens it through a link to #case-<slug> in the project overlay).
export default function CaseStudyModal({ project, hideTrigger = false }) {
  const { t, lang } = useLang();
  const cm = t.caseModal;
  const cs = project.caseStudy;
  const { open, openModal, closeModal, dialogRef, triggerRef } = useHashDialog({ hash: `#case-${project.slug}`, slotId: project.slug });
  const host = new URL(project.liveUrl).host;

  const stackLabels = project.modules.map((id) => modules.find((m) => m.id === id).label);
  const titleId = `case-${project.slug}-title`;

  return (
    <>
      {!hideTrigger && (
        <button ref={triggerRef} type="button" className={btn.secondary} onClick={openModal} aria-haspopup="dialog">
          {cm.open}
        </button>
      )}
      <DocDialog
        dialogRef={dialogRef}
        titleId={titleId}
        eyebrow={format(cm.eyebrow, { slot: format(t.work.slotLabel, { n: String(project.slot).padStart(2, "0") }) })}
        title={tr(project.title, lang)}
        closeLabel={cm.close}
        onClose={closeModal}
      >
        {/* Content only while open (keeps tables and diagrams out of the page DOM). */}
        {open && (
        <div className="space-y-9">
          <section aria-labelledby={`${titleId}-context`}>
            <h3 id={`${titleId}-context`} className={monoLabel}>{cm.context}</h3>
            <p className="mt-2">{tr(cs.context, lang)}</p>
          </section>

          <section aria-labelledby={`${titleId}-problem`}>
            <h3 id={`${titleId}-problem`} className={monoLabel}>{cm.problem}</h3>
            <p className="mt-2">{tr(cs.problem, lang)}</p>
          </section>

          <section aria-labelledby={`${titleId}-part`}>
            <h3 id={`${titleId}-part`} className={monoLabel}>{cm.myPart}</h3>
            <ul className="mt-2 space-y-1.5">
              {tr(project.myPart, lang).map((x) => (
                <li key={x} className="flex gap-3">
                  <span aria-hidden="true" className="mt-2.5 size-1.5 shrink-0 bg-graphic" />
                  <span>{x}</span>
                </li>
              ))}
            </ul>
          </section>

          <section aria-labelledby={`${titleId}-stack`}>
            <h3 id={`${titleId}-stack`} className={monoLabel}>{cm.stack}</h3>
            <ul className="mt-3 flex flex-wrap gap-1.5">
              {stackLabels.map((x) => (
                <li key={x} className={chip}>{x}</li>
              ))}
            </ul>
          </section>

          <section aria-labelledby={`${titleId}-flow`}>
            <h3 id={`${titleId}-flow`} className={monoLabel}>{cm.flow}</h3>
            <p className="mt-2 mb-4 text-sm text-muted">{cm.flowNote}</p>
            <SnapSequence lifelines={cs.lifelines} flow={cs.flow} idPrefix={`case-${project.slug}-snap`} />
          </section>

          <section aria-labelledby={`${titleId}-security`}>
            <h3 id={`${titleId}-security`} className={monoLabel}>{cm.security}</h3>
            <ol className="mt-3 space-y-2">
              {tr(cs.security, lang).map((x, i) => (
                <li key={x} className="grid grid-cols-[2rem_1fr] gap-2">
                  <span className="font-mono text-sm text-accent">{String(i + 1).padStart(2, "0")}</span>
                  <span>{x}</span>
                </li>
              ))}
            </ol>
          </section>

          <section aria-labelledby={`${titleId}-status`}>
            <h3 id={`${titleId}-status`} className={monoLabel}>{cm.status}</h3>
            <p className="mt-2 flex items-center gap-2 font-mono text-sm text-accent">
              <StatusDot tone="accent" />
              {tr(cs.status, lang)}
            </p>
          </section>

          <div className="border-t border-line pt-6">
            <a className={btn.primary} href={project.liveUrl} target="_blank" rel="noopener noreferrer">
              <ExternalIcon />
              {format(cm.visit, { host })}
            </a>
          </div>
        </div>
        )}
      </DocDialog>
    </>
  );
}
