"use client";
import { useEffect, useState } from "react";
import { SunIcon, MoonIcon } from "./Icons";
import { useLang } from "./LangProvider";

export default function ThemeToggle() {
  const { t } = useLang();
  const [theme, setTheme] = useState(null);
  useEffect(() => { setTheme(document.documentElement.dataset.theme || "light"); }, []);

  function toggle() {
    const next = theme === "dark" ? "light" : "dark";
    document.documentElement.dataset.theme = next;
    try { localStorage.setItem("theme", next); } catch {}
    setTheme(next);
  }
  const label = theme === "dark" ? t.nav.light : t.nav.dark;
  return (
    <button type="button" className="icon-btn" onClick={toggle} aria-label={label} title={label}>
      {theme === "dark" ? <SunIcon /> : <MoonIcon />}
    </button>
  );
}
