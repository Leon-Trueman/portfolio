"use client";
import { useState } from "react";
import { tr } from "@/lib/i18n";
import { useLang } from "../LangProvider";
import { monoLabel } from "../ui/styles";

// Hand-drawn SVG sequence diagram (no library). Colors only via currentColor / token classes.
// Hover or focus a step in the list below to highlight its arrow (≤ 200ms, off with reduced motion).
const W = 760;
const TOP = 96;
const GAP = 54;
const HEAD = 9;

// Text for <title>/<desc>/steps heading defaults to the NeverBux case study copy; other diagrams pass their own.
export default function SnapSequence({ lifelines, flow, idPrefix = "snap", title, desc, stepsLabel }) {
  const { t, lang } = useLang();
  const cm = t.caseModal;
  const text = { title: title ?? cm.diagramTitle, desc: desc ?? cm.diagramDesc, steps: stepsLabel ?? cm.stepsLabel };
  const [active, setActive] = useState(null);
  const xs = Object.fromEntries(lifelines.map((l, i) => [l.id, ((i + 0.5) * W) / lifelines.length]));
  const H = TOP + (flow.length - 1) * GAP + 72;
  const boxW = Math.min(180, W / lifelines.length - 12);
  const titleId = `${idPrefix}-title`;
  const descId = `${idPrefix}-desc`;

  return (
    <div>
      <div className="overflow-x-auto rounded-lg border border-line bg-surface p-3">
        <svg
          viewBox={`0 0 ${W} ${H}`}
          role="img"
          aria-labelledby={`${titleId} ${descId}`}
          className="block w-full font-mono"
          style={{ minWidth: 640 }}
        >
          <title id={titleId}>{text.title}</title>
          <desc id={descId}>{text.desc}</desc>

          {/* Lifelines */}
          {lifelines.map((l) => (
            <g key={l.id}>
              <line x1={xs[l.id]} x2={xs[l.id]} y1={52} y2={H - 8} strokeDasharray="4 5" className="stroke-line-strong" />
              <rect x={xs[l.id] - boxW / 2} y={12} width={boxW} height={40} rx={6} className="fill-surface-2 stroke-line-strong" />
              <text x={xs[l.id]} y={37} textAnchor="middle" fontSize={13} className="fill-text">
                {tr(l.label, lang)}
              </text>
            </g>
          ))}

          {/* Messages */}
          {flow.map((s, i) => {
            const y = TOP + i * GAP;
            const isActive = active === s.step;
            const dim = active !== null && !isActive;
            const tone = isActive || s.accent ? "text-accent" : "text-muted";
            const label = `${s.step}. ${tr(s.label, lang)}`;
            const x1 = xs[s.from];
            const x2 = xs[s.to];
            let shape;
            if (s.from === s.to) {
              // Self message: loop out to the right and back.
              const r = x1 + 56;
              shape = (
                <>
                  <path d={`M${x1},${y} H${r} V${y + 26} H${x1 + HEAD}`} fill="none" stroke="currentColor" strokeWidth={isActive ? 2.25 : 1.5} />
                  <polygon points={`${x1},${y + 26} ${x1 + HEAD},${y + 21} ${x1 + HEAD},${y + 31}`} fill="currentColor" />
                  <text x={x1 + 8} y={y - 9} fontSize={12} className={isActive || s.accent ? "fill-current" : "fill-text"}>
                    {label}
                  </text>
                </>
              );
            } else {
              const d = x2 > x1 ? 1 : -1;
              shape = (
                <>
                  <line
                    x1={x1}
                    x2={x2 - d * HEAD}
                    y1={y}
                    y2={y}
                    stroke="currentColor"
                    strokeWidth={isActive ? 2.25 : 1.5}
                    strokeDasharray={s.reply ? "6 5" : undefined}
                  />
                  <polygon points={`${x2},${y} ${x2 - d * HEAD},${y - 5} ${x2 - d * HEAD},${y + 5}`} fill="currentColor" />
                  <text x={(x1 + x2) / 2} y={y - 9} textAnchor="middle" fontSize={12} className={isActive || s.accent ? "fill-current" : "fill-text"}>
                    {label}
                  </text>
                </>
              );
            }
            return (
              <g key={s.step} className={`${tone} transition-[opacity,color] duration-200 ${dim ? "opacity-35" : "opacity-100"}`}>
                {shape}
              </g>
            );
          })}
        </svg>
      </div>

      <h4 className={`${monoLabel} mt-5`}>{text.steps}</h4>
      <ol className="mt-2 divide-y divide-line border-y border-line">
        {flow.map((s) => (
          <li
            key={s.step}
            tabIndex={0}
            onMouseEnter={() => setActive(s.step)}
            onMouseLeave={() => setActive(null)}
            onFocus={() => setActive(s.step)}
            onBlur={() => setActive(null)}
            className={`grid cursor-default grid-cols-[2rem_1fr] gap-2 px-2 py-2.5 text-sm transition-colors duration-200 ${
              active === s.step ? "bg-accent-soft text-text" : "text-muted"
            }`}
          >
            <span className={`font-mono ${s.accent || active === s.step ? "text-accent" : "text-text"}`}>
              {String(s.step).padStart(2, "0")}
            </span>
            <span>{tr(s.detail, lang)}</span>
          </li>
        ))}
      </ol>
    </div>
  );
}
