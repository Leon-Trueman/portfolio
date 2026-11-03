"use client";
import { useEffect, useRef, useState } from "react";
import { profile } from "@/data/profile";
import { useLang } from "./LangProvider";
import { FileIcon, DownloadIcon, CloseIcon } from "./Icons";

export default function CvButton({ className = "btn cv" }) {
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
      <button type="button" className={className} onClick={() => setOpen(true)}><FileIcon />{t.cta.cv}</button>
      <dialog ref={dialogRef} className="cv-dialog" onClose={() => setOpen(false)}
        onClick={(e) => { if (e.target === dialogRef.current) setOpen(false); }} aria-label={t.cvModal.title}>
        <div className="cv-head">
          <div>
            <span className="muted">{t.cvModal.title}</span>
            <strong>{profile.name}</strong>
          </div>
          <button type="button" className="icon-btn" onClick={() => setOpen(false)} aria-label={t.cvModal.close}><CloseIcon /></button>
        </div>
        <div className="cv-frame">
          {open && (
            <img src="/cv-preview.jpg" alt={`${t.cvModal.title}: ${profile.name}`} className="cv-img" />
          )}
        </div>
        <div className="cv-foot">
          <a className="small-btn" href={profile.cvFile} target="_blank" rel="noopener noreferrer">{t.cvModal.open}</a>
          <a className="btn" href={profile.cvFile} download><DownloadIcon />{t.cta.download}</a>
        </div>
      </dialog>
    </>
  );
}
