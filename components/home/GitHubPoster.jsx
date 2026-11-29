"use client";
import { site } from "@/data";
import { useLang } from "../LangProvider";
import Poster from "../layout/Poster";
import GitHubTelemetry from "../stack/GitHubTelemetry";

// Poster 05 (navy). `github` comes from the server (lib/github.js via app/page.jsx); null → fallback card.
export default function GitHubPoster({ github }) {
  const { t } = useLang();
  const chapter = t.chapters.find((c) => c.id === "github");
  const specs = [
    { label: t.spec.user, value: `@${site.githubUsername}` },
    { label: t.spec.source, value: t.github.sourceValue },
    { label: t.spec.refresh, value: t.github.refreshValue },
  ];
  return (
    <Poster id={chapter.id} number={chapter.number} title={chapter.title} theme="navy" specs={specs}>
      <div className="mt-12 lg:mt-16">
        <GitHubTelemetry data={github} />
      </div>
    </Poster>
  );
}
