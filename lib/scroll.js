// Scroll helpers shared by the drawer, the hash dialogs, the work slots and the smooth-scroll provider.
// Lenis (components/motion/SmoothScroll.jsx) registers itself here; without it (reduced motion, no JS yet)
// everything falls back to native window scrolling.

let lenis = null;
let locks = 0;
let prevOverflow = "";
let slotScroller = null;

export const setLenis = (instance) => {
  lenis = instance;
};
export const getLenis = () => lenis;

export const prefersReducedMotion = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Lock page scroll (drawer, dialogs). Nested locks are counted. */
export function lockScroll() {
  if (locks++ > 0) return;
  prevOverflow = document.body.style.overflow;
  document.body.style.overflow = "hidden";
  lenis?.stop();
}
export function unlockScroll() {
  if (locks === 0) return;
  if (--locks > 0) return;
  document.body.style.overflow = prevOverflow;
  lenis?.start();
}

/** Scroll the window to `y` (px). Smooth unless asked otherwise or reduced motion is on. */
export function scrollToY(y, { smooth = true } = {}) {
  const instant = !smooth || prefersReducedMotion();
  const top = Math.max(0, Math.round(y));
  if (lenis) lenis.scrollTo(top, { immediate: instant, force: true });
  else window.scrollTo({ top, behavior: instant ? "instant" : "smooth" });
}

/** Document position of an element (outer poster sections are never transformed). */
export const docTop = (el) => el.getBoundingClientRect().top + window.scrollY;

const topbarHeight = () => document.querySelector("[data-topbar]")?.offsetHeight ?? 64;

/** Scroll a chapter/section to just below the sticky top bar. */
export function scrollToElement(el, opts) {
  if (el) scrollToY(docTop(el) - topbarHeight(), opts);
}

/**
 * Work slots live in a horizontal track while it is pinned, so their position is not their box.
 * The work poster registers a function that returns true when it handled the slot id.
 */
export const setSlotScroller = (fn) => {
  slotScroller = fn;
};
export function scrollToSlot(id, opts) {
  if (slotScroller?.(id, opts)) return;
  scrollToElement(document.getElementById(id), opts);
}
