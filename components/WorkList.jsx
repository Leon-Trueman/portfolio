"use client";
import Link from "next/link";
import { useLang } from "./LangProvider";
import { ExternalIcon } from "./Icons";

export default function WorkList() {
  const { t } = useLang();
  return (
    <ul className="work">
      {t.projects.map((p) => (
        <li className="work-row" key={p.slug}>
          <div className="work-meta">
            <span className={`status${p.statusCode === "live" ? "" : " thesis"}`}><span className="dot" />{p.status}</span>
            <span>{p.period}</span>
          </div>
          <div className="work-main">
            <h3><Link href={`/projects/${p.slug}`}>{p.name}</Link></h3>
            <p className="muted">{p.summary}</p>
            <ul className="chips" aria-label={t.caseLabels.builtWith}>
              {p.stack.slice(0, 5).map((s) => <li key={s}>{s}</li>)}
            </ul>
            <div className="row-links">
              <Link className="text-link" href={`/projects/${p.slug}`}>{t.cta.caseStudy}</Link>
              {p.link && <a className="text-link" href={p.link} target="_blank" rel="noopener noreferrer"><ExternalIcon />{p.linkText}</a>}
            </div>
          </div>
          <div className="work-figure">
            {p.link ? (
              <a className="figure-value figure-link" href={p.link} target="_blank" rel="noopener noreferrer">{p.highlight.value}</a>
            ) : (
              <div className="figure-value">{p.highlight.value}</div>
            )}
            <div className="figure-label">{p.highlight.label}</div>
          </div>
        </li>
      ))}
    </ul>
  );
}
