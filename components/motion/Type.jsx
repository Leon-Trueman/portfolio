"use client";
// Typographic motion primitives. Every effect is created inside gsap.matchMedia(MOTION_OK), so with
// prefers-reduced-motion: reduce nothing moves and the text is simply there (also before JS runs).
// Components that let GSAP rewrite their text (split, scramble, count-up) are re-mounted with a `key`
// when the text changes (language switch), so React never updates a text node GSAP has replaced.
import { createElement, useEffect, useRef } from "react";
import { gsap, ScrollTrigger, SplitText, MOTION_OK, FINE_POINTER, deferIn } from "./gsap";

/* ------------------------------------------------------------------ SplitReveal
   Chars (or words) rise out of their own mask once the element scrolls into view.
   `weight`: each char also grows from a thin weight to the element's own weight. */
function SplitRevealInner({ as = "h2", type = "chars", weight = false, delay = 0, stagger, start = "top 85%", className = "", children, ...rest }) {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    const mm = gsap.matchMedia();
    mm.add(MOTION_OK, (ctx) => deferIn(ctx, () => {
      let played = false;
      const split = SplitText.create(el, {
        type: type === "chars" ? "words,chars" : "words",
        mask: type,
        aria: "none", // the real text is in the sr-only copy next to it
        autoSplit: true,
        onSplit(self) {
          if (played) return;
          const targets = type === "chars" ? self.chars : self.words;
          const vars = {
            yPercent: 118,
            duration: 0.95,
            ease: "expo.out",
            stagger: stagger ?? (type === "chars" ? 0.022 : 0.06),
            delay,
            scrollTrigger: { trigger: el, start, once: true },
            onComplete: () => (played = true),
          };
          if (weight) vars["--wght"] = 180;
          return gsap.from(targets, vars);
        },
      });
      return () => split.revert();
    }));
    return () => mm.revert();
  }, [type, weight, delay, stagger, start]);
  return createElement(
    as,
    { className, ...rest },
    <span className="sr-only">{children}</span>,
    <span ref={ref} aria-hidden="true" className="block">
      {children}
    </span>,
  );
}
export function SplitReveal(props) {
  return <SplitRevealInner key={String(props.children)} {...props} />;
}

/* ------------------------------------------------------------------ FillWipe
   Outline → solid: the fill wipes in from the left while the element crosses the viewport.
   Without motion the text is solid (--fill defaults to 1). */
export function FillWipe({ as = "span", start = "top 92%", end = "top 45%", className = "", children, ...rest }) {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    const mm = gsap.matchMedia();
    mm.add(MOTION_OK, (ctx) => deferIn(ctx, () => {
      gsap.fromTo(el, { "--fill": 0 }, { "--fill": 1, ease: "none", scrollTrigger: { trigger: el, start, end, scrub: true } });
    }));
    return () => mm.revert();
  }, [start, end]);
  return createElement(as, { ref, className: `fill-wipe ${className}`, ...rest }, children);
}

/* ------------------------------------------------------------------ Scramble
   Mono labels decode from random glyphs when they enter the view and again on hover.
   Screen readers get the real text; the animated copy is aria-hidden. */
const GLYPHS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/#+-";
function ScrambleInner({ text, as = "span", className = "", hover = true }) {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    const host = el.parentElement;
    const mm = gsap.matchMedia();
    mm.add(MOTION_OK, (ctx) => deferIn(ctx, () => {
      const run = () => gsap.to(el, { duration: 0.7, ease: "none", scrambleText: { text, chars: GLYPHS, speed: 0.8, revealDelay: 0.15 }, overwrite: true });
      const st = ScrollTrigger.create({ trigger: el, start: "top 95%", once: true, onEnter: run });
      if (hover) host.addEventListener("pointerenter", run);
      return () => {
        st.kill();
        host.removeEventListener("pointerenter", run);
        el.textContent = text;
      };
    }));
    return () => mm.revert();
  }, [text, hover]);
  return createElement(
    as,
    { className },
    <span className="sr-only">{text}</span>,
    <span ref={ref} aria-hidden="true">
      {text}
    </span>,
  );
}
export function Scramble(props) {
  return <ScrambleInner key={props.text} {...props} />;
}

/* ------------------------------------------------------------------ useMarquee
   Moves one or more identical tracks (e.g. the hero layers behind and in front of the photo) in sync.
   Direction follows the scroll direction; speed grows with scroll velocity, then eases back.
   Each track's first child is one repeat; the track must hold enough repeats to cover the viewport. */
export function useMarquee(trackRefs, { speed = 70 } = {}) {
  useEffect(() => {
    const tracks = trackRefs.map((r) => r.current).filter(Boolean);
    if (!tracks.length) return;
    const mm = gsap.matchMedia();
    mm.add(MOTION_OK, () => {
      let x = 0;
      let dir = -1;
      let boost = 0;
      let lastY = window.scrollY;
      let visible = true;
      const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
      io.observe(tracks[0]);
      // Segment width is measured on resize only (reading it every frame forced a layout).
      let seg = 1;
      const measure = () => (seg = tracks[0].firstElementChild?.offsetWidth || 1);
      measure();
      const ro = new ResizeObserver(measure);
      ro.observe(tracks[0].firstElementChild);
      const tick = (_time, dt) => {
        const dy = window.scrollY - lastY;
        lastY = window.scrollY;
        if (!visible || document.documentElement.dataset.boot) return; // still while offscreen or under the preloader
        if (Math.abs(dy) > 0.5) dir = dy > 0 ? -1 : 1;
        boost += (Math.min(Math.abs(dy), 140) * 0.6 - boost) * 0.1;
        x += dir * ((speed * dt) / 1000 + boost);
        if (x <= -seg) x += seg;
        if (x > 0) x -= seg;
        for (const t of tracks) t.style.transform = `translate3d(${x.toFixed(2)}px,0,0)`;
      };
      gsap.ticker.add(tick);
      return () => {
        gsap.ticker.remove(tick);
        io.disconnect();
        ro.disconnect();
        for (const t of tracks) t.style.transform = "";
      };
    });
    return () => mm.revert();
    // Refs are stable; speed is a constant per call site.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
}

/* ------------------------------------------------------------------ Marquee
   Giant one-line marquee (decorative: aria-hidden; the section provides the real heading). */
export function Marquee({ text, repeat = 4, speed, className = "", itemClassName = "" }) {
  const track = useRef(null);
  useMarquee([track], { speed });
  return (
    <div aria-hidden="true" className={`overflow-clip ${className}`}>
      <div ref={track} className="flex w-max will-change-transform">
        {Array.from({ length: repeat }, (_, i) => (
          <span key={i} className={`shrink-0 whitespace-nowrap ${itemClassName}`}>
            {text}
          </span>
        ))}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ Magnetic
   The child follows the cursor a little while it is over it (mouse only, motion OK). */
export function Magnetic({ children, strength = 0.32, className = "" }) {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    const mm = gsap.matchMedia();
    mm.add(FINE_POINTER, () => {
      const xTo = gsap.quickTo(el, "x", { duration: 0.6, ease: "elastic.out(1, 0.45)" });
      const yTo = gsap.quickTo(el, "y", { duration: 0.6, ease: "elastic.out(1, 0.45)" });
      const move = (e) => {
        const r = el.getBoundingClientRect();
        xTo((e.clientX - (r.left + r.width / 2)) * strength);
        yTo((e.clientY - (r.top + r.height / 2)) * strength);
      };
      const leave = () => {
        xTo(0);
        yTo(0);
      };
      el.addEventListener("pointermove", move);
      el.addEventListener("pointerleave", leave);
      return () => {
        el.removeEventListener("pointermove", move);
        el.removeEventListener("pointerleave", leave);
        gsap.set(el, { x: 0, y: 0 });
      };
    });
    return () => mm.revert();
  }, [strength]);
  return (
    <span ref={ref} className={`inline-block will-change-transform ${className}`}>
      {children}
    </span>
  );
}

/* ------------------------------------------------------------------ CountUp
   A number counts up from 0 once in view. Screen readers get the final value only. */
function CountUpInner({ value, locale = "en-US", className = "" }) {
  const ref = useRef(null);
  const fmt = (n) => new Intl.NumberFormat(locale).format(Math.round(n));
  useEffect(() => {
    const el = ref.current;
    const mm = gsap.matchMedia();
    mm.add(MOTION_OK, (ctx) => deferIn(ctx, () => {
      const o = { v: 0 };
      el.textContent = fmt(0);
      const st = ScrollTrigger.create({
        trigger: el,
        start: "top 85%",
        once: true,
        onEnter: () => gsap.to(o, { v: value, duration: 1.8, ease: "power3.out", onUpdate: () => (el.textContent = fmt(o.v)) }),
      });
      return () => {
        st.kill();
        el.textContent = fmt(value);
      };
    }));
    return () => mm.revert();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value, locale]);
  return (
    <span className={className}>
      <span className="sr-only">{fmt(value)}</span>
      <span ref={ref} aria-hidden="true">
        {fmt(value)}
      </span>
    </span>
  );
}
export function CountUp(props) {
  return <CountUpInner key={`${props.value}-${props.locale}`} {...props} />;
}

/* ------------------------------------------------------------------ Keywords
   "*word*" in copy → orange keyword span (plain text for screen readers). */
export function splitKeywords(str) {
  return String(str)
    .split(/(\*[^*]+\*)/g)
    .filter(Boolean)
    .map((part) => (part.startsWith("*") && part.endsWith("*") ? { text: part.slice(1, -1), key: true } : { text: part, key: false }));
}
