// Single entry point for the content model. Import from "@/data".
import { en } from "./copy/en.js";
import { id } from "./copy/id.js";

export { site } from "./site.js";
export { projects } from "./projects.js";
export { thesis } from "./thesis.js";
export { modules } from "./modules.js";
export { trainings } from "./trainings.js";
export { education } from "./education.js";
export { signature } from "./signature.js";
export { shots } from "./shots.js";
export { cv } from "./cv.js";
export { languages, defaultLang } from "../lib/i18n.js";

/** UI copy per language: copy.en, copy.id */
export const copy = { en, id };
