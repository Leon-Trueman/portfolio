"use client";
import { createContext, useContext, useEffect, useState } from "react";
import { copy, defaultLang, languages } from "@/data";

const LangContext = createContext({ lang: defaultLang, t: copy[defaultLang], setLang: () => {} });

export function LangProvider({ children }) {
  const [lang, setLangState] = useState(defaultLang);

  useEffect(() => {
    let saved = null;
    try { saved = localStorage.getItem("lang"); } catch {}
    if (!saved) saved = (navigator.language || "").toLowerCase().startsWith("id") ? "id" : defaultLang;
    if (languages.some((l) => l.code === saved)) setLangState(saved);
  }, []);

  useEffect(() => { document.documentElement.lang = lang; }, [lang]);

  function setLang(code) {
    setLangState(code);
    try { localStorage.setItem("lang", code); } catch {}
  }

  return <LangContext.Provider value={{ lang, t: copy[lang], setLang }}>{children}</LangContext.Provider>;
}

/** { lang, t, setLang }: `t` is the UI copy for the current language (data/copy/*.js). */
export const useLang = () => useContext(LangContext);
