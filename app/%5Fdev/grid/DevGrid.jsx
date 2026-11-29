"use client";
// Development-only check of the v3 tokens and the GitHub section with mock data. Labels here are
// token/class names for the developer, not user-facing copy.
import GitHub from "@/components/sections/GitHub";

// Literal class strings so Tailwind can detect them.
const swatches = [
  ["navy", "bg-navy"],
  ["blaze", "bg-blaze"],
  ["glacier", "bg-glacier"],
  ["cream", "bg-cream"],
  ["ember", "bg-ember"],
];

// Dev-only MOCK contribution data (deterministic), to check the chart layout and wave without a token.
// Never used on the real page: there, missing data shows the fallback.
function mockGitHub() {
  const start = Date.UTC(2025, 10, 30);
  const weeks = Array.from({ length: 53 }, (_, w) =>
    Array.from({ length: 7 }, (_, d) => {
      const i = w * 7 + d;
      const count = (i * 37) % 11 < 5 ? 0 : (i * 13) % 9;
      return { date: new Date(start + i * 864e5).toISOString().slice(0, 10), count, weekday: d };
    }),
  );
  const days = weeks.flat();
  return { total: days.reduce((a, d) => a + d.count, 0), longestStreak: 9, currentStreak: 3, mostActiveWeekday: 2, weekdayTotals: [1, 2, 3, 4, 5, 6, 7], maxDay: { date: days[100].date, count: 8 }, weeks };
}

export default function DevGrid() {
  return (
    <div className="theme-cream bg-bg pt-28 text-text" data-theme="cream">
      <ul className="grid grid-cols-5 gap-4 px-safe">
        {swatches.map(([name, cls]) => (
          <li key={name}>
            <span className={`block h-24 ${cls}`} />
            <span className="mt-2 block font-mono text-xs">{name}</span>
          </li>
        ))}
      </ul>
      <p className="font-display-xl mt-10 px-safe text-giant">Aa</p>
      <p className="fill-wipe font-display-xl px-safe text-giant [--fill:0.5]">Wipe</p>
      <div className="mt-10">
        <GitHub data={mockGitHub()} />
      </div>
    </div>
  );
}
