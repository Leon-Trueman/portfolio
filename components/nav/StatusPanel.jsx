"use client";
import { useEffect, useState } from "react";
import { site } from "@/data";
import { tr, format } from "@/lib/i18n";
import { useLang } from "../LangProvider";
import StatusDot from "../ui/StatusDot";
import { monoLabel } from "../ui/styles";

const toneOf = { online: "graphic", degraded: "warn", unknown: "muted" };
const textOf = { online: "text-text font-medium", degraded: "text-warn", unknown: "text-muted" };

// Availability + neverbux.com status. The status is fetched from our own /api/status
// (server-side check, no CORS) the first time the drawer opens.
export default function StatusPanel({ active }) {
  const { t, lang } = useLang();
  const [target, setTarget] = useState(null); // null = not loaded yet

  useEffect(() => {
    if (!active || target) return;
    let cancelled = false;
    fetch("/api/status")
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((data) => !cancelled && setTarget(data.targets?.find((x) => x.id === "neverbux") || { state: "unknown" }))
      .catch(() => !cancelled && setTarget({ state: "unknown" }));
    return () => { cancelled = true; };
  }, [active, target]);

  const state = target?.state || "unknown";
  return (
    <section aria-labelledby="status-title" className="theme-navy border-2 border-line-strong bg-bg p-4 text-text">
      <h3 id="status-title" className={monoLabel}>{t.drawer.statusTitle}</h3>
      <dl className="mt-3 space-y-2 font-mono text-sm">
        <div className="flex items-center justify-between gap-3">
          <dt className="text-muted">{t.drawer.availabilityLabel}</dt>
          <dd className="flex items-center gap-2 text-right text-text">
            <StatusDot tone="graphic" />
            {tr(site.availability.label, lang)}
          </dd>
        </div>
        <div className="flex items-center justify-between gap-3">
          <dt className="text-muted">{t.drawer.siteStatusLabel}</dt>
          <dd className="flex items-center gap-2" aria-live="polite">
            {target ? (
              <>
                <StatusDot tone={toneOf[state]} />
                <span className={textOf[state]}>{t.drawer.status[state]}</span>
                {target.latencyMs != null && state !== "unknown" && (
                  <span className="text-muted">{format(t.drawer.latency, { ms: target.latencyMs })}</span>
                )}
              </>
            ) : (
              <span className="text-muted">{t.drawer.checking}</span>
            )}
          </dd>
        </div>
      </dl>
    </section>
  );
}
