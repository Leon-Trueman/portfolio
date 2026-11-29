// Shared Tailwind class strings (semantic tokens only, sharp corners). Keep transitions ≤ 250ms.
// Never place these directly on an orange poster: wrap them in a .theme-cream / .theme-navy panel.
const base =
  "inline-flex items-center justify-center gap-2 font-semibold no-underline transition-colors duration-150 disabled:cursor-not-allowed disabled:opacity-50 [&_svg]:size-4 [&_svg]:shrink-0";

export const btn = {
  primary: `${base} h-11 cursor-pointer px-5 text-sm border-2 border-text bg-text text-bg hover:border-accent hover:bg-accent`,
  secondary: `${base} h-11 cursor-pointer px-5 text-sm border-2 border-text text-text hover:bg-text hover:text-bg`,
  small: `${base} h-8 cursor-pointer px-3 text-xs font-mono font-medium border border-text text-text hover:bg-text hover:text-bg`,
  icon: "grid size-10 shrink-0 cursor-pointer place-items-center border-2 border-text text-text transition-colors duration-150 hover:bg-text hover:text-bg [&_svg]:size-[18px]",
};

export const chip = "inline-flex items-center border border-line-strong px-2 py-0.5 font-mono text-xs text-text";

export const monoLabel = "font-mono text-xs uppercase tracking-wider text-muted";
