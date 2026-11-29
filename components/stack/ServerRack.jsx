"use client";
import { useState } from "react";
import { modules, projects, trainings } from "@/data";
import { tr, format, formatMonth } from "@/lib/i18n";
import { useLang } from "../LangProvider";
import { btn, monoLabel } from "../ui/styles";

const CATEGORY_ORDER = ["backend", "frontend", "data", "integration", "motion", "method", "tooling"];
const DEFAULT_EQUIPPED = ["laravel", "mysql"];
const MIN_EMPTY = 4;
const byId = Object.fromEntries(modules.map((m) => [m.id, m]));
// A module is offered only when it has a visible source: a published project or a training.
// Modules used only by unpublished slots appear automatically once that slot is published.
const publishedSlugs = new Set(projects.filter((p) => p.published).map((p) => p.slug));
const rackModules = modules.filter((m) => m.trainings.length || m.projects.some((slug) => publishedSlugs.has(slug)));

// Architecture Server Rack: install modules, see which projects use ALL of them.
// Spec: "UX & interaction spec" §3 in CLAUDE.md. State is not persisted.
export default function ServerRack() {
  const { t, lang } = useLang();
  const r = t.rack;
  const [equipped, setEquipped] = useState(DEFAULT_EQUIPPED);

  // Reset returns to the default modules (not an empty rack).
  const isDefault = equipped.length === DEFAULT_EQUIPPED.length && DEFAULT_EQUIPPED.every((id) => equipped.includes(id));
  const toggle = (id) => setEquipped((list) => (list.includes(id) ? list.filter((x) => x !== id) : [...list, id]));

  const matches = equipped.length
    ? projects
        .filter((p) => p.published && equipped.every((id) => p.modules.includes(id)))
        .sort((a, b) => a.slot - b.slot)
    : [];
  const trainingIds = new Set(equipped.flatMap((id) => byId[id].trainings));
  const relatedTraining = trainings.filter((x) => trainingIds.has(x.id));
  const slots = [...equipped.map((id) => byId[id]), ...Array(MIN_EMPTY).fill(null)];

  return (
    <div className="grid grid-cols-4 gap-x-4 gap-y-10 md:grid-cols-6 md:gap-x-6 lg:grid-cols-12">
      {/* Module panel */}
      <section aria-labelledby="rack-modules-title" className="col-span-4 md:col-span-6 lg:col-span-5">
        <div className="flex items-baseline justify-between gap-4">
          <h3 id="rack-modules-title" className="text-2xl font-bold">{r.title}</h3>
        </div>
        <p className="mt-2 text-sm text-muted">{r.hint}</p>
        <h4 className={`${monoLabel} mt-6`}>{r.modulesPanel}</h4>
        <div className="mt-3 divide-y divide-line border-y border-line">
          {CATEGORY_ORDER.map((cat) => {
            const items = rackModules.filter((m) => m.category === cat);
            if (!items.length) return null;
            return (
              <div key={cat} className="grid gap-2 py-3 sm:grid-cols-[7.5rem_1fr] sm:gap-3">
                <p className={`${monoLabel} sm:pt-1.5`}>{t.stack.categories[cat]}</p>
                <ul className="flex flex-wrap gap-1.5">
                  {items.map((m) => {
                    const on = equipped.includes(m.id);
                    return (
                      <li key={m.id}>
                        <button
                          type="button"
                          aria-pressed={on}
                          onClick={() => toggle(m.id)}
                          className={`inline-flex cursor-pointer items-center gap-2 rounded-sm border px-2 py-1 font-mono text-xs transition-colors duration-150 ${
                            on
                              ? "border-accent bg-accent-soft text-accent"
                              : "border-line-strong text-muted hover:border-text hover:text-text"
                          }`}
                        >
                          <span aria-hidden="true" className={`size-1.5 rounded-full ${on ? "bg-accent" : "bg-line-strong"}`} />
                          {m.label}
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>
            );
          })}
        </div>
      </section>

      {/* Rack + results */}
      <section aria-labelledby="rack-title" className="col-span-4 md:col-span-6 lg:col-span-7">
        <div className="rounded-lg border border-line-strong bg-surface">
          <div className="flex items-center justify-between gap-3 border-b border-line px-4 py-3">
            <h3 id="rack-title" className={monoLabel}>
              {r.rackLabel} <span className="text-text">{format(r.installedCount, { n: equipped.length })}</span>
            </h3>
            <button type="button" className={btn.small} onClick={() => setEquipped(DEFAULT_EQUIPPED)} disabled={isDefault}>
              {r.reset}
            </button>
          </div>
          <ol className="space-y-1.5 p-3">
            {slots.map((m, i) => (
              <li
                key={m ? m.id : `empty-${i}`}
                className={`grid grid-cols-[2.75rem_auto_minmax(0,1fr)_auto] items-center gap-3 rounded-sm border px-3 py-2 font-mono text-xs ${
                  m ? "animate-fade-in border-line-strong bg-surface-2" : "border-dashed border-line text-muted/60"
                }`}
              >
                <span className="text-muted">{format(r.unit, { n: String(i + 1).padStart(2, "0") })}</span>
                <span aria-hidden="true" className={`size-1.5 rounded-full ${m ? "bg-accent shadow-[0_0_0_3px_var(--color-accent-soft)]" : "bg-line-strong"}`} />
                <span className={`truncate ${m ? "text-text" : ""}`}>{m ? m.label : r.empty}</span>
                <span className="text-muted uppercase">{m ? t.stack.categories[m.category] : ""}</span>
              </li>
            ))}
          </ol>
        </div>

        <div aria-live="polite" className="mt-6 space-y-6">
          {!equipped.length ? (
            <p className="text-sm text-muted">{r.idle}</p>
          ) : (
            <>
              <div>
                <h4 className={monoLabel}>{r.projectsLabel}</h4>
                {matches.length ? (
                  <ul className="mt-3 divide-y divide-line border-y border-line">
                    {matches.map((p) => (
                      <li key={p.slug}>
                        <a href={`#${p.slug}`} className="flex items-center justify-between gap-4 py-3 no-underline hover:text-accent">
                          <span className="font-medium">{tr(p.title, lang)}</span>
                          <span className="font-mono text-xs text-accent">
                            {format(t.work.slotLabel, { n: String(p.slot).padStart(2, "0") })}
                          </span>
                        </a>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="mt-3 text-sm text-muted">{r.noProjects}</p>
                )}
              </div>
              {relatedTraining.length > 0 && (
                <div>
                  <h4 className={monoLabel}>{r.trainingLabel}</h4>
                  <ul className="mt-3 divide-y divide-line border-y border-line">
                    {relatedTraining.map((x) => (
                      <li key={x.id} className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 py-3">
                        <span className="flex items-center gap-3">
                          <span className="rounded-sm border border-line-strong px-1.5 py-0.5 font-mono text-xs tracking-wider text-muted">
                            {r.trainingTag}
                          </span>
                          <span>{x.name}</span>
                        </span>
                        <span className="font-mono text-xs text-muted">{formatMonth(x.date, lang)}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </>
          )}
        </div>
      </section>
    </div>
  );
}
