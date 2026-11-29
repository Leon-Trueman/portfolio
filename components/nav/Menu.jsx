"use client";
import { useEffect, useRef, useState } from "react";
import { site, languages } from "@/data";
import { useLang } from "../LangProvider";
import StatusPanel from "./StatusPanel";
import useActiveChapter from "./useActiveChapter";
import { playCurtain } from "./Curtain";
import { CloseIcon } from "../Icons";
import Logo from "../ui/Logo";
import { cvHref, cvDownloadName } from "@/lib/cv";
import { useEmailLink } from "../ui/useEmailLink";
import { monoLabel } from "../ui/styles";
import { lockScroll, unlockScroll, scrollToElement, scrollToY } from "@/lib/scroll";

const FOCUSABLE = 'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])';

// Full-screen menu (navy): giant text links to the sections, language, CV, status.
// Focus trap, Esc closes, focus returns to the menu button, page scroll locked while open.
// A link closes the menu and plays the labelled curtain ("• Work") while the page jumps.
export default function Menu({ id, open, onClose, triggerRef }) {
  const { t, lang, setLang } = useLang();
  const panelRef = useRef(null);
  const closeRef = useRef(null);
  const [opened, setOpened] = useState(false); // opened at least once: loads the status
  const active = useActiveChapter(t.chapters.map((c) => c.id));
  const restoreFocus = useRef(true);
  const emailLink = useEmailLink(site.email, t.contact.subject);

  useEffect(() => {
    if (!open) return;
    setOpened(true);
    restoreFocus.current = true;
    lockScroll();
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
      unlockScroll();
      if (restoreFocus.current) triggerRef.current?.focus({ preventScroll: true });
    };
  }, [open, onClose, triggerRef]);

  function go(e, chapter) {
    e.preventDefault();
    restoreFocus.current = false; // focus moves to the section instead of the menu button
    onClose();
    const target = document.getElementById(chapter.id);
    if (!target) return;
    playCurtain(chapter.title, () => {
      if (chapter.id === "intro") scrollToY(0, { smooth: false });
      else scrollToElement(target, { smooth: false });
      target.focus({ preventScroll: true });
      history.replaceState(null, "", `#${chapter.id}`);
    });
  }

  return (
    <div
      id={id}
      ref={panelRef}
      role="dialog"
      aria-modal="true"
      aria-labelledby={`${id}-title`}
      data-lenis-prevent=""
      className={`theme-navy fixed inset-0 z-50 flex flex-col overflow-y-auto bg-bg px-safe text-text ${
        open
          ? "visible [clip-path:circle(150%_at_calc(100%-3rem)_2.25rem)] [transition:clip-path_250ms_cubic-bezier(0.2,0.8,0.2,1),visibility_0s]"
          : "invisible [clip-path:circle(0%_at_calc(100%-3rem)_2.25rem)] [transition:clip-path_250ms_cubic-bezier(0.2,0.8,0.2,1),visibility_0s_250ms]"
      }`}
    >
      <div className="flex h-[var(--topbar-h)] shrink-0 items-center justify-between">
        <div className="flex items-center gap-3">
          <Logo tone="cream" className="size-9 sm:size-10" />
          <h2 id={`${id}-title`} className={monoLabel}>
            {t.menu.title}
          </h2>
        </div>
        <button ref={closeRef} type="button" onClick={onClose} aria-label={t.menu.close} className="grid size-12 cursor-pointer place-items-center rounded-full bg-blaze text-navy transition-transform duration-200 hover:scale-110 sm:size-14 [&_svg]:size-5">
          <CloseIcon />
        </button>
      </div>

      <nav aria-labelledby={`${id}-title`} className="mt-4 flex-1">
        <ul>
          {t.chapters.map((c) => {
            const isActive = active === c.id;
            return (
              <li key={c.id} className="border-b border-line">
                <a
                  href={`#${c.id}`}
                  onClick={(e) => go(e, c)}
                  aria-current={isActive ? "location" : undefined}
                  className="group/item flex items-baseline gap-4 py-1.5 no-underline sm:gap-8"
                >
                  <span className={`w-8 shrink-0 font-mono text-xs ${isActive ? "text-accent" : "text-muted"}`}>{c.number}</span>
                  <span
                    className={`font-display-xl text-[clamp(2.25rem,min(9vw,8.4svh),6.5rem)] leading-[0.95] transition-[--wght,color,translate] duration-300 ease-out group-hover/item:translate-x-3 group-hover/item:[--wght:880] group-focus-visible/item:[--wght:880] [--wght:380] ${
                      isActive ? "text-graphic" : "group-hover/item:text-graphic"
                    }`}
                  >
                    {c.title}
                  </span>
                </a>
              </li>
            );
          })}
        </ul>
      </nav>

      <div className="grid gap-8 py-8 sm:grid-cols-2 sm:items-end lg:grid-cols-4">
        <div role="group" aria-label={t.nav.language} className="flex gap-4 font-mono text-sm">
          {languages.map((l) => (
            <button
              key={l.code}
              type="button"
              lang={l.code}
              aria-pressed={lang === l.code}
              onClick={() => setLang(l.code)}
              className={`cursor-pointer py-1 underline-offset-[6px] ${lang === l.code ? "text-text underline decoration-graphic decoration-2" : "text-muted hover:text-text"}`}
            >
              {l.label}
            </button>
          ))}
        </div>
        <a href={cvHref} download={cvDownloadName} className="vf text-lg underline decoration-1 underline-offset-[6px] [--wght:600] hover:text-accent">
          {t.menu.downloadCv} <span aria-hidden="true">↓</span>
        </a>
        <a {...emailLink} className="vf text-lg break-all underline decoration-1 underline-offset-[6px] [--wght:600] hover:text-accent">
          {site.email}
          {emailLink.target && <span className="sr-only"> {t.work.newTab}</span>}
        </a>
        <StatusPanel active={opened} />
      </div>
    </div>
  );
}
