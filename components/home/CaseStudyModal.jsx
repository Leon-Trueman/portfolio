"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { modules } from "@/data";
import { tr, format } from "@/lib/i18n";
import { useLang } from "../LangProvider";
import SnapSequence from "./SnapSequence";
import StatusDot from "../ui/StatusDot";
import { CloseIcon, ExternalIcon } from "../Icons";
import { btn, chip, monoLabel } from "../ui/styles";

const FOCUSABLE = 'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])';

// Case study dialog for a live-case slot, with Back-button support:
// - Opened by the button → pushState(#case-<slug>); Close/Esc → history.back() (popstate closes it).
// - Opened by a deep link (/#case-<slug> on load) → Close uses replaceState(#<slug>) so the visitor stays on the site.
// - popstate to any other hash closes it. Scroll position is restored and focus returns to the trigger.
export default function CaseStudyModal({ project }) {
  const { t, lang } = useLang();
  const cm = t.caseModal;
  const cs = project.caseStudy;
  const caseHash = `#case-${project.slug}`;
  const [open, setOpen] = useState(false);
  const dialogRef = useRef(null);
  const triggerRef = useRef(null);
  const ownEntry = useRef(false); // true when the #case entry was pushed by us (or by an in-page link)
  const host = new URL(project.liveUrl).host;

  const openModal = useCallback(() => {
    if (location.hash !== caseHash) history.pushState({ caseModal: project.slug }, "", caseHash);
    ownEntry.current = true;
    setOpen(true);
  }, [caseHash, project.slug]);

  const closeModal = useCallback(() => {
    if (ownEntry.current && location.hash === caseHash) {
      history.back(); // popstate below closes the dialog
      return;
    }
    ownEntry.current = false;
    history.replaceState(history.state, "", `#${project.slug}`);
    setOpen(false);
  }, [caseHash, project.slug]);

  useEffect(() => {
    // Deep link on first load: open, place the slot behind the dialog, close later with replaceState.
    if (location.hash === caseHash) {
      ownEntry.current = false;
      document.getElementById(project.slug)?.scrollIntoView({ block: "start", behavior: "instant" });
      setOpen(true);
    }
    // Back/Forward: follow the hash. An in-page link to #case-<slug> creates its own entry too.
    function onHistory() {
      if (location.hash === caseHash) {
        ownEntry.current = true;
        setOpen(true);
      } else {
        ownEntry.current = false;
        setOpen(false);
      }
    }
    window.addEventListener("popstate", onHistory);
    window.addEventListener("hashchange", onHistory);
    return () => {
      window.removeEventListener("popstate", onHistory);
      window.removeEventListener("hashchange", onHistory);
    };
  }, [caseHash, project.slug]);

  // Show/hide the native dialog, lock body scroll, trap focus, restore focus to the trigger.
  useEffect(() => {
    const d = dialogRef.current;
    if (!d || !open) return;
    const savedY = window.scrollY;
    if (!d.open) d.showModal();
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    function onKey(e) {
      if (e.key !== "Tab") return;
      const items = [...d.querySelectorAll(FOCUSABLE)].filter((el) => el.offsetParent !== null);
      if (!items.length) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      } else if (!d.contains(document.activeElement)) {
        e.preventDefault();
        first.focus();
      }
    }
    d.addEventListener("keydown", onKey);
    return () => {
      d.removeEventListener("keydown", onKey);
      if (d.open) d.close();
      document.body.style.overflow = prevOverflow;
      triggerRef.current?.focus({ preventScroll: true });
      // The native focus restore on close can nudge the page; put it back exactly where it was.
      window.scrollTo({ top: savedY, behavior: "instant" });
    };
  }, [open]);

  const stackLabels = project.modules.map((id) => modules.find((m) => m.id === id).label);
  const titleId = `case-${project.slug}-title`;

  return (
    <>
      <button ref={triggerRef} type="button" className={btn.secondary} onClick={openModal} aria-haspopup="dialog">
        {cm.open}
      </button>
      <dialog
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        onCancel={(e) => {
          e.preventDefault();
          closeModal();
        }}
        onClick={(e) => e.target === dialogRef.current && closeModal()}
        className="fixed inset-0 m-0 h-dvh max-h-none w-full max-w-none flex-col overflow-hidden border-0 bg-bg p-0 text-text backdrop:bg-bg/85 open:flex sm:m-auto sm:h-[min(90dvh,1000px)] sm:w-[min(900px,calc(100vw-2rem))] sm:rounded-lg sm:border sm:border-line-strong"
      >
        <header className="flex items-start justify-between gap-4 border-b border-line px-5 py-4 sm:px-6">
          <div className="min-w-0">
            <p className={monoLabel}>
              {format(cm.eyebrow, { slot: format(t.work.slotLabel, { n: String(project.slot).padStart(2, "0") }) })}
            </p>
            <h2 id={titleId} className="mt-1 text-2xl font-bold">{tr(project.title, lang)}</h2>
          </div>
          <button type="button" className={btn.icon} onClick={closeModal} aria-label={cm.close}>
            <CloseIcon />
          </button>
        </header>

        <div className="min-h-0 flex-1 overflow-y-auto px-5 py-6 sm:px-6">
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
                    <span aria-hidden="true" className="mt-2.5 size-1.5 shrink-0 rounded-full bg-accent" />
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
        </div>
      </dialog>
    </>
  );
}
