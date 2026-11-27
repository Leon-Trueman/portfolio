// i18n helpers for the data layer. Pure functions, safe on server and client.

export const languages = [
  { code: "en", label: "English", locale: "en-US" },
  { code: "id", label: "Indonesia", locale: "id-ID" },
];
export const defaultLang = "en";

const localeOf = (lang) => (languages.find((l) => l.code === lang) || languages[0]).locale;

/** Read a translated field `{ en, id }`. Plain strings/arrays pass through unchanged. */
export function tr(field, lang = defaultLang) {
  if (field == null) return "";
  if (typeof field === "object" && !Array.isArray(field) && "en" in field && Object.keys(field).every((k) => k === "en" || k === "id")) {
    return field[lang] ?? field[defaultLang] ?? "";
  }
  return field;
}

/** Fill a template: format("{n} courses", { n: 8 }) → "8 courses". Unknown keys stay as-is. */
export function format(template, vars = {}) {
  return String(template).replace(/\{(\w+)\}/g, (m, key) => (key in vars ? String(vars[key]) : m));
}

/** 3.64 → "3.64" (en) / "3,64" (id). */
export function formatNumber(n, lang = defaultLang, digits = 2) {
  return new Intl.NumberFormat(localeOf(lang), { minimumFractionDigits: digits, maximumFractionDigits: digits }).format(n);
}

/** "2026-09" → "Sep 2026" (en) / "Sep 2026" (id). A bare year ("2026") is returned as the year. */
export function formatMonth(iso, lang = defaultLang) {
  if (!iso) return "";
  const [y, m] = String(iso).split("-").map(Number);
  if (!m) return String(y);
  return new Intl.DateTimeFormat(localeOf(lang), { month: "short", year: "numeric", timeZone: "UTC" }).format(
    new Date(Date.UTC(y, m - 1, 1)),
  );
}

/** "2026-11-03" → "Nov 3, 2026" (en) / "3 Nov 2026" (id). */
export function formatDay(iso, lang = defaultLang) {
  if (!iso) return "";
  const [y, m, d] = String(iso).split("-").map(Number);
  return new Intl.DateTimeFormat(localeOf(lang), { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }).format(
    new Date(Date.UTC(y, m - 1, d)),
  );
}

/** { start, end } → "Sep 2026 – now". `end: null` uses `presentLabel`; equal start/end shows once. */
export function formatPeriod(period, lang = defaultLang, presentLabel = "") {
  if (!period) return "";
  const start = formatMonth(period.start, lang);
  if (period.end === null) return `${start} – ${presentLabel}`;
  const end = formatMonth(period.end, lang);
  return !end || end === start ? start : `${start} – ${end}`;
}
