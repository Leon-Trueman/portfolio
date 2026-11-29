"use client";
import { useEffect, useRef, useState } from "react";
import { shots } from "@/data";
import { format } from "@/lib/i18n";
import { useLang } from "../LangProvider";
import StatusDot from "../ui/StatusDot";
import Shot from "../ui/Shot";
import { btn } from "../ui/styles";

const LOAD_TIMEOUT_MS = 10000;

// Click-to-load live preview (CLAUDE.md: iframe rules). Nothing is requested until the user clicks.
// Phases: idle → checking (/api/frame-check for the origin serving this page) → loading → ready
//         | error (10 s timeout) | blocked (not embeddable).
// The project screenshot (data/shots.js) is the poster: shown before and while the iframe loads, and as the
// fallback after an error / timeout / block, so the frame never shows an empty box or a broken-page icon.
// Sandbox has no allow-forms / allow-popups / allow-top-navigation: no checkout or payment from inside the portfolio.
export default function LivePreview({ project }) {
  const { t } = useLang();
  const p = t.preview;
  const lp = project.livePreview;
  const siteUrl = lp?.url || project.liveUrl;
  const host = siteUrl ? new URL(siteUrl).host : "";
  const hasPoster = !!shots[project.slug];

  const [phase, setPhase] = useState("idle");
  const [viewport, setViewport] = useState("desktop");
  const frameRef = useRef(null);

  useEffect(() => {
    if (phase !== "loading") return;
    const timer = setTimeout(() => setPhase((cur) => (cur === "loading" ? "error" : cur)), LOAD_TIMEOUT_MS);
    return () => clearTimeout(timer);
  }, [phase]);

  const openLink = (label) => (
    <a className={btn.primary} href={siteUrl} target="_blank" rel="noopener noreferrer">
      {label} <span aria-hidden="true">↗</span>
    </a>
  );

  if (!lp?.enabled) {
    return (
      <div className="flex flex-wrap items-center justify-between gap-4 border-y border-line py-4">
        <p className="text-sm text-muted">{p.disabled}</p>
        {siteUrl && openLink(p.openSite)}
      </div>
    );
  }

  async function load() {
    setPhase("checking");
    frameRef.current?.focus({ preventScroll: true });
    let res = { embeddable: null };
    try {
      const r = await fetch(`/api/frame-check?slug=${encodeURIComponent(project.slug)}`);
      res = await r.json();
    } catch {}
    setPhase(res.embeddable === false ? "blocked" : "loading");
  }

  const busy = phase === "checking" || phase === "loading";
  const active = phase === "loading" || phase === "ready";
  const failed = phase === "error" || phase === "blocked";
  const statusTone = { idle: "muted", checking: "warn", loading: "warn", ready: "graphic", error: "danger", blocked: "danger" }[phase];
  const statusText = { checking: p.loading, loading: p.loading, error: p.error, blocked: p.blocked }[phase] || "";

  // Below 640px the frame is always the phone size (pure CSS, no shift after hydration); the toggle exists from 640px.
  const phoneBox = "mx-auto w-full max-w-[390px] h-[min(700px,75svh)]";
  const frameSize =
    viewport === "desktop" ? "w-full aspect-[16/10] max-sm:mx-auto max-sm:aspect-auto max-sm:max-w-[390px] max-sm:h-[min(700px,75svh)]" : phoneBox;
  const posterVariant = viewport === "mobile" ? "mobile" : "desktop";

  return (
    <div className="theme-navy bg-bg text-text">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2 border-b border-line px-3 py-2">
        <p className="flex min-w-0 items-center gap-2 font-mono text-xs text-muted">
          <StatusDot tone={statusTone} />
          <span className="truncate">{host}</span>
        </p>
        <div className="flex flex-wrap items-center gap-4">
          <div role="group" aria-label={p.viewportLabel} className="hidden gap-3 font-mono text-xs sm:flex">
            {[
              ["desktop", p.desktop],
              ["mobile", p.mobile],
            ].map(([key, label]) => (
              <button
                key={key}
                type="button"
                aria-pressed={viewport === key}
                onClick={() => setViewport(key)}
                className={`cursor-pointer py-1 underline-offset-4 transition-colors duration-150 ${viewport === key ? "text-text underline decoration-graphic" : "text-muted hover:text-text"}`}
              >
                {label}
              </button>
            ))}
          </div>
          <a className={btn.small} href={siteUrl} target="_blank" rel="noopener noreferrer">
            {p.openNewTab} <span aria-hidden="true">↗</span>
          </a>
        </div>
      </div>

      <div className={viewport === "mobile" ? "py-3" : "max-sm:py-3"}>
        <div ref={frameRef} tabIndex={-1} aria-busy={busy} className={`relative overflow-hidden bg-surface ${frameSize}`}>
          {/* Poster (decorative here: the overlay already shows the screenshot with alt text) */}
          {hasPoster && (
            <div aria-hidden="true" className={`absolute inset-0 transition-[filter,opacity] duration-200 ${phase === "idle" || failed ? "opacity-100" : "opacity-90"} ${failed ? "brightness-[0.45]" : ""}`}>
              <span className="max-sm:hidden">
                <Shot slug={project.slug} variant={posterVariant} fill sizes={posterVariant === "mobile" ? "390px" : "(min-width: 640px) 680px, 100vw"} />
              </span>
              <span className="sm:hidden">
                <Shot slug={project.slug} variant="mobile" fill sizes="390px" />
              </span>
            </div>
          )}

          {phase === "idle" && (
            <div className="absolute inset-x-0 bottom-0 flex flex-col items-start gap-3 bg-gradient-to-t from-navy via-navy/90 to-transparent p-5 pt-16">
              <p className="max-w-[30rem] text-sm text-muted">{p.idleText}</p>
              <button type="button" className={`${btn.primary} text-text`} onClick={load}>
                {p.load} <span aria-hidden="true">→</span>
              </button>
              <p className="max-w-[30rem] text-xs text-muted">{format(p.cookieNote, { host })}</p>
            </div>
          )}

          {busy && (
            <p className="absolute bottom-4 left-4 flex items-center gap-2 bg-navy/85 px-3 py-1.5 font-mono text-xs text-text">
              <StatusDot tone="warn" className="animate-pulse" />
              {p.loading}
            </p>
          )}

          {active && (
            <iframe
              src={lp.url}
              title={format(p.iframeTitle, { host })}
              loading="lazy"
              referrerPolicy="no-referrer"
              sandbox="allow-scripts allow-same-origin"
              onLoad={() => setPhase((cur) => (cur === "loading" ? "ready" : cur))}
              className={`absolute inset-0 h-full w-full border-0 bg-surface transition-opacity duration-200 ${phase === "ready" ? "opacity-100" : "opacity-0"}`}
            />
          )}

          {failed && (
            <div className="absolute inset-x-0 bottom-0 flex flex-col items-start gap-3 p-5">
              <p className="max-w-[30rem] text-sm text-text">{phase === "error" ? p.error : p.blocked}</p>
              {openLink(p.openSiteNewTab)}
            </div>
          )}
        </div>
      </div>
      <p className="sr-only" aria-live="polite">
        {statusText}
      </p>
    </div>
  );
}
