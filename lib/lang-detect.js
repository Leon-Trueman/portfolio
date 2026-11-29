// Initial language: the visitor's saved choice (localStorage "lang", set by the EN | ID toggle), else English.
// The browser language is NOT used. Shared by the inline <head> script (before first paint) and LangProvider.
export const LANG_KEY = "lang";

/** Runs in the browser only. */
export function detectLang() {
  try {
    if (localStorage.getItem(LANG_KEY) === "id") return "id";
  } catch {}
  return "en";
}

/** Inline <head> script: only when the saved choice is Indonesian, it sets <html lang="id"> and marks
 *  html[data-lang-pending] so the server-rendered English stays hidden until React has switched the text
 *  (LangProvider removes the mark in a layout effect, before the browser paints). Everyone else sees the
 *  English page immediately, with nothing hidden. */
export const langScript = `try{if(localStorage.getItem("${LANG_KEY}")==="id"){document.documentElement.lang="id";document.documentElement.setAttribute("data-lang-pending","")}}catch(e){}`;
