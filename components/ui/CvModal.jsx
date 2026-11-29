"use client";
import { useEffect, useId, useRef, useState } from "react";
import { site } from "@/data";
import { format } from "@/lib/i18n";
import { useLang } from "../LangProvider";
import { FileIcon, DownloadIcon, CloseIcon, ExternalIcon } from "../Icons";
import { btn, monoLabel } from "./styles";
import { lockScroll, unlockScroll } from "@/lib/scroll";

// "View CV" button + native <dialog> preview (Esc and backdrop click close it).
export default function CvModal({ className = btn.secondary }) {
  const { t } = useLang();
  const [open, setOpen] = useState(false);
  const dialogRef = useRef(null);
  const titleId = `cv-dialog-title-${useId().replace(/:/g, "")}`;

  useEffect(() => {
    const d = dialogRef.current;
    if (!d) return;
    if (!open) {
      if (d.open) d.close();
      return;
    }
    if (!d.open) d.showModal();
    lockScroll();
    return () => unlockScroll();
  }, [open]);

  return (
    <>
      <button type="button" className={className} onClick={() => setOpen(true)}>
        <FileIcon />
        {t.cta.cv}
      </button>
      <dialog
        ref={dialogRef}
        aria-labelledby={titleId}
        onClose={() => setOpen(false)}
        onClick={(e) => e.target === dialogRef.current && setOpen(false)}
        data-lenis-prevent=""
        className="theme-cream fixed inset-0 m-auto h-[min(88dvh,1100px)] w-[min(920px,calc(100vw-2rem))] max-w-none flex-col overflow-hidden border-2 border-line-strong bg-bg p-0 text-text backdrop:bg-navy/80 open:flex"
      >
        <div className="flex items-center justify-between gap-3 border-b-2 border-line-strong px-4 py-3">
          <div className="min-w-0">
            <p className={monoLabel}>{t.cvModal.title}</p>
            <h2 id={titleId} className="truncate font-medium">{site.name}</h2>
          </div>
          <button type="button" className={btn.icon} onClick={() => setOpen(false)} aria-label={t.cvModal.close}>
            <CloseIcon />
          </button>
        </div>
        <div className="min-h-0 flex-1 overflow-auto bg-surface-2 p-3 sm:p-5">
          {open && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={site.cvPreview}
              alt={format(t.cvModal.alt, { name: site.name })}
              className="mx-auto h-auto w-full max-w-[820px]"
            />
          )}
        </div>
        <div className="flex flex-wrap items-center justify-end gap-2 border-t-2 border-line-strong px-4 py-3">
          <a className={btn.secondary} href={site.cvFile} target="_blank" rel="noopener noreferrer">
            <ExternalIcon />
            {t.cvModal.open}
          </a>
          <a className={btn.primary} href={site.cvFile} download>
            <DownloadIcon />
            {t.cta.download}
          </a>
        </div>
      </dialog>
    </>
  );
}
