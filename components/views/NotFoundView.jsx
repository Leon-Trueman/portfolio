"use client";
import Link from "next/link";
import { useLang } from "../LangProvider";
export default function NotFoundView() {
  const { t } = useLang();
  return (
    <div className="wrap">
      <header className="page-head" style={{ paddingBottom: 120 }}>
        <h1>{t.notFound.title}</h1>
        <p className="lead">{t.notFound.text}</p>
        <div className="actions"><Link className="btn" href="/">{t.cta.home}</Link></div>
      </header>
    </div>
  );
}
