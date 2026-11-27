"use client";
import { useEffect, useRef, useState } from "react";
import { site } from "@/data";
import { useLang } from "../LangProvider";
import LangSelect from "../LangSelect";
import StatusPanel from "./StatusPanel";
import useActiveChapter from "./useActiveChapter";
import { CloseIcon, DownloadIcon } from "../Icons";
import { btn, monoLabel } from "../ui/styles";

const FOCUSABLE = 'a[href], button:not([disabled]), select, input, textarea, [tabindex]:not([tabindex="-1"])';

// Slide-over navigation from the right. Focus trap, Esc/backdrop close, focus returns to
// the trigger, body scroll locked while open. Spec: "UX & interaction spec" in CLAUDE.md.
export default function Drawer({ id, open, onClose, triggerRef }) {
  const { t } = useLang();
  const panelRef = useRef(null);
  const closeRef = useRef(null);
  const [opened, setOpened] = useState(false); // has been opened at least once (loads status)
  const chapterIds = t.chapters.map((c) => c.id);
  const active = useActiveChapter(chapterIds);
  const restoreFocus = useRef(true);

  useEffect(() => {
    if (!open) return;
    setOpened(true);
    restoreFocus.current = true;
    const { body } = document;
    const prevOverflow = body.style.overflow;
    body.style.overflow = "hidden";
    closeRef.current?.focus();

    function onKey(e) {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
        return;
      }
      if (e.key !== "Tab") return;
      const items = [...panelRef.current.querySelectorAll(FOCUSABLE)].filter((el) => el.offsetParent !== null);
      if (!items.length) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      } else if (!panelRef.current.contains(document.activeElement)) {
        e.preventDefault();
        first.focus();
      }
    }
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      body.style.overflow = prevOverflow;
      if (restoreFocus.current) triggerRef.current?.focus({ preventScroll: true });
    };
  }, [open, onClose, triggerRef]);

  function go(e, chapterId) {
    e.preventDefault();
    restoreFocus.current = false; // focus moves to the chapter instead of the menu button
    onClose();
    requestAnimationFrame(() => {
      const target = document.getElementById(chapterId);
      if (!target) return;
      const smooth = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      target.scrollIntoView({ behavior: smooth ? "smooth" : "auto", block: "start" });
      target.focus({ preventScroll: true });
      history.replaceState(null, "", `#${chapterId}`);
    });
  }

  return (
    <div className={`fixed inset-0 z-40 ${open ? "" : "pointer-events-none"}`}>
      <div
        aria-hidden="true"
        onClick={onClose}
        className={`absolute inset-0 bg-bg/80 transition-opacity duration-200 ${open ? "opacity-100" : "opacity-0"}`}
      />
      {/* Visibility flips instantly on open (so focus() works) and only after the 200ms slide on close. */}
      <div
        id={id}
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={`${id}-title`}
        className={`absolute inset-y-0 right-0 flex w-full max-w-sm flex-col overflow-y-auto border-l border-line bg-bg px-safe py-4 sm:px-6 ${
          open
            ? "visible translate-x-0 [transition:transform_200ms_ease-out,visibility_0s]"
            : "invisible translate-x-full [transition:transform_200ms_ease-out,visibility_0s_200ms]"
        }`}
      >
        <div className="flex h-12 items-center justify-between">
          <h2 id={`${id}-title`} className={monoLabel}>{t.drawer.title}</h2>
          <button ref={closeRef} type="button" className={btn.icon} onClick={onClose} aria-label={t.drawer.close}>
            <CloseIcon />
          </button>
        </div>

        <nav aria-labelledby={`${id}-title`} className="mt-6">
          <ul className="border-t border-line">
            {t.chapters.map((c) => {
              const isActive = active === c.id;
              return (
                <li key={c.id} className="border-b border-line">
                  <a
                    href={`#${c.id}`}
                    onClick={(e) => go(e, c.id)}
                    aria-current={isActive ? "location" : undefined}
                    className={`flex items-center justify-between py-4 font-mono text-lg tracking-wide no-underline transition-colors duration-150 ${
                      isActive ? "text-accent" : "text-text hover:text-accent"
                    }`}
                  >
                    {t.drawer.items[c.id]}
                    {isActive && <span aria-hidden="true" className="size-2 rounded-full bg-accent" />}
                  </a>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="mt-8 flex flex-wrap items-center gap-3">
          <a className={btn.primary} href={site.cvFile} download>
            <DownloadIcon />
            {t.drawer.downloadCv}
          </a>
          <LangSelect />
        </div>

        <div className="mt-8">
          <StatusPanel active={opened} />
        </div>
      </div>
    </div>
  );
}
