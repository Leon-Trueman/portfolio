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
export const rackModuleCount = rackModules.length;

// Decorative rail of mounting holes on both sides of the chassis.
function Rail() {
  return (
    <span
      aria-hidden="true"
      className="w-3 shrink-0 bg-[radial-gradient(circle,var(--color-line-strong)_1.5px,transparent_2px)] bg-[length:12px_14px] bg-repeat-y"
    />
  );
}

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
    <div className="grid grid-cols-4 gap-x-6 gap-y-12 md:grid-cols-6 lg:grid-cols-12 lg:gap-x-10">
      {/* Module tray */}
      <section aria-labelledby="rack-modules-title" className="col-span-4 md:col-span-6 lg:col-span-5">
        <h3 id="rack-modules-title" className="text-2xl font-bold">{r.title}</h3>
        <p className="mt-2 max-w-[34rem] text-sm text-muted">{r.hint}</p>
        <h4 className={`${monoLabel} mt-6`}>{r.modulesPanel}</h4>
        <div className="mt-3 border-y-2 border-line-strong">
          {CATEGORY_ORDER.map((cat) => {
            const items = rackModules.filter((m) => m.category === cat);
            if (!items.length) return null;
            return (
              <div key={cat} className="grid gap-2 border-b border-line py-3 last:border-b-0 sm:grid-cols-[7.5rem_1fr] sm:gap-3">
                <p className={`${monoLabel} sm:pt-2`}>{t.stack.categories[cat]}</p>
                <ul className="flex flex-wrap gap-2">
                  {items.map((m) => {
                    const on = equipped.includes(m.id);
                    return (
                      <li key={m.id}>
                        <button
                          type="button"
                          aria-pressed={on}
                          onClick={() => toggle(m.id)}
                          className={`group inline-flex cursor-pointer items-center gap-2 border-2 border-text py-1.5 pr-2.5 pl-1.5 font-mono text-xs transition-[background-color,color,transform] duration-150 active:translate-y-px ${
                            on ? "bg-text text-bg" : "bg-bg text-text hover:bg-surface-2"
                          }`}
                        >
                          {/* Connector pins: a module is a part that plugs into the rack. */}
                          <span aria-hidden="true" className="flex h-3.5 items-stretch gap-[2px]">
                            <span className="w-[2px] bg-current opacity-60" />
                            <span className="w-[2px] bg-current opacity-60" />
                            <span className="w-[2px] bg-current opacity-60" />
                          </span>
                          {m.label}
                          <span aria-hidden="true" className={`size-1.5 ${on ? "bg-graphic" : "bg-line"}`} />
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
        <div className="theme-navy border-2 border-line-strong bg-bg text-text">
          <div className="flex items-center justify-between gap-3 border-b border-line px-4 py-3">
            <h3 id="rack-title" className={monoLabel}>
              {r.rackLabel} <span className="text-text">{format(r.installedCount, { n: equipped.length })}</span>
            </h3>
            <button type="button" className={btn.small} onClick={() => setEquipped(DEFAULT_EQUIPPED)} disabled={isDefault}>
              {r.reset}
            </button>
          </div>
          <div className="flex gap-3 p-3">
            <Rail />
            <ol className="min-w-0 flex-1 space-y-1.5">
              {slots.map((m, i) => (
                <li key={m ? m.id : `empty-${i}`} className="grid grid-cols-[2.75rem_minmax(0,1fr)] items-stretch gap-2 font-mono text-xs">
                  <span className="flex items-center text-muted">{format(r.unit, { n: String(i + 1).padStart(2, "0") })}</span>
                  {m ? (
                    <span className="theme-glacier grid animate-slot-in grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 border-2 border-line-strong bg-bg px-3 py-2 text-text">
                      <span aria-hidden="true" className="size-2 bg-graphic" />
                      <span className="truncate font-medium">{m.label}</span>
                      <span className="text-muted uppercase">{t.stack.categories[m.category]}</span>
                    </span>
                  ) : (
                    <span className="flex items-center border border-dashed border-line px-3 py-2 text-muted">{r.empty}</span>
                  )}
                </li>
              ))}
            </ol>
            <Rail />
          </div>
        </div>

        <div aria-live="polite" className="mt-6 space-y-6">
          {!equipped.length ? (
            <p className="text-sm text-muted">{r.idle}</p>
          ) : (
            <>
              <div>
                <h4 className={monoLabel}>{r.projectsLabel}</h4>
                {matches.length ? (
                  <ul className="mt-3 divide-y divide-line border-y-2 border-line-strong">
                    {matches.map((p) => (
                      <li key={p.slug}>
                        <a href={`#${p.slug}`} className="flex items-center justify-between gap-4 py-3 font-medium no-underline hover:text-accent">
                          <span>{tr(p.title, lang)}</span>
                          <span className="font-mono text-xs text-accent">{format(t.work.slotLabel, { n: String(p.slot).padStart(2, "0") })}</span>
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
                  <ul className="mt-3 divide-y divide-line border-y-2 border-line-strong">
                    {relatedTraining.map((x) => (
                      <li key={x.id} className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 py-3">
                        <span className="flex items-center gap-3">
                          <span className="border border-line-strong px-1.5 py-0.5 font-mono text-xs tracking-wider text-muted">{r.trainingTag}</span>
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
