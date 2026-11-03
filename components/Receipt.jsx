"use client";
import { profile } from "@/data/profile";
import { useLang } from "./LangProvider";

export default function Receipt() {
  const { t } = useLang();
  const r = t.receipt;
  return (
    <div className="receipt-wrap">
      <div className="receipt" role="img" aria-label={`${r.lines.map((l) => `${l.item}: ${l.value}`).join(". ")}. ${r.totalLabel}: ${r.totalValue}.`}>
        <div className="receipt-head">
          <strong>{profile.name.toUpperCase()}</strong>
          <span>{t.role}, {t.location}</span>
          <span>No. {r.number}</span>
        </div>
        <hr className="rule" />
        <div className="r-lines">
          {r.lines.map((l) => (
            <div className="r-line" key={l.item}><span>{l.item}</span><span>{l.value}</span></div>
          ))}
        </div>
        <hr className="rule" />
        <div className="r-line r-total"><span>{r.totalLabel}</span><span>{r.totalValue}</span></div>
        <hr className="rule" />
        <p className="receipt-foot">{r.foot}</p>
      </div>
      <span className="stamp" aria-hidden="true">{r.stamp}</span>
    </div>
  );
}
