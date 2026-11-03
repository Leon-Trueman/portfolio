"use client";
import Link from "next/link";
import Receipt from "../Receipt";
import WorkList from "../WorkList";
import ContactBand from "../ContactBand";
import CvButton from "../CvButton";
import { useLang } from "../LangProvider";

export default function HomeView() {
  const { t } = useLang();
  return (
    <>
      <section className="hero">
        <div className="wrap">
          <div className="hero-copy">
            <span className="availability"><span className="dot" />{t.availability} · {t.workMode}</span>
            <h1>{t.headline}</h1>
            <p className="lead">{t.intro}</p>
            <div className="actions">
              <Link className="btn" href="/projects">{t.cta.projects}</Link>
              <CvButton />
            </div>
          </div>
          <Receipt />
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <div className="section-head">
            <h2>{t.home.work}</h2>
            <Link className="text-link" href="/projects">{t.cta.allProjects}</Link>
          </div>
          <WorkList />
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <div className="section-head">
            <h2>{t.home.skills}</h2>
            <Link className="text-link" href="/about">{t.cta.aboutMore}</Link>
          </div>
          <SkillGrid />
        </div>
      </section>

      <ContactBand />
    </>
  );
}

export function SkillGrid() {
  const { t } = useLang();
  return (
    <div className="skill-grid">
      {t.skills.map((g) => (
        <div key={g.group}>
          <h3>{g.group}</h3>
          <ul className="chips skill-chips">{g.items.map((i) => <li key={i}>{i}</li>)}</ul>
        </div>
      ))}
    </div>
  );
}
