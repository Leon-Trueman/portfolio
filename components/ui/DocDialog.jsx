"use client";
import { CloseIcon } from "../Icons";
import { btn, monoLabel } from "./styles";

// Shared shell for the case-study / technical-doc dialogs: header (eyebrow, title, close) + scrolling body.
// Behaviour (history, focus trap, scroll lock) comes from useHashDialog.
export default function DocDialog({ dialogRef, titleId, eyebrow, title, titleLang, closeLabel, onClose, children }) {
  return (
    <dialog
      ref={dialogRef}
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => e.target === dialogRef.current && onClose()}
      data-lenis-prevent=""
      className="theme-cream fixed inset-0 m-0 h-dvh max-h-none w-full max-w-none flex-col overflow-hidden border-0 bg-bg p-0 text-text backdrop:bg-navy/80 open:flex sm:m-auto sm:h-[min(90dvh,1000px)] sm:w-[min(900px,calc(100vw-2rem))] sm:border-2 sm:border-line-strong"
    >
      <header className="flex items-start justify-between gap-4 border-b-2 border-line-strong px-5 py-4 sm:px-6">
        <div className="min-w-0">
          <p className={monoLabel}>{eyebrow}</p>
          <h2 id={titleId} lang={titleLang} className="mt-1 text-xl font-bold text-balance sm:text-2xl">
            {title}
          </h2>
        </div>
        <button type="button" className={btn.icon} onClick={onClose} aria-label={closeLabel}>
          <CloseIcon />
        </button>
      </header>
      <div className="min-h-0 flex-1 overflow-y-auto px-5 py-6 sm:px-6">{children}</div>
    </dialog>
  );
}
