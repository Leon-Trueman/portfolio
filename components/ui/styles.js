// Shared Tailwind class strings (semantic tokens only). v3 rule: no boxed buttons, no bordered chips.
// Actions are text with a hair-line underline; icon buttons are round with a hair-line ring.
const base =
  "group/btn inline-flex cursor-pointer items-center gap-2 no-underline transition-[color,--wght] duration-200 disabled:cursor-not-allowed disabled:opacity-50 [&_svg]:size-4 [&_svg]:shrink-0";

export const btn = {
  // Text action: heavier weight on hover, underline grows from a hair-line.
  primary: `${base} vf [--wght:600] hover:[--wght:800] py-2 text-base text-text underline decoration-1 underline-offset-[6px] hover:decoration-2 hover:text-accent`,
  secondary: `${base} vf [--wght:500] hover:[--wght:700] py-2 text-base text-text underline decoration-line decoration-1 underline-offset-[6px] hover:decoration-current hover:text-accent`,
  small: `${base} py-1 font-mono text-xs text-text underline decoration-line underline-offset-4 hover:decoration-current hover:text-accent`,
  icon: "grid size-11 shrink-0 cursor-pointer place-items-center rounded-full text-text ring-1 ring-line transition-[color,box-shadow,background-color] duration-200 hover:bg-text hover:text-bg hover:ring-text [&_svg]:size-[18px]",
};

// Technology lists are plain text separated by slashes (no bordered chips).
export const chip = "font-mono text-xs text-text after:ml-2 after:text-muted after:content-['/'] last:after:content-none";

export const monoLabel = "font-mono text-xs uppercase tracking-[0.12em] text-muted";

// Hair-line rules.
export const hair = "border-line";
