"use client";
import { useEffect, useRef, useState } from "react";
import { projects, modules, thesis } from "@/data";
import { tr, format, formatPeriod } from "@/lib/i18n";
import { useLang } from "../LangProvider";
import Poster from "../layout/Poster";
import Container from "../layout/Container";
import SpecLabels, { boxTheme } from "../ui/SpecLabels";
import LivePreview from "./LivePreview";
import CaseStudyModal from "./CaseStudyModal";
import ThesisDocModal from "./ThesisDocModal";
import { ExternalIcon } from "../Icons";
import { gsap, ScrollTrigger, MOTION_OK } from "../motion/gsap";
import { scrollToY, setSlotScroller } from "@/lib/scroll";
import { btn, chip, monoLabel } from "../ui/styles";

// Horizontal pinned scroll only on wide, tall-enough screens without reduced motion; otherwise the
// panels stack vertically (phones, tablets, short windows, reduced motion, before JS).
const HORIZONTAL = `${MOTION_OK} and (min-width: 1024px) and (min-height: 680px)`;
const pad2 = (n) => String(n).padStart(2, "0");

// Published slots only, in slot order. Unpublished slots appear here once `published: true`.
const slots = projects.filter((p) => p.published).sort((a, b) => a.slot - b.slot);
const slugs = new Set(slots.map((p) => p.slug));

function Chips({ ids, label }) {
  const items = ids.map((id) => modules.find((m) => m.id === id).label);
  if (!items.length) return null;
  return (
    <ul aria-label={label} className="flex flex-wrap gap-1.5">
      {items.map((x) => (
        <li key={x} className={chip}>
          {x}
        </li>
      ))}
    </ul>
  );
}

function ProjectPanel({ p, index, horizontal }) {
  const { t, lang } = useLang();
  const isThesis = p.kind === "doc";
  const title = isThesis ? t.work.thesisPoster : tr(p.title, lang);
  const titleId = `${p.slug}-title`;
  const specs = [
    { label: t.spec.role, value: tr(p.role, lang) },
    { label: t.spec.status, value: t.work.status[p.status] },
    {
      label: t.spec.year,
      value: isThesis ? String(thesis.year) : formatPeriod(p.period, lang, t.work.present),
    },
    {
      label: t.spec.stack,
      value: format(t.work.modulesCount, { n: p.modules.length }),
    },
  ].filter((s) => s.value);

  return (
    <article
      id={p.slug}
      data-slot={p.slug}
      tabIndex={-1}
      aria-labelledby={titleId}
      className={`relative scroll-mt-16 focus:outline-none ${horizontal ? "flex h-full w-[100cqw] shrink-0 items-center" : "border-t-2 border-line-strong py-12 md:py-16"}`}
    >
      <Container>
        <h3 id={titleId} className="font-poster flex flex-wrap items-baseline gap-x-[0.25em] text-poster-md break-words">
          <span aria-hidden="true" className="text-transparent [-webkit-text-stroke:2px_var(--color-text)]">
            {pad2(index + 1)}
          </span>
          <span className="min-w-0">{title}</span>
        </h3>

        <div className="mt-6 grid grid-cols-4 gap-x-6 gap-y-6 md:grid-cols-6 lg:mt-8 lg:grid-cols-12 lg:gap-x-8">
          <div className="col-span-4 flex flex-col gap-4 md:col-span-6 lg:col-span-5">
            <SpecLabels specs={specs} theme="orange" />
            <div className="theme-cream border-2 border-line-strong bg-bg p-5 text-text">
              {isThesis && (
                <>
                  <p className={monoLabel}>
                    {format(t.work.thesisMeta, {
                      grade: thesis.grade,
                      year: thesis.year,
                    })}
                  </p>
                  <p lang="id" className="mt-2 font-bold text-balance">
                    {thesis.officialTitle}
                  </p>
                </>
              )}
              <p className={`text-sm ${isThesis ? "mt-2 text-muted" : ""}`}>{tr(p.summary, lang)}</p>
              <div className="mt-4">
                <Chips ids={p.modules} label={t.work.modulesLabel} />
              </div>
              <div className="mt-5 flex flex-wrap gap-2.5">
                {p.liveUrl && (
                  <a
                    className={btn.primary}
                    href={p.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={format(t.work.liveLabel, { title })}
                  >
                    <ExternalIcon />
                    {t.work.live}
                  </a>
                )}
                {p.caseStudy && <CaseStudyModal project={p} />}
                {isThesis && <ThesisDocModal project={p} />}
                {p.repoUrl && (
                  <a
                    className={btn.secondary}
                    href={p.repoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={format(t.work.sourceCodeLabel, { title })}
                  >
                    <ExternalIcon />
                    {t.work.sourceCode}
                  </a>
                )}
              </div>
            </div>
          </div>

          <div className="col-span-4 min-w-0 md:col-span-6 lg:col-span-7">
            {isThesis ? <RuleOrder /> : <LivePreview project={p} fit={horizontal} />}
          </div>
        </div>
      </Container>
    </article>
  );
}

// Slot #05 visual: the 7 rules of StockAnalysisService in evaluation order (first match wins).
function RuleOrder() {
  const { t } = useLang();
  return (
    <figure className="theme-navy border-2 border-line-strong bg-bg p-5 text-text">
      <figcaption className={monoLabel}>{t.work.rulesTitle}</figcaption>
      <ol className="mt-3 divide-y divide-line border-y border-line">
        {thesis.rules.map((r) => (
          <li key={r.code} className="grid grid-cols-[2.5rem_minmax(0,1fr)_auto] items-baseline gap-3 py-2.5">
            <span className="font-mono text-sm text-muted">{pad2(r.priority)}</span>
            <span className="truncate font-mono text-sm font-medium">{r.code}</span>
            <span className="hidden text-xs text-muted sm:inline">{r.label}</span>
          </li>
        ))}
      </ol>
    </figure>
  );
}

// Poster 02 (orange): cover + one panel per published project, sliding right-to-left while pinned.
export default function WorkPoster() {
  const { t } = useLang();
  const chapter = t.chapters.find((c) => c.id === "work");
  const spacerRef = useRef(null);
  const pinRef = useRef(null);
  const trackRef = useRef(null);
  const barRef = useRef(null);
  const countRef = useRef(null);
  const stRef = useRef(null);
  const [horizontal, setHorizontal] = useState(false);

  const total = slots.length;
  const liveCount = slots.filter((p) => p.status === "live").length;
  const specs = [
    { label: t.spec.projects, value: format(t.work.count, { n: total }) },
    { label: t.spec.status, value: format(t.work.liveCount, { n: liveCount }) },
  ];

  // Mode switch.
  useEffect(() => {
    const mq = window.matchMedia(HORIZONTAL);
    const update = () => setHorizontal(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  // Pin + horizontal track, slot scrolling, keyboard focus following.
  useEffect(() => {
    const pin = pinRef.current;
    const track = trackRef.current;
    const panelOf = (id) => track.querySelector(`[data-slot="${CSS.escape(id)}"]`);
    let ctx;

    if (horizontal) {
      ctx = gsap.context(() => {
        const distance = () => Math.max(0, track.scrollWidth - pin.clientWidth);
        gsap.to(track, {
          x: () => -distance(),
          ease: "none",
          scrollTrigger: {
            trigger: pin,
            start: "top top",
            end: () => `+=${distance()}`,
            pin: true,
            // Our own spacer (already the pin's parent): GSAP must not move the pin in the DOM, or an open
            // <dialog> inside it (deep link #case-…) would drop out of the top layer.
            pinSpacer: spacerRef.current,
            scrub: true,
            anticipatePin: 1,
            invalidateOnRefresh: true,
            onUpdate: (self) => {
              if (barRef.current) barRef.current.style.transform = `scaleX(${self.progress})`;
              if (countRef.current) {
                const n = Math.min(total, Math.max(1, Math.round((self.progress * distance()) / pin.clientWidth)));
                countRef.current.textContent = format(t.work.progress, {
                  n: pad2(n),
                  total: pad2(total),
                });
              }
            },
          },
        });
        stRef.current = ScrollTrigger.getAll().find((st) => st.pin === pin) || null;
      });
      ScrollTrigger.sort();
      ScrollTrigger.refresh();
    }

    // In the pinned track a slot's scroll position is start + its offset in the track (1:1 scrub).
    setSlotScroller((id, opts) => {
      const st = stRef.current;
      const panel = slugs.has(id) && panelOf(id);
      if (!horizontal || !st || !panel) return false;
      scrollToY(st.start + panel.offsetLeft, opts);
      return true;
    });

    // Keyboard: focusing something in an off-screen panel scrolls that panel into place.
    function onFocusIn(e) {
      const st = stRef.current;
      const panel = e.target.closest?.("[data-slot]");
      if (!horizontal || !st || !panel) return;
      const y = st.start + panel.offsetLeft;
      if (Math.abs(window.scrollY - y) > 2) scrollToY(y, { smooth: false });
    }
    track.addEventListener("focusin", onFocusIn);

    // In-page links and hashes that point at a slot (#neverbux, #planet-cellular, ...).
    function onClick(e) {
      const a = e.target.closest?.('a[href^="#"], a[href^="/#"]');
      if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const id = decodeURIComponent(a.getAttribute("href").split("#")[1] || "");
      if (!slugs.has(id) || !horizontal) return;
      e.preventDefault();
      history.pushState(null, "", `#${id}`);
      goToSlot(id);
    }
    function goToSlot(id, smooth = true) {
      const st = stRef.current;
      const panel = panelOf(id);
      if (!st || !panel) return;
      scrollToY(st.start + panel.offsetLeft, { smooth });
      panel.focus({ preventScroll: true });
    }
    function onHash() {
      const id = decodeURIComponent(location.hash.slice(1));
      if (horizontal && slugs.has(id)) goToSlot(id, false);
    }
    document.addEventListener("click", onClick);
    window.addEventListener("hashchange", onHash);
    // Deep link on load (#planet-cellular) or a case-study hash: place the right panel.
    // Stacked mode: jump again after hydration, in case anything above changed height.
    if (!horizontal && slugs.has(decodeURIComponent(location.hash.slice(1)))) {
      document.getElementById(decodeURIComponent(location.hash.slice(1)))?.scrollIntoView({ block: "start" });
    }
    if (horizontal) {
      const id = decodeURIComponent(location.hash.slice(1)).replace(/^case-/, "");
      const slug = id === "thesis" ? "planet-cellular" : id;
      if (slugs.has(slug))
        scrollToY(stRef.current.start + panelOf(slug).offsetLeft, {
          smooth: false,
        });
    }

    return () => {
      track.removeEventListener("focusin", onFocusIn);
      document.removeEventListener("click", onClick);
      window.removeEventListener("hashchange", onHash);
      setSlotScroller(null);
      stRef.current = null;
      ctx?.revert();
    };
    // t.work.progress only changes the live counter text; the pin is rebuilt on mode changes only.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [horizontal]);

  return (
    <Poster id={chapter.id} theme="orange" bare>
      <div ref={spacerRef}>
        <div
          ref={pinRef}
          className={horizontal ? "@container relative flex h-svh w-full flex-col overflow-clip pt-[var(--topbar-h)]" : "relative"}
        >
          <Container className="pt-6 lg:pt-5">
            <header className="flex flex-wrap items-start justify-between gap-x-6 gap-y-3 border-t-2 border-line-strong pt-3">
              <p className={`${boxTheme.orange} bg-bg px-2 py-1 font-mono text-[0.6875rem] leading-tight tracking-wider text-text`}>
                {chapter.number}
                <span aria-hidden="true" className="text-muted">
                  {" "}
                  / 06
                </span>
              </p>
              <div className="flex flex-wrap items-start gap-1.5">
                <SpecLabels specs={specs} theme="orange" />
                {horizontal && (
                  <p
                    aria-hidden="true"
                    className={`${boxTheme.orange} flex items-center gap-2 bg-bg px-2 py-1 font-mono text-[0.6875rem] leading-tight tracking-wider text-text`}
                  >
                    <span ref={countRef}>{format(t.work.progress, { n: "01", total: pad2(total) })}</span>
                    <span className="relative block h-1 w-16 bg-line">
                      <span ref={barRef} className="absolute inset-0 origin-left bg-graphic" style={{ transform: "scaleX(0)" }} />
                    </span>
                  </p>
                )}
              </div>
            </header>
          </Container>

          <div ref={trackRef} className={horizontal ? "relative flex min-h-0 flex-1 will-change-transform" : "relative"}>
            {/* Cover */}
            <div className={horizontal ? "flex h-full w-[100cqw] shrink-0 items-center" : "pt-8 pb-12 md:pb-16"}>
              <Container>
                <h2 id={`${chapter.id}-title`} className="font-poster text-poster-lg break-words">
                  {chapter.title}
                  <span aria-hidden="true" className="ml-[0.15em] inline-block text-cream">
                    →
                  </span>
                </h2>
                {horizontal && (
                  <p
                    className={`${boxTheme.orange} mt-8 inline-block bg-bg px-3 py-2 font-mono text-xs uppercase tracking-wider text-text`}
                  >
                    {t.work.hint}
                  </p>
                )}
              </Container>
            </div>

            {slots.map((p, i) => (
              <ProjectPanel key={p.slug} p={p} index={i} horizontal={horizontal} />
            ))}
          </div>
        </div>
      </div>
    </Poster>
  );
}
