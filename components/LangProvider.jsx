"use client";
import { createContext, useContext, useEffect, useState } from "react";
import { content, defaultLang, languages } from "@/data/profile";

const LangContext = createContext({ lang: defaultLang, t: content[defaultLang], setLang: () => {} });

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

  return <LangContext.Provider value={{ lang, t: content[lang], setLang }}>{children}</LangContext.Provider>;
}

export const useLang = () => useContext(LangContext);
