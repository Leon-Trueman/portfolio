"use client";
import { languages } from "@/data/profile";
import { useLang } from "./LangProvider";
import { TranslateIcon } from "./Icons";

export default function LangSelect() {
  const { lang, setLang, t } = useLang();
  return (
    <label className="lang-select">
      <TranslateIcon />
      <span className="sr-only">{t.nav.language}</span>
      <select value={lang} onChange={(e) => setLang(e.target.value)} aria-label={t.nav.language}>
        {languages.map((l) => <option key={l.code} value={l.code}>{l.label}</option>)}
      </select>
    </label>
  );
}
