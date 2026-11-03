"use client";
import WorkList from "../WorkList";
import { useLang } from "../LangProvider";

export default function ProjectsView() {
  const { t } = useLang();
  return (
    <div className="wrap">
      <header className="page-head">
        <h1>{t.projectsPage.title}</h1>
        <p className="lead">{t.projectsPage.lead}</p>
      </header>
      <div className="page-bottom"><WorkList /></div>
    </div>
  );
}
