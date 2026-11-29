"use client";
import { useEffect, useRef, useState } from "react";
import { format } from "@/lib/i18n";
import { useLang } from "../LangProvider";
import StatusDot from "../ui/StatusDot";
import { ExternalIcon } from "../Icons";
import { btn, monoLabel } from "../ui/styles";

const LOAD_TIMEOUT_MS = 10000;
const SMALL = "(max-width: 639px)";

// Click-to-load live preview (CLAUDE.md: iframe rules). Nothing is requested until the user clicks.
// Phases: idle → checking (frame-check) → loading → ready | error (10 s timeout) | blocked (not embeddable).
// Sandbox has no allow-forms / allow-popups / allow-top-navigation: no checkout or payment from inside the portfolio.
// Always a navy panel (it also sits on orange posters, where small text may not touch the orange).
// `fit`: cap the frame height to the viewport (pinned work panels).
export default function LivePreview({ project, fit = false }) {
  const { t } = useLang();
  const p = t.preview;
  const lp = project.livePreview;
  const siteUrl = lp?.url || project.liveUrl;
  const host = siteUrl ? new URL(siteUrl).host : "";

  const [phase, setPhase] = useState("idle");
  const [viewport, setViewport] = useState("desktop");
  const [small, setSmall] = useState(false);
  const frameRef = useRef(null);

  // Below 640px: always Mobile, toggle hidden.
  useEffect(() => {
    const mq = window.matchMedia(SMALL);
    const update = () => setSmall(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  // Loading timeout → error.
  useEffect(() => {
    if (phase !== "loading") return;
    const timer = setTimeout(() => setPhase((cur) => (cur === "loading" ? "error" : cur)), LOAD_TIMEOUT_MS);
    return () => clearTimeout(timer);
  }, [phase]);

  if (!lp?.enabled) {
    return (
      <div className="theme-navy flex flex-wrap items-center justify-between gap-4 border-2 border-line-strong bg-bg p-5 text-text">
        <p className="text-sm text-muted">{p.disabled}</p>
        {siteUrl && (
          <a className={btn.secondary} href={siteUrl} target="_blank" rel="noopener noreferrer">
            <ExternalIcon />
            {p.openSite}
          </a>
        )}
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

  const mode = small ? "mobile" : viewport;
  const active = phase === "loading" || phase === "ready";
  const statusTone = { idle: "muted", checking: "warn", loading: "warn", ready: "graphic", error: "danger", blocked: "danger" }[phase];
  const statusText = { checking: p.loading, loading: p.loading, error: p.error, blocked: p.blocked }[phase] || "";

  const cap = fit ? "max-h-[calc(100svh-21rem)] min-h-[16rem]" : "";
  const frameSize =
    mode === "desktop"
      ? `w-full aspect-[16/10] ${cap}`
      : `mx-auto w-full max-w-[390px] border-x border-line ${
          active ? (fit ? "h-[min(700px,calc(100svh-21rem))]" : "h-[700px]") : fit ? "h-[min(440px,calc(100svh-21rem))]" : "h-[440px]"
        }`;

  return (
    <div className="theme-navy border-2 border-line-strong bg-bg text-text">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2 border-b border-line px-3 py-2">
        <p className="flex items-center gap-2 font-mono text-xs text-muted">
          <StatusDot tone="warn" />
          {p.modeLabel}
        </p>
        <div className="flex flex-wrap items-center gap-2">
          <div role="group" aria-label={p.viewportLabel} className="hidden border border-line-strong p-0.5 sm:inline-flex">
            {[
              ["desktop", p.desktop],
              ["mobile", p.mobile],
            ].map(([key, label]) => (
              <button
                key={key}
                type="button"
                aria-pressed={viewport === key}
                onClick={() => setViewport(key)}
                className={`cursor-pointer px-3 py-1 font-mono text-xs transition-colors duration-150 ${
                  viewport === key ? "bg-text text-bg" : "text-muted hover:text-text"
                }`}
              >
                {label}
              </button>
            ))}
          </div>
          <a className={btn.small} href={siteUrl} target="_blank" rel="noopener noreferrer">
            <ExternalIcon />
            {p.openNewTab}
          </a>
        </div>
      </div>

      {/* Address bar */}
      <div className="flex items-center gap-3 border-b border-line px-3 py-2">
        <span aria-hidden="true" className="flex gap-1.5">
          <span className="size-2.5 bg-graphic" />
          <span className="size-2.5 bg-line-strong" />
          <span className="size-2.5 bg-line-strong" />
        </span>
        <span className="flex min-w-0 flex-1 items-center gap-2 border border-line bg-surface px-3 py-1 font-mono text-xs text-muted">
          <StatusDot tone={statusTone} />
          <span className="truncate">{host}</span>
        </span>
      </div>

      <div className={mode === "mobile" ? "py-3" : ""}>
        <div
          ref={frameRef}
          tabIndex={-1}
          aria-busy={phase === "checking" || phase === "loading"}
          className={`relative overflow-hidden bg-surface ${frameSize}`}
        >
          {phase === "idle" && (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 p-6 text-center">
              <p className={monoLabel}>{p.browserLabel}</p>
              <p className="max-w-[28rem] text-sm text-muted">{p.idleText}</p>
              <button type="button" className={btn.primary} onClick={load}>
                {p.load}
              </button>
              <p className="max-w-[28rem] text-xs text-muted">{format(p.cookieNote, { host })}</p>
            </div>
          )}

          {(phase === "checking" || phase === "loading") && (
            <div aria-hidden="true" className="absolute inset-0 space-y-4 p-6">
              <div className="h-6 w-1/3 bg-line" />
              <div className="h-4 w-2/3 bg-line" />
              <div className="h-4 w-1/2 bg-line" />
              <div className="h-32 w-full bg-line" />
            </div>
          )}

          {active && (
            <iframe
              src={lp.url}
              title={format(p.iframeTitle, { host })}
              loading="lazy"
              referrerPolicy="no-referrer"
              sandbox="allow-scripts allow-same-origin"
              onLoad={() => setPhase((cur) => (cur === "loading" ? "ready" : cur))}
              className={`absolute inset-0 h-full w-full border-0 bg-surface transition-opacity duration-200 ${
                phase === "ready" ? "opacity-100" : "opacity-0"
              }`}
            />
          )}

          {(phase === "error" || phase === "blocked") && (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 p-6 text-center">
              <p className="max-w-[28rem] text-sm text-muted">{phase === "error" ? p.error : p.blocked}</p>
              <a className={btn.primary} href={siteUrl} target="_blank" rel="noopener noreferrer">
                <ExternalIcon />
                {p.openSiteNewTab}
              </a>
            </div>
          )}
        </div>
      </div>
      <p className="sr-only" aria-live="polite">{statusText}</p>
    </div>
  );
}
