"use client";
import { useEffect, useId, useRef, useState } from "react";
import { site } from "@/data";
import { format } from "@/lib/i18n";
import { useLang } from "../LangProvider";
import { CloseIcon } from "../Icons";
import { btn, monoLabel } from "./styles";
import { lockScroll, unlockScroll } from "@/lib/scroll";
import { cv } from "@/data";
import { cvHref, cvDownloadName, cvPreviewSet } from "@/lib/cv";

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
        {t.cta.cv}
      </button>
      <dialog
        ref={dialogRef}
        aria-labelledby={titleId}
        onClose={() => setOpen(false)}
        onClick={(e) => e.target === dialogRef.current && setOpen(false)}
        data-lenis-prevent=""
        className="theme-cream fixed inset-0 m-auto h-[min(88dvh,1100px)] w-[min(920px,calc(100vw-2rem))] max-w-none flex-col overflow-hidden bg-bg p-0 text-text backdrop:bg-navy/80 open:flex"
      >
        <div className="flex items-center justify-between gap-3 border-b border-line px-5 py-3">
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
            // Sharp preview: 1x 820w / 2x native, AVIF + WebP, original JPG as the last fallback.
            <picture>
              <source type="image/avif" srcSet={cvPreviewSet("avif")} sizes="(min-width: 920px) 820px, calc(100vw - 4rem)" />
              <source type="image/webp" srcSet={cvPreviewSet("webp")} sizes="(min-width: 920px) 820px, calc(100vw - 4rem)" />
              <img
                src={`${site.cvPreview}?v=${cv.version}`}
                width={cv.preview.width}
                height={cv.preview.height}
                alt={format(t.cvModal.alt, { name: site.name })}
                decoding="async"
                className="mx-auto h-auto w-full max-w-[820px] bg-cream"
              />
            </picture>
          )}
        </div>
        <div className="flex flex-wrap items-center justify-end gap-x-8 gap-y-2 border-t border-line px-5 py-3">
          <a className={btn.secondary} href={cvHref} target="_blank" rel="noopener noreferrer">
            {t.cvModal.open} <span aria-hidden="true">↗</span>
          </a>
          <a className={btn.primary} href={cvHref} download={cvDownloadName}>
            {t.cta.download} <span aria-hidden="true">↓</span>
          </a>
        </div>
      </dialog>
    </>
  );
}
