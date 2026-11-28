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
export default function LivePreview({ project }) {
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
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-lg border border-line bg-surface p-5">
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
  const statusTone = { idle: "muted", checking: "warn", loading: "warn", ready: "accent", error: "danger", blocked: "danger" }[phase];
  const statusText = { checking: p.loading, loading: p.loading, error: p.error, blocked: p.blocked }[phase] || "";

  const frameSize =
    mode === "desktop"
      ? "w-full aspect-[16/10]"
      : `mx-auto w-full max-w-[390px] border-x border-line ${active ? "h-[700px]" : "h-[440px]"}`;

  return (
    <div>
      {/* Toolbar */}
      <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
        <p className="flex items-center gap-2 font-mono text-xs text-muted">
          <StatusDot tone="warn" />
          {p.modeLabel}
        </p>
        <div className="flex flex-wrap items-center gap-2">
          <div role="group" aria-label={p.viewportLabel} className="hidden rounded-md border border-line-strong p-0.5 sm:inline-flex">
            {[
              ["desktop", p.desktop],
              ["mobile", p.mobile],
            ].map(([key, label]) => (
              <button
                key={key}
                type="button"
                aria-pressed={viewport === key}
                onClick={() => setViewport(key)}
                className={`cursor-pointer rounded-sm px-3 py-1 font-mono text-xs transition-colors duration-150 ${
                  viewport === key ? "bg-accent text-bg" : "text-muted hover:text-text"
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

      {/* Browser chrome */}
      <div className="overflow-hidden rounded-lg border border-line-strong bg-surface">
        <div className="flex items-center gap-3 border-b border-line px-4 py-2.5">
          <span aria-hidden="true" className="flex gap-1.5">
            <span className="size-2.5 rounded-full bg-line-strong" />
            <span className="size-2.5 rounded-full bg-line-strong" />
            <span className="size-2.5 rounded-full bg-line-strong" />
          </span>
          <span className="flex min-w-0 flex-1 items-center gap-2 rounded-sm border border-line bg-bg px-3 py-1 font-mono text-xs text-muted">
            <StatusDot tone={statusTone} />
            <span className="truncate">{host}</span>
          </span>
        </div>

        <div className={`bg-bg ${mode === "mobile" ? "py-4" : ""}`}>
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
                <div className="h-6 w-1/3 rounded-sm bg-line" />
                <div className="h-4 w-2/3 rounded-sm bg-line" />
                <div className="h-4 w-1/2 rounded-sm bg-line" />
                <div className="h-32 w-full rounded-sm bg-line" />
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
      </div>
      <p className="sr-only" aria-live="polite">{statusText}</p>
    </div>
  );
}
