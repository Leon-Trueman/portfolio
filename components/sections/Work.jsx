"use client";
import { createRef, useEffect, useMemo, useRef, useState } from "react";
import { projects } from "@/data";
import { tr, format, formatPeriod } from "@/lib/i18n";
import { useLang } from "../LangProvider";
import Shot, { PhoneShot } from "../ui/Shot";
import ProjectOverlay from "./ProjectOverlay";
import CaseStudyModal from "../home/CaseStudyModal";
import { Marquee, Scramble } from "../motion/Type";
import { gsap, ScrollTrigger, MOTION_OK, deferIn } from "../motion/gsap";
import { scrollToY, setSlotScroller } from "@/lib/scroll";
import { monoLabel } from "../ui/styles";

// Horizontal pinned scroll only on wide, tall-enough screens without reduced motion. Below 1024px the
// panels are a native swipe row with snap; with reduced motion they stack vertically.
const HORIZONTAL = `${MOTION_OK} and (min-width: 1024px) and (min-height: 600px)`;
const pad2 = (n) => String(n).padStart(2, "0");

// Live slots only (the thesis has its own section), published, in slot order.
const slots = projects.filter((p) => p.published && p.kind !== "doc").sort((a, b) => a.slot - b.slot);
const slugs = new Set(slots.map((p) => p.slug));
const TOTAL = pad2(slots.length);

function Panel({ p, index, horizontal, triggerRef, onOpen }) {
  const { t, lang } = useLang();
  const title = tr(p.title, lang);
  const words = title.split(" ");
  return (
    <article
      id={p.slug}
      data-slot={p.slug}
      tabIndex={-1}
      aria-labelledby={`${p.slug}-name`}
      className={`relative shrink-0 focus:outline-none ${
        horizontal
          ? "h-full w-[100cqw] overflow-clip"
          : "w-[86vw] snap-start overflow-clip py-10 sm:w-[70vw] motion-reduce:w-full motion-reduce:border-t motion-reduce:border-line motion-reduce:py-16 lg:w-full lg:border-t lg:border-line lg:py-20"
      }`}
    >
      {/* Giant outline number, cut off by the panel edge; fills in as the panel arrives. */}
      <span
        aria-hidden="true"
        data-num
        className={`fill-wipe font-display-xl pointer-events-none absolute z-0 leading-none [--fill-color:var(--color-blaze)] [--outline:var(--color-navy)] [--stroke:2px] ${
          horizontal ? "-bottom-[17svh] -left-[2.5vw] text-[40svh]" : "-right-4 -bottom-8 text-[46vw] sm:text-[30vw] lg:text-[18vw]"
        }`}
      >
        {pad2(index + 1)}
      </span>

      <div className={`relative z-10 ${horizontal ? "grid h-full grid-cols-12 items-center gap-x-6 px-safe pt-[calc(var(--topbar-h)+3.5rem)] pb-16" : "flex flex-col px-safe pt-6"}`}>
        {/* Screenshot on its orange panel: tilted, with parallax in the pinned track. Clicking it opens the summary
            (the title button is the keyboard / screen-reader way in). */}
        <div className={horizontal ? "relative col-span-6 col-start-7 row-start-1 h-[68svh]" : "relative order-2 mx-auto mt-12 mb-10 w-[68%] sm:mb-14 sm:w-full lg:max-w-[900px]"}>
          <div aria-hidden="true" data-orange className={`absolute bg-blaze ${horizontal ? "inset-y-[4%] -right-[3vw] left-[8%]" : "inset-x-[6%] -inset-y-5"}`} />
          <div
            data-shot
            role="presentation"
            onClick={onOpen}
            className={`relative cursor-pointer will-change-transform ${horizontal ? "top-1/2 -translate-y-1/2" : ""}`}
          >
            {/* Desktop capture (tablet and up) */}
            <div className={`origin-center -rotate-[4deg] ring-1 ring-navy/20 transition-transform duration-300 ease-out hover:-rotate-2 hover:scale-[1.02] ${horizontal ? "" : "hidden sm:block"}`}>
              <Shot slug={p.slug} variant="desktop" alt={format(t.work.shotAlt, { title })} sizes={horizontal ? "52vw" : "(min-width: 1024px) 900px, 90vw"} />
            </div>
            {/* Phone capture: overlaps the desktop capture from tablet up, alone on phones */}
            <div
              data-phone
              className={
                horizontal
                  ? "absolute right-[3%] -bottom-[17svh] rotate-[5deg]"
                  : "mx-auto w-fit rotate-[3deg] sm:absolute sm:-bottom-10 sm:left-[2%] sm:mx-0"
              }
            >
              <PhoneShot
                slug={p.slug}
                alt={format(t.work.shotAltMobile, { title })}
                width={horizontal ? "clamp(8.5rem, 11vw, 12.5rem)" : "min(62vw, 15rem)"}
              />
            </div>
          </div>
        </div>

        {/* Name, sentence, meta */}
        <div className={horizontal ? "relative z-20 col-span-7 col-start-1 row-start-1 -translate-y-[7svh] self-center" : "order-1"}>
          <p className="font-mono text-xs uppercase tracking-[0.12em] text-muted">
            {format(t.work.eyebrowPanel, { n: pad2(index + 1) })}
            <span aria-hidden="true" className="mx-2 text-accent">
              /
            </span>
            {t.work.status[p.status]}
            <span aria-hidden="true" className="mx-2 text-accent">
              /
            </span>
            {formatPeriod(p.period, lang, t.work.present)}
          </p>
          <h3 id={`${p.slug}-name`} className="mt-4">
            <button
              ref={triggerRef}
              type="button"
              onClick={onOpen}
              aria-haspopup="dialog"
              className={`group/name font-display-xl block cursor-pointer text-left break-words text-text transition-colors duration-200 hover:text-accent ${
                horizontal ? "text-[min(10.5vw,19svh)] leading-[0.84]" : "text-[12vw] leading-[0.86] sm:text-[10vw] lg:text-giant"
              }`}
            >
              {words.map((wd, i) => (
                <span key={i} data-name-word className="block transition-[--wght] duration-300 group-hover/name:[--wght:560]">
                  {wd}
                </span>
              ))}
            </button>
          </h3>
          <p className={`mt-6 max-w-[38ch] text-lg leading-snug text-text sm:text-xl ${horizontal ? "border-t border-line pt-5" : ""}`}>{tr(p.oneLiner, lang)}</p>
        </div>
      </div>
    </article>
  );
}

// 03 Work (cream): marquee, then the pinned horizontal track with one panel per live project.
export default function Work() {
  const { t } = useLang();
  const chapter = t.chapters.find((c) => c.id === "work");
  const spacerRef = useRef(null);
  const pinRef = useRef(null);
  const trackRef = useRef(null);
  const countRef = useRef(null);
  const barRef = useRef(null);
  const stRef = useRef(null);
  const [horizontal, setHorizontal] = useState(false);
  const triggers = useMemo(() => slots.map(() => createRef()), []);
  const openers = useMemo(() => slots.map(() => createRef()), []);

  useEffect(() => {
    const mq = window.matchMedia(HORIZONTAL);
    const update = () => setHorizontal(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    const pin = pinRef.current;
    const track = trackRef.current;
    const panelOf = (id) => track.querySelector(`[data-slot="${CSS.escape(id)}"]`);
    const panels = [...track.querySelectorAll("[data-slot]")];
    let ctx;

    if (horizontal) {
      ctx = gsap.context(() => {
        const distance = () => Math.max(0, track.scrollWidth - pin.clientWidth);
        const tween = gsap.to(track, {
          x: () => -distance(),
          ease: "none",
          scrollTrigger: {
            trigger: pin,
            start: "top top",
            end: () => `+=${distance()}`,
            pin: true,
            pinSpacer: spacerRef.current, // our own spacer: GSAP never moves the pin in the DOM
            scrub: true,
            anticipatePin: 1,
            invalidateOnRefresh: true,
            onUpdate: (self) => {
              const n = Math.min(slots.length, Math.round(self.progress * (slots.length - 1)) + 1);
              if (countRef.current) countRef.current.textContent = format(t.work.progress, { n: pad2(n), total: TOTAL });
              if (barRef.current) barRef.current.style.transform = `scaleX(${self.progress})`;
            },
          },
        });
        stRef.current = tween.scrollTrigger;

        // Per panel, inside the track: parallax screenshot + orange panel, the name widens (wdth axis),
        // the outline number fills in.
        panels.forEach((panel) => {
          const st = (extra) => ({ trigger: panel, containerAnimation: tween, scrub: true, start: "left right", end: "right left", ...extra });
          gsap.fromTo(panel.querySelector("[data-shot]"), { xPercent: 16 }, { xPercent: -16, ease: "none", scrollTrigger: st() });
          gsap.fromTo(panel.querySelector("[data-orange]"), { xPercent: -6 }, { xPercent: 6, ease: "none", scrollTrigger: st() });
          // The phone moves faster than the desktop capture (depth).
          gsap.fromTo(panel.querySelector("[data-phone]"), { xPercent: 60, yPercent: 6 }, { xPercent: -60, yPercent: -6, ease: "none", scrollTrigger: st() });
          gsap.fromTo(panel.querySelectorAll("[data-name-word]"), { "--wdth": 72 }, { "--wdth": 112, ease: "none", stagger: 0.1, scrollTrigger: st({ end: "left 25%" }) });
          gsap.fromTo(panel.querySelector("[data-num]"), { "--fill": 0 }, { "--fill": 1, ease: "none", scrollTrigger: st({ start: "left 80%", end: "left 10%" }) });
        });
      }, pin);
      ScrollTrigger.sort();
      // ScrollTrigger refreshes on window load by itself; only refresh here when the page already loaded
      // (mode switch on resize), so hydration does not pay for a second full-page layout.
      if (document.readyState === "complete") ScrollTrigger.refresh();
    } else {
      // Swipe row / stacked: the number fills and the name widens as the panel enters the view.
      ctx = gsap.context(() => {
        const mm = gsap.matchMedia();
        mm.add(MOTION_OK, (c) => deferIn(c, () => {
          panels.forEach((panel) => {
            gsap.fromTo(panel.querySelector("[data-num]"), { "--fill": 0 }, { "--fill": 1, ease: "none", scrollTrigger: { trigger: panel, start: "top 85%", end: "top 25%", scrub: true } });
            gsap.fromTo(panel.querySelectorAll("[data-name-word]"), { "--wdth": 76 }, { "--wdth": 112, duration: 1.1, ease: "expo.out", stagger: 0.08, scrollTrigger: { trigger: panel, start: "top 75%", once: true } });
          });
        }));
      }, pin);
    }

    // In the pinned track a slot sits at start + its offset in the track (1:1 scrub).
    setSlotScroller((id, opts) => {
      const st = stRef.current;
      const panel = slugs.has(id) && panelOf(id);
      if (!horizontal || !st || !panel) return false;
      scrollToY(st.start + panel.offsetLeft, opts);
      return true;
    });

    // Keyboard: focus inside an off-screen panel scrolls that panel into place (pinned) or into view (swipe row).
    function onFocusIn(e) {
      const panel = e.target.closest?.("[data-slot]");
      if (!panel) return;
      const st = stRef.current;
      if (horizontal && st) {
        const y = st.start + panel.offsetLeft;
        if (Math.abs(window.scrollY - y) > 2) scrollToY(y, { smooth: false });
      } else {
        panel.scrollIntoView({ block: "nearest", inline: "start" });
      }
    }
    track.addEventListener("focusin", onFocusIn);

    function goToSlot(id, smooth = true) {
      const st = stRef.current;
      const panel = panelOf(id);
      if (!st || !panel) return;
      scrollToY(st.start + panel.offsetLeft, { smooth });
      panel.focus({ preventScroll: true });
    }
    function onClick(e) {
      const a = e.target.closest?.('a[href^="#"], a[href^="/#"]');
      if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const id = decodeURIComponent(a.getAttribute("href").split("#")[1] || "");
      if (!slugs.has(id) || !horizontal) return;
      e.preventDefault();
      history.pushState(null, "", `#${id}`);
      goToSlot(id);
    }
    function onHash() {
      const id = decodeURIComponent(location.hash.slice(1));
      if (horizontal && slugs.has(id)) goToSlot(id, false);
    }
    document.addEventListener("click", onClick);
    window.addEventListener("hashchange", onHash);
    // Deep link on load: #neverbux, #project-neverbux, #case-neverbux → place that panel.
    const hashSlug = decodeURIComponent(location.hash.slice(1)).replace(/^(case|project)-/, "");
    if (slugs.has(hashSlug)) {
      if (horizontal && stRef.current) scrollToY(stRef.current.start + panelOf(hashSlug).offsetLeft, { smooth: false });
      else panelOf(hashSlug)?.scrollIntoView({ block: "start", inline: "start" });
    }

    return () => {
      track.removeEventListener("focusin", onFocusIn);
      document.removeEventListener("click", onClick);
      window.removeEventListener("hashchange", onHash);
      setSlotScroller(null);
      stRef.current = null;
      ctx?.revert();
    };
    // t.work.progress only changes the counter text; the pin is rebuilt on mode changes only.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [horizontal]);

  return (
    <section id="work" tabIndex={-1} data-theme="cream" aria-labelledby="work-title" className="theme-cream relative scroll-mt-0 bg-bg text-text focus:outline-none">
      {/* Giant marquee: follows the scroll direction and speed (static, clipped, with reduced motion). */}
      <div className="border-t border-line pt-10 sm:pt-16">
        <h2 id="work-title" className={`${monoLabel} px-safe`}>
          <Scramble text={`${chapter.number} — ${t.work.eyebrow}`} />
        </h2>
        <Marquee
          text={`${t.work.eyebrow} — `}
          repeat={4}
          speed={80}
          className="mt-4 select-none"
          itemClassName="font-display-xl text-giant leading-[0.9] pr-[0.2em] text-outline [--stroke:1.5px]"
        />
      </div>

      <div ref={spacerRef}>
        <div ref={pinRef} className={horizontal ? "@container relative h-svh w-full overflow-clip" : "relative"}>
          {horizontal && (
            <div aria-hidden="true" className="absolute inset-x-0 top-[calc(var(--topbar-h)+0.5rem)] z-30 flex items-center justify-between px-safe font-mono text-xs uppercase tracking-[0.12em] text-muted">
              <span>{t.work.hint} →</span>
              <span className="flex items-center gap-3 text-text">
                <span ref={countRef} className="tabular-nums">
                  {format(t.work.progress, { n: "01", total: TOTAL })}
                </span>
                <span className="relative block h-px w-24 bg-line">
                  <span ref={barRef} className="absolute inset-0 origin-left bg-text" style={{ transform: "scaleX(0)" }} />
                </span>
              </span>
            </div>
          )}

          <div
            ref={trackRef}
            className={
              horizontal
                ? "flex h-full w-max will-change-transform"
                : "flex snap-x snap-mandatory overflow-x-auto overscroll-x-contain [scrollbar-width:none] motion-reduce:flex-col motion-reduce:overflow-visible lg:flex-col lg:overflow-visible"
            }
            data-lenis-prevent-horizontal=""
          >
            {slots.map((p, i) => (
              <Panel key={p.slug} p={p} index={i} horizontal={horizontal} triggerRef={triggers[i]} onOpen={() => openers[i].current?.()} />
            ))}
          </div>
          {!horizontal && (
            <p aria-hidden="true" className="px-safe pb-10 font-mono text-xs uppercase tracking-[0.12em] text-muted motion-reduce:hidden lg:hidden">
              {t.work.swipe} →
            </p>
          )}
        </div>
      </div>

      {/* Dialogs live outside the pin, so pinning never touches them. */}
      {slots.map((p, i) => (
        <ProjectOverlay key={p.slug} project={p} index={i} triggerRef={triggers[i]} openRef={openers[i]} />
      ))}
      {slots
        .filter((p) => p.caseStudy)
        .map((p) => (
          <CaseStudyModal key={p.slug} project={p} hideTrigger />
        ))}
    </section>
  );
}
