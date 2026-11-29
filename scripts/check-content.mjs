// Content validation for data/. Runs via `npm run check:content` and automatically before `npm run build`.
// Exits with code 1 (failing the build) when any rule below is broken.
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = fileURLToPath(new URL("..", import.meta.url));
const data = await import(pathToFileURL(join(root, "data/index.js")).href);
const { site, copy, projects, thesis, modules, trainings, education, signature, shots, cv } = data;

const errors = [];
const fail = (msg) => errors.push(msg);
const isHttpsUrl = (u) => {
  try {
    return new URL(u).protocol === "https:";
  } catch {
    return false;
  }
};
const isEmpty = (v) => v == null || (typeof v === "string" && v.trim() === "") || (Array.isArray(v) && v.length === 0);

// A translated field is an object whose only keys are "en"/"id" (and has "en"). Objects with an `id` identifier are not.
const isTranslated = (v) => !!v && typeof v === "object" && !Array.isArray(v) && "en" in v && Object.keys(v).every((k) => k === "en" || k === "id");

// 1. Translated fields `{ en, id }` must have both languages filled (arrays: same length, no empty items).
function checkBilingual(node, path) {
  if (typeof node === "function") return fail(`${path}: functions are not allowed in data (must be serializable)`);
  if (!node || typeof node !== "object") return;
  if (isTranslated(node)) {
    for (const lang of ["en", "id"]) {
      const v = node[lang];
      if (isEmpty(v)) fail(`${path}.${lang} is empty`);
      else if (Array.isArray(v) && v.some(isEmpty)) fail(`${path}.${lang} has an empty item`);
    }
    if (Array.isArray(node.en) && Array.isArray(node.id) && node.en.length !== node.id.length)
      fail(`${path}: en has ${node.en.length} items, id has ${node.id.length}`);
    return;
  }
  for (const [k, v] of Object.entries(node)) checkBilingual(v, `${path}${Array.isArray(node) ? `[${k}]` : `.${k}`}`);
}
for (const [name, value] of Object.entries({ site, projects, thesis, modules, trainings, education })) checkBilingual(value, name);

// 2. copy/en.js and copy/id.js must have identical keys (and array lengths); no empty strings.
function compareCopy(a, b, path) {
  if (typeof a === "function" || typeof b === "function") return fail(`copy${path}: functions are not allowed`);
  if (Array.isArray(a) || Array.isArray(b)) {
    if (!Array.isArray(a) || !Array.isArray(b)) return fail(`copy${path}: array in one language only`);
    if (a.length !== b.length) fail(`copy${path}: en has ${a.length} items, id has ${b.length}`);
    a.forEach((v, i) => i < b.length && compareCopy(v, b[i], `${path}[${i}]`));
    return;
  }
  if (a && typeof a === "object" && b && typeof b === "object") {
    for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) {
      if (!(k in a)) fail(`copy${path}.${k} missing in en`);
      else if (!(k in b)) fail(`copy${path}.${k} missing in id`);
      else compareCopy(a[k], b[k], `${path}.${k}`);
    }
    return;
  }
  if (typeof a !== typeof b) return fail(`copy${path}: type differs (en ${typeof a}, id ${typeof b})`);
  if (typeof a === "string" && (a.trim() === "" || b.trim() === "")) fail(`copy${path}: empty string`);
}
compareCopy(copy.en, copy.id, "");

// 3. Projects: unique slots (1–5) and slugs, valid kind/status, status labels exist in copy.
const KINDS = ["live-case", "live", "doc"];
const CATEGORIES = ["backend", "frontend", "data", "integration", "method", "tooling", "motion"];
const STATUSES = ["live", "thesis", "planned"];
const seenSlots = new Set();
const seenSlugs = new Set();
for (const p of projects) {
  if (!Number.isInteger(p.slot) || p.slot < 1 || p.slot > 5) fail(`projects[${p.slug}]: slot ${p.slot} must be 1–5`);
  if (seenSlots.has(p.slot)) fail(`projects: duplicate slot ${p.slot}`);
  if (seenSlugs.has(p.slug)) fail(`projects: duplicate slug "${p.slug}"`);
  seenSlots.add(p.slot);
  seenSlugs.add(p.slug);
  if (!KINDS.includes(p.kind)) fail(`projects[${p.slug}]: unknown kind "${p.kind}"`);
  if (!STATUSES.includes(p.status)) fail(`projects[${p.slug}]: unknown status "${p.status}"`);
  for (const lang of ["en", "id"]) if (isEmpty(copy[lang].work?.status?.[p.status])) fail(`copy.${lang}.work.status.${p.status} missing`);
  if (p.kind !== "doc" && !p.livePreview) fail(`projects[${p.slug}]: live slot needs a livePreview object`);
  if (p.kind === "doc" && p.livePreview?.enabled) fail(`projects[${p.slug}]: doc slot cannot have an enabled live preview`);
  if (p.livePreview?.enabled && !isHttpsUrl(p.livePreview.url)) fail(`projects[${p.slug}].livePreview.url must be https when enabled`);
  if (p.published && p.kind !== "doc" && !isHttpsUrl(p.liveUrl)) fail(`projects[${p.slug}]: a published live slot needs an https liveUrl`);
  if (p.published && p.status === "planned") fail(`projects[${p.slug}]: published slot cannot have status "planned"`);
  if (p.repoUrl != null && !isHttpsUrl(p.repoUrl)) fail(`projects[${p.slug}].repoUrl must be an https URL`);
}

// 3b. Case studies (live-case slots): every field present in EN and ID; flow steps reference lifelines.
const bothLangs = (v) => v && !isEmpty(v.en) && !isEmpty(v.id);
for (const p of projects.filter((x) => x.kind === "live-case")) {
  const cs = p.caseStudy;
  if (!cs) { fail(`projects[${p.slug}]: live-case slot needs a caseStudy`); continue; }
  for (const key of ["context", "problem", "status", "security"]) if (!bothLangs(cs[key])) fail(`projects[${p.slug}].caseStudy.${key} must have en and id`);
  if (!bothLangs(p.myPart)) fail(`projects[${p.slug}].myPart (used by the case study) must have en and id`);
  const lifelineIds = new Set((cs.lifelines || []).map((l) => l.id));
  if (lifelineIds.size < 2) fail(`projects[${p.slug}].caseStudy.lifelines: need at least 2`);
  (cs.lifelines || []).forEach((l, i) => !bothLangs(l.label) && fail(`projects[${p.slug}].caseStudy.lifelines[${i}].label must have en and id`));
  if (!Array.isArray(cs.flow) || !cs.flow.length) fail(`projects[${p.slug}].caseStudy.flow is empty`);
  (cs.flow || []).forEach((s, i) => {
    if (s.step !== i + 1) fail(`projects[${p.slug}].caseStudy.flow[${i}]: step ${s.step}, expected ${i + 1}`);
    if (!lifelineIds.has(s.from) || !lifelineIds.has(s.to)) fail(`projects[${p.slug}].caseStudy.flow[${i}]: unknown lifeline "${s.from}" → "${s.to}"`);
    if (!bothLangs(s.label) || !bothLangs(s.detail)) fail(`projects[${p.slug}].caseStudy.flow[${i}]: label and detail must have en and id`);
  });
}

// 4. Modules: unique ids, references to projects/trainings exist, and both sides agree.
const moduleIds = new Set();
const trainingIds = new Set(trainings.map((t) => t.id));
if (trainingIds.size !== trainings.length) fail("trainings: duplicate id");
for (const m of modules) {
  if (moduleIds.has(m.id)) fail(`modules: duplicate id "${m.id}"`);
  moduleIds.add(m.id);
  for (const slug of m.projects) {
    if (!seenSlugs.has(slug)) fail(`modules[${m.id}].projects: unknown project "${slug}"`);
    else if (!projects.find((p) => p.slug === slug).modules.includes(m.id))
      fail(`modules[${m.id}] lists project "${slug}", but projects[${slug}].modules does not include "${m.id}"`);
  }
  for (const t of m.trainings) if (!trainingIds.has(t)) fail(`modules[${m.id}].trainings: unknown training "${t}"`);
  if (m.projects.length === 0 && m.trainings.length === 0) fail(`modules[${m.id}]: needs at least one source`);
  if (!CATEGORIES.includes(m.category)) fail(`modules[${m.id}]: unknown category "${m.category}"`);
  for (const lang of ["en", "id"]) if (isEmpty(copy[lang].stack?.categories?.[m.category])) fail(`copy.${lang}.stack.categories.${m.category} missing`);
}
for (const p of projects)
  for (const id of p.modules) {
    if (!moduleIds.has(id)) fail(`projects[${p.slug}].modules: unknown module "${id}"`);
    else if (!modules.find((m) => m.id === id).projects.includes(p.slug))
      fail(`projects[${p.slug}] uses module "${id}", but modules[${id}].projects does not list it`);
  }

// 5. Dates are ISO (YYYY, YYYY-MM or YYYY-MM-DD).
const ISO = /^\d{4}(-\d{2}(-\d{2})?)?$/;
const checkDate = (v, path) => v != null && !ISO.test(v) && fail(`${path}: "${v}" is not an ISO date`);
for (const p of projects) if (p.period) { checkDate(p.period.start, `projects[${p.slug}].period.start`); checkDate(p.period.end, `projects[${p.slug}].period.end`); }
for (const t of trainings) { if (!t.date) fail(`trainings[${t.id}]: missing date`); checkDate(t.date, `trainings[${t.id}].date`); }
checkDate(education.graduated, "education.graduated");
checkDate(site.availableFrom, "site.availableFrom");

// 6. Thesis: exactly 7 rules, priorities 1..7 in order, codes in StockAnalysisService::resolveStatus() order (the code that runs).
const RULE_ORDER = ["OUT_OF_STOCK", "NEW_PRODUCT", "DEAD_STOCK", "SLOW_MOVING", "LOW_STOCK", "FAST_SELLING", "NORMAL"];
const codes = thesis.rules.map((r) => r.code);
if (codes.join() !== RULE_ORDER.join()) fail(`thesis.rules: code order is ${codes.join(" → ")}, expected ${RULE_ORDER.join(" → ")}`);
if (thesis.rules.length !== 7) fail(`thesis.rules: expected 7 rules, found ${thesis.rules.length}`);
thesis.rules.forEach((r, i) => r.priority !== i + 1 && fail(`thesis.rules[${i}]: priority ${r.priority}, expected ${i + 1}`));
if (new Set(thesis.rules.map((r) => r.code)).size !== thesis.rules.length) fail("thesis.rules: duplicate code");
thesis.rules.forEach((r) => {
  for (const key of ["condition", "recommendation", "message"]) if (!bothLangs(r[key])) fail(`thesis.rules[${r.code}].${key} must have en and id`);
  if (isEmpty(r.label) || isEmpty(r.expression)) fail(`thesis.rules[${r.code}]: label and expression are required`);
});
// 6b. Thesis tech doc: problem, facts and the architecture diagram (lifelines + steps that reference them).
if (!bothLangs(thesis.problem)) fail("thesis.problem must have en and id");
if (!thesis.facts?.length) fail("thesis.facts is empty");
thesis.facts?.forEach((x) => (isEmpty(x.formula) || !bothLangs(x.label)) && fail(`thesis.facts[${x.id}]: formula and label (en/id) are required`));
{
  const ids = new Set((thesis.architecture?.lifelines || []).map((l) => l.id));
  if (ids.size < 2) fail("thesis.architecture.lifelines: need at least 2");
  (thesis.architecture?.flow || []).forEach((st, i) => {
    if (st.step !== i + 1) fail(`thesis.architecture.flow[${i}]: step ${st.step}, expected ${i + 1}`);
    if (!ids.has(st.from) || !ids.has(st.to)) fail(`thesis.architecture.flow[${i}]: unknown lifeline "${st.from}" → "${st.to}"`);
    if (!bothLangs(st.label) || !bothLangs(st.detail)) fail(`thesis.architecture.flow[${i}]: label and detail must have en and id`);
  });
  if (!thesis.architecture?.flow?.length) fail("thesis.architecture.flow is empty");
}

// 6c. Hero photo (optional): every generated file exists in public/ and the alt text is bilingual.
if (site.heroPhoto != null) {
  const hp = site.heroPhoto;
  const files = [
    ...(hp.sources || []).flatMap((w) => [`${hp.base}-${w}.avif`, `${hp.base}-${w}.webp`]),
    ...(hp.avatar ? [`${hp.avatar.base}.avif`, `${hp.avatar.base}.webp`] : []),
  ];
  if (typeof hp.base !== "string" || !hp.base.startsWith("/") || !files.length) fail("site.heroPhoto needs base (path in public/) and sources (widths)");
  for (const f of files) {
    try {
      statSync(join(root, "public", f));
    } catch {
      fail(`site.heroPhoto: public${f} does not exist (run scripts/process-hero.mjs)`);
    }
  }
  if (!bothLangs(hp.alt)) fail("site.heroPhoto.alt must have en and id");
  if (!Number.isInteger(hp.width) || !Number.isInteger(hp.height)) fail("site.heroPhoto: width and height (px) are required");
}

// 6d. Work track (v3): every published live slot needs a one-sentence oneLiner and its screenshots (data/shots.js + files).
const exists = (p) => {
  try {
    statSync(join(root, "public", p));
    return true;
  } catch {
    return false;
  }
};
for (const p of projects.filter((x) => x.published && x.kind !== "doc")) {
  if (!bothLangs(p.oneLiner)) fail(`projects[${p.slug}].oneLiner must have en and id`);
  for (const variant of ["desktop", "mobile"]) {
    const s = shots?.[p.slug]?.[variant];
    if (!s?.widths?.length || !s.width || !s.height) {
      fail(`data/shots.js: ${p.slug}.${variant} missing (run scripts/process-shots.mjs)`);
      continue;
    }
    for (const w of s.widths)
      for (const ext of ["avif", "webp"]) if (!exists(`/projects/${p.slug}-${variant}-${w}.${ext}`)) fail(`public/projects/${p.slug}-${variant}-${w}.${ext} does not exist`);
  }
}

// 6d2. CV: preview files from data/cv.js exist (scripts/process-cv.mjs).
if (!cv?.version || !cv.preview?.widths?.length) fail("data/cv.js missing (run scripts/process-cv.mjs)");
else for (const w of cv.preview.widths) for (const ext of ["avif", "webp"]) if (!exists(`/cv-preview-${w}.${ext}`)) fail(`public/cv-preview-${w}.${ext} does not exist`);
for (const f of [site.cvFile, site.cvPreview]) if (!exists(f)) fail(`public${f} does not exist`);

// 6e. Signature (optional): { viewBox, paths[] } of SVG path strings.
if (signature != null) {
  if (!/^0 0 \d+(\.\d+)? \d+(\.\d+)?$/.test(signature.viewBox || "")) fail('signature.viewBox must look like "0 0 W H"');
  if (!Array.isArray(signature.paths) || !signature.paths.length || signature.paths.some((d) => typeof d !== "string" || !/^M/i.test(d)))
    fail("signature.paths must be a non-empty list of SVG path strings");
}

// 6f. Removed for good (v3): the work mode line ("on-site / hybrid / remote").
for (const lang of ["en", "id"]) if (/on-site|hybrid|remote/i.test(JSON.stringify(copy[lang]))) fail(`copy.${lang}: the work mode (on-site/hybrid/remote) was removed and must not come back`);

// 7. The word "Duitku" must not appear anywhere in data/.
function filesIn(dir) {
  return readdirSync(dir).flatMap((f) => (statSync(join(dir, f)).isDirectory() ? filesIn(join(dir, f)) : [join(dir, f)]));
}
for (const file of filesIn(join(root, "data")))
  if (/duitku/i.test(readFileSync(file, "utf8"))) fail(`${relative(root, file)}: contains "Duitku"`);

if (errors.length) {
  console.error(`\n✗ check:content failed (${errors.length} problem${errors.length > 1 ? "s" : ""}):`);
  for (const e of errors) console.error(`  - ${e}`);
  console.error("");
  process.exit(1);
}
console.log(
  `✓ check:content passed: ${projects.length} projects, ${modules.length} modules, ${trainings.length} trainings, ${thesis.rules.length} rules, copy keys identical (en/id).`,
);
