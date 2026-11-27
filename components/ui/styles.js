// Shared Tailwind class strings (tokens only). Keep transitions ≤ 250ms.
const base =
  "inline-flex items-center justify-center gap-2 rounded-md font-medium no-underline transition-colors duration-150 disabled:cursor-not-allowed disabled:opacity-50 [&_svg]:size-4 [&_svg]:shrink-0";

export const btn = {
  primary: `${base} h-11 px-5 text-sm bg-accent text-bg hover:bg-text`,
  secondary: `${base} h-11 px-5 text-sm border border-line-strong text-text hover:border-text`,
  small: `${base} h-8 px-3 text-xs font-mono border border-line-strong text-text hover:border-accent hover:text-accent`,
  icon: "grid size-10 shrink-0 cursor-pointer place-items-center rounded-md border border-line-strong text-text transition-colors duration-150 hover:border-text [&_svg]:size-[18px]",
};

export const chip = "inline-flex items-center rounded-sm border border-line-strong px-2 py-0.5 font-mono text-xs text-muted";

export const monoLabel = "font-mono text-xs uppercase tracking-wider text-muted";

export const field =
  "w-full rounded-md border border-line-strong bg-surface px-3.5 py-2.5 text-base text-text placeholder:text-muted/70 focus:border-accent focus:outline-none";
