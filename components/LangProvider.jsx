"use client";
import { createContext, useContext, useEffect, useLayoutEffect, useState } from "react";
import { copy, defaultLang } from "@/data";
import { LANG_KEY, detectLang } from "@/lib/lang-detect";

const LangContext = createContext({ lang: defaultLang, t: copy[defaultLang], setLang: () => {} });

// useLayoutEffect on the client (runs before paint), nothing on the server.
const useIsoLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

// The server renders English. On hydration the language from lib/lang-detect.js (saved choice → browser
// languages → English) is applied in a layout effect, i.e. before the first paint after hydration; the inline
// <head> script keeps the page hidden until then when that language is not English (no flash of English).
export function LangProvider({ children }) {
  const [lang, setLangState] = useState(defaultLang);

  useIsoLayoutEffect(() => {
    const initial = detectLang();
    if (initial !== defaultLang) setLangState(initial);
    document.documentElement.removeAttribute("data-lang-pending");
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  // A manual choice is remembered for the next visits.
  function setLang(code) {
    setLangState(code);
    try {
      localStorage.setItem(LANG_KEY, code);
    } catch {}
  }

  return <LangContext.Provider value={{ lang, t: copy[lang], setLang }}>{children}</LangContext.Provider>;
}

/** { lang, t, setLang }: `t` is the UI copy for the current language (data/copy/*.js). */
export const useLang = () => useContext(LangContext);
