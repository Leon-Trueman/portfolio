// "LT" monogram, viewBox 0 0 64 64. Plain data, shared by components/ui/Logo.jsx and scripts/build-icons.mjs.
// Source: Leon's solid logo (public/photos/leon-logo.svg, git-ignored once processed).

/** The L: slanted stem with a top serif, a foot, and a rising end serif (same in both versions). */
export const LOGO_L = "M27 11H39L38 14.5H34.5L25.5 49.5H41L43.5 41H47L44.5 53H16.5L17.5 49.5H20.5L29.5 14.5H26L27 11Z";

/** Solid version (favicon, small icons): heavy T bar with long bent ends. */
export const LOGO_T_SOLID = ["M12 16H29.5L28 20H16V26H12V16Z", "M38.5 16H52V26H48V20H37L38.5 16Z"];

/**
 * Elegant version (header, menu, preloader): a thin Bodoni-style T bar, 2.4 units thick (y 16.8–19.2),
 * with small upright serifs at both ends (1.3 × 6.8). The inner ends follow the slant of the L stem
 * (x = 29.5 − (y − 14.5) · 9/35 on the left edge, +5 on the right), leaving exactly 1.5 units on each side.
 */
export const LOGO_T_ELEGANT = [
  "M12 14.6H13.3V16.8H27.41L26.79 19.2H13.3V21.4H12Z",
  "M35.41 16.8H50.7V14.6H52V21.4H50.7V19.2H34.79Z",
];
