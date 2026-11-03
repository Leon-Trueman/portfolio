"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import ThemeToggle from "./ThemeToggle";
import LangSelect from "./LangSelect";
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
    <header className="nav">
      <div className="wrap">
        <Link href="/" className="brand">{profile.shortName}</Link>
        <ul className={`nav-links${open ? " open" : ""}`} id="nav-links">
          {links.map((l) => (
            <li key={l.href}>
              <Link href={l.href} aria-current={isActive(l.href) ? "page" : undefined}>{l.label}</Link>
            </li>
          ))}
        </ul>
        <LangSelect />
        <ThemeToggle />
        <button type="button" className="icon-btn menu-btn" aria-expanded={open} aria-controls="nav-links"
          aria-label={open ? t.nav.closeMenu : t.nav.openMenu} onClick={() => setOpen((v) => !v)}>
          {open ? <CloseIcon /> : <MenuIcon />}
        </button>
      </div>
    </header>
  );
}
