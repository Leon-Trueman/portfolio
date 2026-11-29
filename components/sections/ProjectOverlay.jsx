"use client";
import { useEffect } from "react";
import { modules } from "@/data";
import { tr, format, formatPeriod } from "@/lib/i18n";
import { useLang } from "../LangProvider";
import { useHashDialog } from "../home/useHashDialog";
import LivePreview from "../home/LivePreview";
import Shot from "../ui/Shot";
import { CloseIcon } from "../Icons";
import { btn, monoLabel } from "../ui/styles";

const pad2 = (n) => String(n).padStart(2, "0");

// Project summary that slides in from the right: native <dialog> (focus trap, Esc, scroll lock),
// hash #project-<slug> with the same Back-button rules as the case-study modal (useHashDialog).
// "Case study" is a plain link to #case-<slug>: the hash change closes this overlay and opens the
// case-study modal; closing that goes Back to #project-<slug>, which reopens this overlay.
export default function ProjectOverlay({ project, index, triggerRef, openRef }) {
  const { t, lang } = useLang();
  const w = t.work;
  const { open, openModal, closeModal, dialogRef } = useHashDialog({ hash: `#project-${project.slug}`, slotId: project.slug, triggerRef });
  useEffect(() => {
    openRef.current = openModal;
  }, [openModal, openRef]);

  const title = tr(project.title, lang);
  const titleId = `project-${project.slug}-title`;
  const tech = project.modules.map((id) => modules.find((m) => m.id === id).label);
  const newTab = <span className="sr-only"> {w.newTab}</span>;

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      aria-modal="true"
      data-lenis-prevent=""
      onCancel={(e) => {
        e.preventDefault();
        closeModal();
      }}
      onClick={(e) => e.target === dialogRef.current && closeModal()}
      className="theme-cream fixed inset-y-0 right-0 left-auto m-0 h-dvh max-h-none w-full max-w-none overflow-y-auto overscroll-contain bg-bg p-0 text-text backdrop:bg-navy/70 open:animate-[overlay-in_240ms_var(--ease-out-expo)] sm:w-[min(760px,92vw)]"
    >
      {/* Content only while open: keeps the page DOM small (three overlays + live previews). */}
      {open && (
      <div className="flex min-h-full flex-col px-6 py-6 sm:px-10 sm:py-8">
        <header className="flex items-center justify-between gap-4 border-b border-line pb-4">
          <p className={monoLabel}>
            {format(w.eyebrowPanel, { n: pad2(index + 1) })} <span className="text-graphic">·</span> {w.status[project.status]}
          </p>
          <button type="button" className={btn.icon} onClick={closeModal} aria-label={w.close}>
            <CloseIcon />
          </button>
        </header>

        <h2 id={titleId} className="font-display-xl mt-10 text-[clamp(3rem,10vw,6.5rem)] leading-[0.86] break-words">
          {title}
        </h2>

        <figure className="mt-8 ring-1 ring-line">
          <Shot slug={project.slug} variant="desktop" alt={format(w.shotAlt, { title })} sizes="(min-width: 640px) min(680px, 84vw), 92vw" priority />
        </figure>

        <dl className="mt-10 grid grid-cols-1 border-t border-line sm:grid-cols-2">
          {[
            [w.role, tr(project.role, lang)],
            [w.year, formatPeriod(project.period, lang, w.present)],
            [w.statusLabel, w.status[project.status]],
            [w.tech, tech.join(" / ")],
          ].map(([k, v]) => (
            <div key={k} className="border-b border-line py-4 sm:odd:pr-6 sm:even:border-l sm:even:pl-6 sm:[&:nth-child(4)]:col-span-2 sm:[&:nth-child(4)]:border-l-0 sm:[&:nth-child(4)]:pl-0">
              <dt className={monoLabel}>{k}</dt>
              <dd className="mt-1.5 text-base">{v}</dd>
            </div>
          ))}
        </dl>

        <section aria-labelledby={`${titleId}-summary`} className="mt-10">
          <h3 id={`${titleId}-summary`} className={monoLabel}>
            {w.summary}
          </h3>
          <p className="mt-3 max-w-[60ch] text-lg leading-relaxed">{tr(project.summary, lang)}</p>
        </section>

        <div className="mt-8 flex flex-wrap items-center gap-x-8 gap-y-2">
          {project.liveUrl && (
            <a className={btn.primary} href={project.liveUrl} target="_blank" rel="noopener noreferrer">
              {w.visit} <span aria-hidden="true">↗</span>
              {newTab}
            </a>
          )}
          {project.caseStudy && (
            <a className={btn.primary} href={`#case-${project.slug}`} aria-haspopup="dialog">
              {w.caseStudy}
            </a>
          )}
          {project.repoUrl && (
            <a className={btn.primary} href={project.repoUrl} target="_blank" rel="noopener noreferrer">
              {w.code} <span aria-hidden="true">↗</span>
              {newTab}
            </a>
          )}
        </div>

        {project.livePreview && (
          <section aria-labelledby={`${titleId}-preview`} className="mt-12 border-t border-line pt-6">
            <h3 id={`${titleId}-preview`} className={`${monoLabel} mb-4`}>
              {w.livePreview}
            </h3>
            <LivePreview project={project} />
          </section>
        )}
      </div>
      )}
    </dialog>
  );
}
