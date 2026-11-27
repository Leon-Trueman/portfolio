"use client";
import { languages } from "@/data";
import { useLang } from "./LangProvider";
import { TranslateIcon } from "./Icons";

export default function LangSelect({ className = "" }) {
  const { lang, setLang, t } = useLang();
  return (
    <label
      className={`relative inline-flex h-10 items-center gap-2 rounded-md border border-line-strong px-3 text-sm text-text focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-accent [&_svg]:size-4 ${className}`}
    >
      <TranslateIcon />
      <span className="sr-only">{t.nav.language}</span>
      <select
        value={lang}
        onChange={(e) => setLang(e.target.value)}
        className="cursor-pointer appearance-none bg-transparent pr-5 font-medium focus:outline-none [&_option]:bg-surface"
      >
        {languages.map((l) => (
          <option key={l.code} value={l.code}>{l.label}</option>
        ))}
      </select>
      <span aria-hidden="true" className="pointer-events-none absolute right-3 font-mono text-xs text-muted">▾</span>
    </label>
  );
}
