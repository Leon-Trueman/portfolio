"use client";
import { education, trainings } from "@/data/profile";
import { useLang } from "../LangProvider";
import CvButton from "../CvButton";
import { SkillGrid } from "./HomeView";

export default function AboutView() {
  const { t } = useLang();
  const a = t.about;
  return (
    <div className="wrap">
      <header className="page-head"><h1>{a.title}</h1></header>
      <div className="about-grid">
        <div className="prose">
          {a.paragraphs.map((p, i) => <p key={i} className={i === 0 ? "lead" : undefined}>{p}</p>)}
          <div className="actions" style={{ marginTop: 8 }}><CvButton /></div>
        </div>
        <aside className="edu-card" aria-label={a.education}>
          <span className="muted">{a.education}</span>
          <h3>{education.school}</h3>
          <span>{a.degree}</span>
          <span className="muted">{education.period}</span>
          <div className="gpa">{education.gpa}</div>
          <span className="muted">{a.gpaLabel}. {a.gradNote}</span>
        </aside>
      </div>
      <section className="section">
        <div className="section-head"><h2>{a.skills}</h2></div>
        <SkillGrid />
      </section>
      <section className="section page-bottom">
        <div className="section-head">
          <div>
            <h2>{a.training}</h2>
            <p className="muted" style={{ marginTop: 8 }}>{a.trainingNote(trainings.length)}</p>
          </div>
        </div>
        <ol className="timeline">
          {trainings.map((tr) => <li key={tr.name}><time>{tr.date}</time><span>{tr.name}</span></li>)}
        </ol>
      </section>
    </div>
  );
}
