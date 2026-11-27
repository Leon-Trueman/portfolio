"use client";
import { useEffect, useRef, useState } from "react";
import { site } from "@/data";
import { format } from "@/lib/i18n";
import { useLang } from "../LangProvider";
import { FileIcon, DownloadIcon, CloseIcon, ExternalIcon } from "../Icons";
import { btn, monoLabel } from "./styles";

// "View CV" button + native <dialog> preview (Esc and backdrop click close it).
export default function CvModal({ className = btn.secondary }) {
  const { t } = useLang();
  const [open, setOpen] = useState(false);
  const dialogRef = useRef(null);

  useEffect(() => {
    const d = dialogRef.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);

  return (
    <>
      <button type="button" className={className} onClick={() => setOpen(true)}>
        <FileIcon />
        {t.cta.cv}
      </button>
      <dialog
        ref={dialogRef}
        aria-labelledby="cv-dialog-title"
        onClose={() => setOpen(false)}
        onClick={(e) => e.target === dialogRef.current && setOpen(false)}
        className="fixed inset-0 m-auto h-[min(88dvh,1100px)] w-[min(920px,calc(100vw-2rem))] max-w-none flex-col overflow-hidden rounded-lg border border-line-strong bg-surface p-0 text-text backdrop:bg-bg/85 open:flex"
      >
        <div className="flex items-center justify-between gap-3 border-b border-line px-4 py-3">
          <div className="min-w-0">
            <p className={monoLabel}>{t.cvModal.title}</p>
            <h2 id="cv-dialog-title" className="truncate font-medium">{site.name}</h2>
          </div>
          <button type="button" className={btn.icon} onClick={() => setOpen(false)} aria-label={t.cvModal.close}>
            <CloseIcon />
          </button>
        </div>
        <div className="min-h-0 flex-1 overflow-auto bg-bg p-3 sm:p-5">
          {open && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={site.cvPreview}
              alt={format(t.cvModal.alt, { name: site.name })}
              className="mx-auto h-auto w-full max-w-[820px] rounded-sm"
            />
          )}
        </div>
        <div className="flex flex-wrap items-center justify-end gap-2 border-t border-line px-4 py-3">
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
