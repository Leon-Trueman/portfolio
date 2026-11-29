"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { ScrollTrigger, gsap, MOTION_OK, deferIn } from "../motion/gsap";
import { site, languages } from "@/data";
import { format, formatDay } from "@/lib/i18n";
import { useLang } from "../LangProvider";
import { CountUp, Scramble } from "../motion/Type";
import { btn, monoLabel } from "../ui/styles";

// 5 levels from --color-line to --color-graphic (Blaze Orange on the navy poster; tokens only, no hex).
const LEVELS = [
  "var(--color-line)",
  "color-mix(in oklab, var(--color-graphic) 32%, var(--color-line))",
  "color-mix(in oklab, var(--color-graphic) 56%, var(--color-line))",
  "color-mix(in oklab, var(--color-graphic) 80%, var(--color-line))",
  "var(--color-graphic)",
];
// Wave: each week (column) starts a little after the previous one.
const WAVE_STEP_MS = 14;
const waveDelay = (x) => ({ "--wave-delay": `${x * WAVE_STEP_MS}ms` });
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
            className="wave-cell"
            style={{ fill: LEVELS[level(d.count)], ...waveDelay(x) }}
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
          <g key={d.date} className="wave-cell" style={waveDelay(d.x)}>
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
// 07 GitHub (navy): giant total that counts up, three stats as text, the contribution chart without a
// frame (2D grid by default, 3D isometric on request). Fallback: a link to the profile, never an error.
export default function GitHub({ data }) {
  const { t, lang } = useLang();
  const g = t.github;
  const chapter = t.chapters.find((c) => c.id === "github");
  const locale = languages.find((l) => l.code === lang)?.locale;
  const [view, setView] = useState("2d");
  const scrollRef = useRef(null);
  const waveRef = useRef(null);
  const weeks = data?.weeks || [];
  const { cap, level } = useLevels(weeks);

  // Cells pop in as a wave the first time the chart scrolls into view (motion OK only).
  useEffect(() => {
    const el = waveRef.current;
    if (!el) return;
    const mm = gsap.matchMedia();
    mm.add(MOTION_OK, (ctx) => deferIn(ctx, () => {
      let timer;
      el.dataset.wave = "off";
      const st = ScrollTrigger.create({
        trigger: el,
        start: "top 85%",
        once: true,
        onEnter: () => {
          el.dataset.wave = "on";
          timer = setTimeout(() => (el.dataset.wave = "done"), weeks.length * WAVE_STEP_MS + 400);
        },
      });
      return () => {
        st.kill();
        clearTimeout(timer);
        delete el.dataset.wave;
      };
    }));
    return () => mm.revert();
  }, [weeks.length]);

  // Narrow screens: start scrolled to the latest weeks.
  useEffect(() => {
    const el = scrollRef.current;
    if (el) el.scrollLeft = el.scrollWidth;
  }, [view, data]);

  const profile = (
    <a className={btn.primary} href={site.github} target="_blank" rel="noopener noreferrer">
      {g.profile} <span aria-hidden="true">↗</span>
    </a>
  );

  const header = (
    <>
      <p className={monoLabel}>
        <Scramble text={`${chapter.number} — ${chapter.title} @${site.githubUsername}`} />
      </p>
    </>
  );

  if (!data) {
    return (
      <section id="github" tabIndex={-1} data-theme="navy" aria-labelledby="github-title" className="theme-navy relative scroll-mt-0 bg-bg px-safe py-24 text-text focus:outline-none sm:py-36">
        <div className="mx-auto max-w-[1600px]">
          {header}
          <h2 id="github-title" className="font-display-xl mt-6 text-giant leading-[0.84]">
            {chapter.title}
          </h2>
          <p className="mt-8 text-lg text-muted">{g.fallback}</p>
          <div className="mt-6">{profile}</div>
        </div>
      </section>
    );
  }

  const weekday = g.weekdays[data.mostActiveWeekday];
  const summary = format(g.summary, { total: data.total, longest: data.longestStreak, current: data.currentStreak, weekday });
  const cellLabel = (d) => format(g.cell, { date: formatDay(d.date, lang), n: d.count });
  const stats = [
    { label: g.longestStreak, value: format(g.days, { n: data.longestStreak }) },
    { label: g.currentStreak, value: format(g.days, { n: data.currentStreak }) },
    { label: g.mostActiveDay, value: weekday },
  ];

  return (
    <section id="github" tabIndex={-1} data-theme="navy" aria-labelledby="github-title" className="theme-navy relative scroll-mt-0 overflow-clip bg-bg px-safe pt-24 pb-[calc(6rem+clamp(3rem,9vw,9rem))] text-text focus:outline-none sm:pt-36 sm:pb-[calc(9rem+clamp(3rem,9vw,9rem))]">
      <div className="mx-auto max-w-[1600px]">
        {header}
        <h2 id="github-title" className="mt-4">
          <CountUp value={data.total} locale={locale} className="font-display-xl block text-[clamp(6rem,27vw,26rem)] leading-[0.8] tabular-nums text-graphic" />
          <span className="vf mt-4 block text-2xl leading-tight [--wght:650] sm:text-3xl">{g.eyebrow}</span>
        </h2>

        <dl className="mt-12 grid gap-y-6 border-t border-line pt-6 sm:grid-cols-3">
          {stats.map((s) => (
            <div key={s.label} className="sm:border-l sm:border-line sm:pl-6 sm:first:border-l-0 sm:first:pl-0">
              <dt className={monoLabel}>{s.label}</dt>
              <dd className="vf mt-1 text-3xl [--wght:700] sm:text-4xl">{s.value}</dd>
            </div>
          ))}
        </dl>

        <div className="mt-14">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div role="group" aria-label={g.toggleLabel} className="flex gap-5 font-mono text-sm">
              {[
                ["2d", g.view2d],
                ["3d", g.view3d],
              ].map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  aria-pressed={view === key}
                  onClick={() => setView(key)}
                  className={`cursor-pointer py-1 underline-offset-[6px] transition-colors duration-150 ${view === key ? "text-text underline decoration-graphic decoration-2" : "text-muted hover:text-text"}`}
                >
                  {label}
                </button>
              ))}
            </div>
            <div aria-hidden="true" className="flex items-center gap-1.5 font-mono text-xs text-muted">
              {g.less}
              {LEVELS.map((c) => (
                <span key={c} className="size-2.5" style={{ background: c }} />
              ))}
              {g.more}
            </div>
          </div>
          <div ref={scrollRef} className="mt-5 overflow-x-auto pb-2" data-lenis-prevent-horizontal="" tabIndex={0} role="region" aria-label={g.eyebrow}>
            <div ref={waveRef}>
              <div key={view} role="img" aria-label={summary} className="animate-fade-in">
                {view === "2d" ? <Grid2D weeks={weeks} level={level} cellLabel={cellLabel} /> : <Iso3D weeks={weeks} level={level} cap={cap} cellLabel={cellLabel} />}
              </div>
            </div>
          </div>
          <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-line pt-5">
            <p className="font-mono text-xs text-muted">{data.maxDay.date ? format(g.busiestDay, { date: formatDay(data.maxDay.date, lang), n: data.maxDay.count }) : null}</p>
            {profile}
          </div>
        </div>
      </div>
    </section>
  );
}
