"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { site } from "@/data";
import { format, formatDay } from "@/lib/i18n";
import { useLang } from "../LangProvider";
import { ExternalIcon } from "../Icons";
import { btn, monoLabel } from "../ui/styles";

// 5 levels from --color-line to --color-accent (tokens only, no hex).
const LEVELS = [
  "var(--color-line)",
  "color-mix(in oklab, var(--color-accent) 30%, var(--color-line))",
  "color-mix(in oklab, var(--color-accent) 55%, var(--color-line))",
  "color-mix(in oklab, var(--color-accent) 80%, var(--color-line))",
  "var(--color-accent)",
];
// Darker side faces for the isometric blocks.
const shade = (color, pct) => `color-mix(in oklab, ${color} ${pct}%, var(--color-bg))`;

function useLevels(weeks) {
  return useMemo(() => {
    const counts = weeks.flat().map((d) => d.count).filter((c) => c > 0).sort((a, b) => a - b);
    // Cap at the 95th percentile (min 4) so one extreme day cannot flatten everything else.
    const p95 = counts.length ? counts[Math.min(counts.length - 1, Math.floor(counts.length * 0.95))] : 0;
    const cap = Math.max(4, p95);
    const level = (c) => (c <= 0 ? 0 : Math.min(4, Math.ceil((Math.min(c, cap) / cap) * 4)));
    return { cap, level };
  }, [weeks]);
}

function Grid2D({ weeks, level, cellLabel }) {
  const CELL = 11;
  const GAP = 3;
  const STEP = CELL + GAP;
  const width = weeks.length * STEP;
  const height = 7 * STEP;
  return (
    <svg viewBox={`0 0 ${width} ${height}`} aria-hidden="true" className="block h-auto w-full" style={{ minWidth: width }}>
      {weeks.map((week, x) =>
        week.map((d) => (
          <rect
            key={d.date}
            x={x * STEP}
            y={d.weekday * STEP}
            width={CELL}
            height={CELL}
            rx={2}
            style={{ fill: LEVELS[level(d.count)] }}
          >
            <title>{cellLabel(d)}</title>
          </rect>
        )),
      )}
    </svg>
  );
}

function Iso3D({ weeks, level, cap, cellLabel }) {
  const W = 16; // tile width
  const H = 8; // tile height (2:1 isometric)
  const MAX_BAR = 44;
  const M = 6;
  const ox = M + 7 * (W / 2);
  const oy = M + MAX_BAR;
  const width = ox + weeks.length * (W / 2) + W / 2 + M;
  const height = oy + (weeks.length + 7) * (H / 2) + M;
  // Paint back-to-front: smaller x+y first.
  const cells = weeks
    .flatMap((week, x) => week.map((d) => ({ ...d, x, y: d.weekday })))
    .sort((a, b) => a.x + a.y - (b.x + b.y));

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      aria-hidden="true"
      className="mx-auto block h-auto w-full"
      style={{ minWidth: width, maxWidth: width * 1.8 }}
    >
      {cells.map((d) => {
        const sx = ox + (d.x - d.y) * (W / 2);
        const sy = oy + (d.x + d.y) * (H / 2);
        const e = d.count > 0 ? Math.max(3, (Math.min(d.count, cap) / cap) * MAX_BAR) : 0;
        const color = LEVELS[level(d.count)];
        const top = `${sx},${sy - e} ${sx + W / 2},${sy + H / 2 - e} ${sx},${sy + H - e} ${sx - W / 2},${sy + H / 2 - e}`;
        const left = `${sx - W / 2},${sy + H / 2 - e} ${sx},${sy + H - e} ${sx},${sy + H} ${sx - W / 2},${sy + H / 2}`;
        const right = `${sx},${sy + H - e} ${sx + W / 2},${sy + H / 2 - e} ${sx + W / 2},${sy + H / 2} ${sx},${sy + H}`;
        return (
          <g key={d.date}>
            <title>{cellLabel(d)}</title>
            {e > 0 && <polygon points={left} style={{ fill: shade(color, 70) }} />}
            {e > 0 && <polygon points={right} style={{ fill: shade(color, 45) }} />}
            <polygon points={top} style={{ fill: color }} />
          </g>
        );
      })}
    </svg>
  );
}

export default function GitHubTelemetry({ data }) {
  const { t, lang } = useLang();
  const g = t.github;
  const [view, setView] = useState("2d");
  const scrollRef = useRef(null);
  const weeks = data?.weeks || [];
  const { cap, level } = useLevels(weeks);

  // Start scrolled to the latest weeks on narrow screens.
  useEffect(() => {
    const el = scrollRef.current;
    if (el) el.scrollLeft = el.scrollWidth;
  }, [view, data]);

  const profile = (
    <a className={btn.secondary} href={site.github} target="_blank" rel="noopener noreferrer">
      <ExternalIcon />
      {data ? g.profile : g.fallbackLink}
    </a>
  );

  if (!data) {
    return (
      <section aria-labelledby="github-title" className="rounded-lg border border-line bg-surface p-5">
        <h3 id="github-title" className="text-2xl font-bold">{g.title}</h3>
        <p className="mt-2 text-sm text-muted">{g.fallback}</p>
        <div className="mt-5">{profile}</div>
      </section>
    );
  }

  const weekday = g.weekdays[data.mostActiveWeekday];
  const summary = format(g.summary, {
    total: data.total,
    longest: data.longestStreak,
    current: data.currentStreak,
    weekday,
  });
  const cellLabel = (d) => format(g.cell, { date: formatDay(d.date, lang), n: d.count });
  const stats = [
    { label: g.total, value: data.total },
    { label: g.longestStreak, value: format(g.days, { n: data.longestStreak }) },
    { label: g.currentStreak, value: format(g.days, { n: data.currentStreak }) },
    { label: g.mostActiveDay, value: weekday },
  ];

  return (
    <section aria-labelledby="github-title">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h3 id="github-title" className="text-2xl font-bold">{g.title}</h3>
          <p className="mt-1 font-mono text-sm text-muted">@{site.githubUsername}</p>
        </div>
        {profile}
      </div>

      <dl className="mt-6 grid grid-cols-2 divide-line rounded-lg border border-line bg-surface lg:grid-cols-4 lg:divide-x">
        {stats.map((s) => (
          <div key={s.label} className="border-line p-4 [&:nth-child(-n+2)]:border-b lg:[&:nth-child(-n+2)]:border-b-0">
            <dt className={monoLabel}>{s.label}</dt>
            <dd className="mt-2 font-mono text-2xl text-text tabular-nums">{s.value}</dd>
          </div>
        ))}
      </dl>

      <div className="mt-6 rounded-lg border border-line bg-surface">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-4 py-3">
          <div role="group" aria-label={g.toggleLabel} className="inline-flex rounded-md border border-line-strong p-0.5">
            {[
              ["2d", g.view2d],
              ["3d", g.view3d],
            ].map(([key, label]) => (
              <button
                key={key}
                type="button"
                aria-pressed={view === key}
                onClick={() => setView(key)}
                className={`cursor-pointer rounded-sm px-3 py-1 font-mono text-xs transition-colors duration-150 ${
                  view === key ? "bg-accent text-bg" : "text-muted hover:text-text"
                }`}
              >
                {label}
              </button>
            ))}
          </div>
          <div aria-hidden="true" className="flex items-center gap-1.5 font-mono text-xs text-muted">
            {g.less}
            {LEVELS.map((c) => (
              <span key={c} className="size-2.5 rounded-xs" style={{ background: c }} />
            ))}
            {g.more}
          </div>
        </div>
        <div ref={scrollRef} className="overflow-x-auto p-4">
          <div key={view} role="img" aria-label={summary} className="animate-fade-in">
            {view === "2d" ? (
              <Grid2D weeks={weeks} level={level} cellLabel={cellLabel} />
            ) : (
              <Iso3D weeks={weeks} level={level} cap={cap} cellLabel={cellLabel} />
            )}
          </div>
        </div>
        <p className="border-t border-line px-4 py-3 font-mono text-xs text-muted">
          {data.maxDay.date ? format(g.busiestDay, { date: formatDay(data.maxDay.date, lang), n: data.maxDay.count }) : null}
        </p>
      </div>
      <p className="sr-only">{summary}</p>
    </section>
  );
}
