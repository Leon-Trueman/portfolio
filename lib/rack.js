// Stack filter logic (formerly the Architecture Server Rack), shared by the stack index.
// Honest sources only: a module is offered when it has a published project or a training.
import { modules, projects, trainings } from "@/data";

export const CATEGORY_ORDER = ["backend", "frontend", "data", "integration", "motion", "method", "tooling"];
export const DEFAULT_SELECTED = ["laravel", "mysql"];

export const moduleById = Object.fromEntries(modules.map((m) => [m.id, m]));
const published = projects.filter((p) => p.published);
const publishedSlugs = new Set(published.map((p) => p.slug));

/** Modules with a visible source, in category order. */
export const indexModules = CATEGORY_ORDER.flatMap((cat) =>
  modules.filter((m) => m.category === cat && (m.trainings.length || m.projects.some((s) => publishedSlugs.has(s)))),
);

/** Published projects that use EVERY selected module (intersection), in slot order. */
export function projectsUsingAll(ids) {
  if (!ids.length) return [];
  return published.filter((p) => ids.every((id) => p.modules.includes(id))).sort((a, b) => a.slot - b.slot);
}

/** Published projects that use one module. */
export const projectsUsing = (id) => projectsUsingAll([id]);

/** Trainings linked to any of the selected modules, newest first (data order). */
export function trainingsFor(ids) {
  const set = new Set(ids.flatMap((id) => moduleById[id]?.trainings || []));
  return trainings.filter((t) => set.has(t.id));
}

export const isDefaultSelection = (ids) => ids.length === DEFAULT_SELECTED.length && DEFAULT_SELECTED.every((id) => ids.includes(id));
