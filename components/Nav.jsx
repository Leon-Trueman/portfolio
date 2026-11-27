"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import LangSelect from "./LangSelect";
import Container from "./layout/Container";
import { useLang } from "./LangProvider";
import { MenuIcon, CloseIcon } from "./Icons";
import { profile } from "@/data/profile";

export default function Nav() {
  const { t } = useLang();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  useEffect(() => setOpen(false), [pathname]);

  const links = [
    { href: "/", label: t.nav.home },
    { href: "/projects", label: t.nav.projects },
    { href: "/about", label: t.nav.about },
    { href: "/contact", label: t.nav.contact },
  ];
  const isActive = (href) => (href === "/" ? pathname === "/" : pathname.startsWith(href));

  return (
    <header className="sticky top-0 z-20 border-b border-line bg-bg">
      <Container className="relative flex h-16 items-center gap-3 md:gap-6">
        <Link href="/" className="mr-auto whitespace-nowrap font-bold tracking-tight no-underline">
          {profile.shortName}
        </Link>
        <ul
          id="nav-links"
          className={`${open ? "flex" : "hidden"} absolute inset-x-0 top-16 m-0 list-none flex-col border-b border-line bg-bg px-safe pt-2 pb-4 md:static md:flex md:flex-row md:gap-1 md:border-0 md:bg-transparent md:p-0`}
        >
          {links.map((l) => {
            const active = isActive(l.href);
            return (
              <li key={l.href}>
                <Link
                  href={l.href}
                  aria-current={active ? "page" : undefined}
                  className={`block py-3 text-lg font-medium no-underline md:rounded-md md:px-3 md:py-1.5 md:text-sm ${
                    active ? "text-accent" : "text-muted hover:text-text"
                  }`}
                >
                  {l.label}
                </Link>
              </li>
            );
          })}
        </ul>
        <LangSelect />
        <button
          type="button"
          className="grid size-[38px] cursor-pointer place-items-center rounded-lg border border-line bg-surface text-text md:hidden [&_svg]:size-[18px]"
          aria-expanded={open}
          aria-controls="nav-links"
          aria-label={open ? t.nav.closeMenu : t.nav.openMenu}
          onClick={() => setOpen((v) => !v)}
        >
          {open ? <CloseIcon /> : <MenuIcon />}
        </button>
      </Container>
    </header>
  );
}
