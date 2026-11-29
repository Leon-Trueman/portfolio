// Initial language: the visitor's saved choice (localStorage "lang"), else Indonesian when navigator.languages
// contains an "id" locale, else English. Shared by the inline <head> script (before first paint) and LangProvider.
export const LANG_KEY = "lang";

/** Runs in the browser only. */
export function detectLang() {
  try {
    const saved = localStorage.getItem(LANG_KEY);
    if (saved === "en" || saved === "id") return saved;
  } catch {}
  const list = navigator.languages?.length ? navigator.languages : [navigator.language || ""];
  return list.some((l) => /^(id|in)(-|$)/i.test(l)) ? "id" : "en";
}

/** Inline <head> script: sets <html lang> right away and, when the language differs from the server-rendered
 *  English, marks html[data-lang-pending] so the page stays hidden until React has switched the text
 *  (LangProvider removes the mark in a layout effect, before the browser paints). */
export const langScript = `try{var l;try{l=localStorage.getItem("${LANG_KEY}")}catch(e){}if(l!=="en"&&l!=="id"){var a=navigator.languages&&navigator.languages.length?navigator.languages:[navigator.language||""];l="en";for(var i=0;i<a.length;i++){if(/^(id|in)(-|$)/i.test(a[i])){l="id";break}}}document.documentElement.lang=l;if(l!=="en")document.documentElement.setAttribute("data-lang-pending","")}catch(e){}`;
