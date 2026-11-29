"use client";
// Development-only foundation check. Labels here are token/class names for the
// developer, not user-facing copy; sample text comes from the language data.
import Container from "@/components/layout/Container";
import Grid from "@/components/layout/Grid";
import Poster from "@/components/layout/Poster";
import GitHubTelemetry from "@/components/stack/GitHubTelemetry";
import { useLang } from "@/components/LangProvider";

// Literal class strings so Tailwind can detect them.
const swatches = [
  ["navy", "bg-navy"],
  ["blaze", "bg-blaze"],
  ["glacier", "bg-glacier"],
  ["cream", "bg-cream"],
  ["ember", "bg-ember"],
];
const themes = ["cream", "navy", "glacier", "orange"];

// Dev-only MOCK contribution data (deterministic), to check the telemetry layout and wave without a token.
// Never used on the real page: there, missing data shows the fallback card.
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

const typeScale = [
  ["poster-xl", "font-poster text-poster-xl"],
  ["poster-lg", "font-poster text-poster-lg"],
  ["poster-md", "font-poster text-poster-md"],
  ["4xl", "text-4xl font-bold"],
  ["3xl", "text-3xl font-bold"],
  ["2xl", "text-2xl font-medium"],
  ["xl", "text-xl"],
  ["lg", "text-lg"],
  ["base", "text-base"],
  ["sm", "text-sm"],
  ["xs", "text-xs"],
];

function Label({ children }) {
  return <span className="font-mono text-xs break-words text-muted">{children}</span>;
}

export default function DevGrid() {
  const { t } = useLang();
  return (
    <div className="space-y-16 py-12">
      <Container className="space-y-4">
        <Label>/_dev/grid · press G to toggle the grid overlay</Label>
        <Grid>
          {Array.from({ length: 12 }, (_, i) => (
            <div
              key={i}
              className={`flex h-20 items-center justify-center border border-line-strong bg-surface font-mono text-sm text-muted ${
                i >= 6 ? "hidden lg:flex" : i >= 4 ? "hidden md:flex" : ""
              }`}
            >
              {String(i + 1).padStart(2, "0")}
            </div>
          ))}
        </Grid>
      </Container>

      <Container className="space-y-3">
        <Label>colors</Label>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
          {swatches.map(([name, cls]) => (
            <div key={name} className="space-y-2">
              <div className={`h-16 border border-navy ${cls}`} />
              <Label>--color-{name}</Label>
            </div>
          ))}
        </div>
      </Container>

      <Container className="space-y-6">
        <Label>type scale · display = font-display, data = font-mono</Label>
        {typeScale.map(([name, cls]) => (
          <div key={name} className="grid min-w-0 gap-1 overflow-hidden border-t border-line pt-3 md:grid-cols-[5rem_1fr]">
            <Label>text-{name}</Label>
            <p className={`${cls} break-words`}>{t.role}</p>
          </div>
        ))}
        <p className="font-mono text-2xl text-accent">{Object.values(t.drawer.items).join(" · ")}</p>
      </Container>

      <div>
        {themes.map((th, i) => (
          <Poster key={th} id={`dev-${th}`} number={String(i + 1).padStart(2, "0")} title={th} theme={th} specs={[{ label: "theme", value: th }]}>
            <p className="mt-4 text-muted">{t.intro}</p>
          </Poster>
        ))}
        <Poster id="dev-github" number="05" title="mock" theme="navy">
          <div className="mt-10">
            <GitHubTelemetry data={mockGitHub()} />
          </div>
        </Poster>
      </div>
    </div>
  );
}
