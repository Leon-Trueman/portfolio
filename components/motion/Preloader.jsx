"use client";
import { useEffect, useRef } from "react";
import { useLang } from "../LangProvider";
import { gsap } from "./gsap";
import { lockScroll, unlockScroll } from "@/lib/scroll";

// Session key; also read by the inline boot script in app/layout.jsx.
export const BOOT_KEY = "leon-boot";
/** Inline <head> script: marks html[data-boot] on the first visit of the session (motion allowed only),
 *  before the first paint, so the overlay shows from the start without a flash of the page. */
export const bootScript = `try{if(!sessionStorage.getItem("${BOOT_KEY}")&&matchMedia("(prefers-reduced-motion: no-preference)").matches)document.documentElement.dataset.boot="1"}catch(e){}`;

// Font per script: Archivo display for Latin, the self-hosted Noto greeting subsets (app/layout.jsx) for
// Japanese / Korean / Chinese, with system CJK fonts as the fallback.
const SCRIPT_FONT = {
  ja: "font-[family-name:var(--font-greet-ja),'Hiragino_Sans','Yu_Gothic',system-ui] font-extrabold",
  ko: "font-[family-name:var(--font-greet-ko),'Apple_SD_Gothic_Neo','Malgun_Gothic',system-ui] font-extrabold",
  zh: "font-[family-name:var(--font-greet-zh),'PingFang_SC','Microsoft_YaHei',system-ui] font-extrabold",
};

const FIRST_S = 0.5; // the first greeting stays a little longer
const NEXT_S = 0.25; // then one every quarter second: ≈ 2 s for the seven greetings
const CURTAIN_S = 0.45; // then the curtain rises

// Preloader: greetings in seven languages (Halo → Hello → Hola → Hallo → こんにちは → 안녕하세요 → 你好), then the
// curtain rises. Once per session, skippable by click or any key, never shown with reduced motion. The page is
// always rendered behind it (it is only an overlay), so it does not block LCP or SEO. Decorative: aria-hidden.
export default function Preloader() {
  const { t } = useLang();
  const ref = useRef(null);
  const words = t.preloader.words;

  useEffect(() => {
    const root = document.documentElement;
    if (!root.dataset.boot) return;
    try {
      sessionStorage.setItem(BOOT_KEY, "1");
    } catch {}
    lockScroll();
    const el = ref.current;
    const items = [...el.querySelectorAll("[data-greet]")];
    const tl = gsap.timeline({
      onComplete: () => {
        delete root.dataset.boot;
        unlockScroll();
        el.style.display = "none";
        window.dispatchEvent(new Event("boot:done"));
      },
    });
    items.forEach((item, i) => {
      const hold = i === 0 ? FIRST_S : NEXT_S;
      const fade = Math.min(0.16, hold * 0.6);
      tl.set(items, { autoAlpha: 0 });
      tl.fromTo(item, { autoAlpha: 0, yPercent: i === 0 ? 30 : 12 }, { autoAlpha: 1, yPercent: 0, duration: fade, ease: "power2.out" });
      tl.to({}, { duration: hold - fade });
    });
    tl.to(el, { yPercent: -100, borderBottomLeftRadius: "50% 14vh", borderBottomRightRadius: "50% 14vh", duration: CURTAIN_S, ease: "power3.inOut" });

    const skip = () => tl.progress(1);
    el.addEventListener("click", skip);
    window.addEventListener("keydown", skip, { once: true });
    return () => {
      el.removeEventListener("click", skip);
      window.removeEventListener("keydown", skip);
      if (tl.progress() < 1) tl.progress(1);
    };
    // Runs once on load; the greetings are the same in both languages.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div ref={ref} aria-hidden="true" className="boot-overlay theme-navy fixed inset-0 z-[90] grid cursor-pointer place-items-center bg-bg text-text">
      <p className="flex items-center gap-[0.35em] text-[clamp(3rem,11vw,9rem)] leading-none">
        <span className="inline-block size-[0.22em] shrink-0 rounded-full bg-graphic" />
        <span className="grid">
          {words.map((w, i) => (
            <span
              key={w.lang}
              lang={w.lang}
              data-greet
              className={`col-start-1 row-start-1 whitespace-nowrap ${i === 0 ? "" : "invisible"} ${SCRIPT_FONT[w.lang] || "font-display-xl"}`}
            >
              {w.text}
            </span>
          ))}
        </span>
      </p>
      <p data-i18n className="absolute bottom-8 font-mono text-xs uppercase tracking-[0.12em] text-muted">{t.preloader.skip}</p>
    </div>
  );
}
