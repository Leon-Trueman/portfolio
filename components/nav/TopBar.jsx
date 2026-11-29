"use client";
import { useCallback, useRef, useState } from "react";
import { site, languages } from "@/data";
import { tr } from "@/lib/i18n";
import { useLang } from "../LangProvider";
import Container from "../layout/Container";
import StatusDot from "../ui/StatusDot";
import Drawer from "./Drawer";
import { MenuIcon } from "../Icons";

const DRAWER_ID = "site-drawer";

export default function TopBar() {
  const { t, lang, setLang } = useLang();
  const [open, setOpen] = useState(false);
  const triggerRef = useRef(null);
  const close = useCallback(() => setOpen(false), []);

  return (
    <>
      <a
        href="#main"
        className="theme-cream sr-only z-50 border-2 border-line-strong bg-bg px-4 py-2 font-semibold text-text focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
      >
        {t.meta.skip}
      </a>
      <header data-topbar className="theme-navy sticky top-0 z-30 border-b border-line bg-bg text-text">
        <Container className="flex h-16 items-center gap-3 sm:gap-4">
          <a href="/#intro" className="mr-auto flex min-w-0 items-center gap-3 no-underline">
            <span className="font-poster truncate text-base leading-none sm:text-xl">{site.shortName}</span>
            <span className="flex items-center gap-2" title={tr(site.availability.label, lang)}>
              <StatusDot tone="graphic" />
              <span className="sr-only">{tr(site.availability.label, lang)}</span>
            </span>
          </a>
          <div role="group" aria-label={t.nav.language} className="inline-flex h-10 items-center border border-line-strong p-0.5">
            {languages.map((l) => (
              <button
                key={l.code}
                type="button"
                lang={l.code}
                title={l.label}
                aria-pressed={lang === l.code}
                onClick={() => setLang(l.code)}
                className={`h-full cursor-pointer px-2.5 font-mono text-xs transition-colors duration-150 ${
                  lang === l.code ? "bg-text text-bg" : "text-muted hover:text-text"
                }`}
              >
                {t.nav.langCodes[l.code]}
              </button>
            ))}
          </div>
          <button
            ref={triggerRef}
            type="button"
            onClick={() => setOpen(true)}
            aria-expanded={open}
            aria-controls={DRAWER_ID}
            aria-label={t.drawer.open}
            className="inline-flex h-10 cursor-pointer items-center gap-2 border-2 border-text px-3 font-mono text-sm uppercase tracking-wider text-text transition-colors duration-150 hover:bg-text hover:text-bg [&_svg]:size-[18px]"
          >
            <span aria-hidden="true" className="hidden sm:inline">{t.drawer.menu}</span>
            <MenuIcon />
          </button>
        </Container>
      </header>
      <Drawer id={DRAWER_ID} open={open} onClose={close} triggerRef={triggerRef} />
    </>
  );
}
