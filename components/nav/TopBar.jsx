"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { site, languages } from "@/data";
import { useLang } from "../LangProvider";
import { Magnetic } from "../motion/Type";
import Menu from "./Menu";
import Logo from "../ui/Logo";

const MENU_ID = "site-menu";
const THEMES = ["navy", "cream", "glacier"];

// Fixed, transparent top bar: name, EN | ID, round magnetic menu button. Its colors follow the section
// under it (data-theme on each section), so the text always has full contrast.
export default function TopBar() {
  const { t, lang, setLang } = useLang();
  const [open, setOpen] = useState(false);
  const [theme, setTheme] = useState("navy");
  const [solid, setSolid] = useState(false); // past the hero: solid background + hair-line, so text never runs under the bar
  const triggerRef = useRef(null);
  const barRef = useRef(null);
  const close = useCallback(() => setOpen(false), []);

  useEffect(() => {
    let raf = 0;
    const probe = () => {
      raf = 0;
      const y = (barRef.current?.offsetHeight || 64) / 2;
      const hit = document.elementsFromPoint(innerWidth / 2, y).find((el) => !barRef.current?.contains(el) && el.closest("[data-theme]"));
      const next = hit?.closest("[data-theme]")?.dataset.theme;
      if (THEMES.includes(next)) setTheme(next);
      setSolid(window.scrollY > window.innerHeight * 0.6);
    };
    const onScroll = () => (raf ||= requestAnimationFrame(probe));
    probe();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <>
      <a href="#main" className="theme-cream sr-only z-[80] bg-bg px-4 py-2 font-semibold text-text underline focus:not-sr-only focus:fixed focus:top-3 focus:left-3">
        {t.meta.skip}
      </a>
      <header ref={barRef} data-topbar className={`theme-${theme} pointer-events-none fixed inset-x-0 top-0 z-40 text-text transition-colors duration-200 ${solid ? "border-b border-line bg-bg" : "border-b border-transparent"}`}>
        <div className="flex h-[var(--topbar-h)] items-center gap-4 px-safe">
          <a href="/#intro" className="vf pointer-events-auto mr-auto flex min-w-0 items-center gap-2.5 text-base leading-none no-underline [--wght:700] sm:text-lg">
            <Logo tone={theme === "navy" ? "cream" : "color"} className="size-9 shrink-0 sm:size-10" />
            <span className="truncate">{site.shortName}</span>
          </a>
          <div role="group" aria-label={t.nav.language} className="pointer-events-auto flex items-center font-mono text-xs">
            {languages.map((l, i) => (
              <span key={l.code} className="flex items-center">
                {i > 0 && (
                  <span aria-hidden="true" className="px-1.5 text-muted">
                    |
                  </span>
                )}
                <button
                  type="button"
                  lang={l.code}
                  title={l.label}
                  aria-pressed={lang === l.code}
                  onClick={() => setLang(l.code)}
                  className={`cursor-pointer px-1 py-2 underline-offset-4 transition-colors duration-150 ${lang === l.code ? "text-text underline" : "text-muted hover:text-text"}`}
                >
                  {t.nav.langCodes[l.code]}
                </button>
              </span>
            ))}
          </div>
          <Magnetic className="pointer-events-auto">
            <button
              ref={triggerRef}
              type="button"
              onClick={() => setOpen(true)}
              aria-expanded={open}
              aria-controls={MENU_ID}
              aria-label={t.menu.open}
              className="group/menu grid size-12 cursor-pointer place-items-center rounded-full bg-blaze text-navy transition-transform duration-200 hover:scale-110 sm:size-14"
            >
              <span aria-hidden="true" className="flex w-5 flex-col gap-[5px]">
                <span className="h-[2px] w-full bg-current transition-transform duration-200 group-hover/menu:translate-x-0.5" />
                <span className="h-[2px] w-3/4 self-end bg-current transition-[width] duration-200 group-hover/menu:w-full" />
              </span>
            </button>
          </Magnetic>
        </div>
      </header>
      <Menu id={MENU_ID} open={open} onClose={close} triggerRef={triggerRef} />
    </>
  );
}
