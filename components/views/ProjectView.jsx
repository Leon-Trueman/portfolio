"use client";
import Link from "next/link";
import { useLang } from "../LangProvider";
import { ExternalIcon } from "../Icons";

export default function ProjectView({ slug }) {
  const { t } = useLang();
  const index = t.projects.findIndex((x) => x.slug === slug);
  const p = t.projects[index];
  const next = t.projects[(index + 1) % t.projects.length];
  const L = t.caseLabels;

  return (
    <div className="wrap">
      <header className="page-head">
        <Link className="back" href="/projects">← {t.cta.back}</Link>
        <h1>{p.name}</h1>
        <p className="lead">{p.summary}</p>
        {p.link && (
          <div className="actions">
            <a className="btn" href={p.link} target="_blank" rel="noopener noreferrer"><ExternalIcon />{t.cta.visit}: {p.linkText}</a>
          </div>
        )}
        <dl className="facts">
          <div><dt>{L.role}</dt><dd>{p.role}</dd></div>
          <div><dt>{L.period}</dt><dd>{p.period}</dd></div>
          <div><dt>{L.status}</dt><dd>{p.status}</dd></div>
          <div><dt>{p.link ? L.website : L.stack}</dt><dd>{p.link ? <a href={p.link} target="_blank" rel="noopener noreferrer">{p.linkText}</a> : p.stack.slice(0, 3).join(", ")}</dd></div>
        </dl>
      </header>

      <section className="case">
        <h2>{L.overview}</h2>
        <div className="case-body">
          <p>{p.overview}</p>
          <div className="big-figure"><strong>{p.highlight.value}</strong><span className="muted">{p.highlight.label}</span></div>
        </div>
      </section>
      <section className="case">
        <h2>{L.features}</h2>
        <div className="case-body"><ul className="ticks">{p.features.map((f) => <li key={f}>{f}</li>)}</ul></div>
      </section>
      <section className="case">
        <h2>{L.myPart}</h2>
        <div className="case-body"><ul className="ticks">{p.myPart.map((f) => <li key={f}>{f}</li>)}</ul></div>
      </section>
      <section className="case">
        <h2>{L.stack}</h2>
        <div className="case-body"><ul className="chips">{p.stack.map((s) => <li key={s}>{s}</li>)}</ul></div>
      </section>

      {next.slug !== p.slug && (
        <Link className="next-project" href={`/projects/${next.slug}`}>
          <span>{t.cta.next}</span>
          <strong>{next.name}</strong>
        </Link>
      )}
    </div>
  );
}
