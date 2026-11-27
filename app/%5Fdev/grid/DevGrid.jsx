"use client";
// Development-only foundation check. Labels here are token/class names for the
// developer, not user-facing copy; sample text comes from the language data.
import Container from "@/components/layout/Container";
import Grid from "@/components/layout/Grid";
import Chapter from "@/components/layout/Chapter";
import { useLang } from "@/components/LangProvider";

// Literal class strings so Tailwind can detect them.
const swatches = [
  ["bg", "bg-bg"],
  ["surface", "bg-surface"],
  ["surface-2", "bg-surface-2"],
  ["line", "bg-line"],
  ["line-strong", "bg-line-strong"],
  ["text", "bg-text"],
  ["muted", "bg-muted"],
  ["accent", "bg-accent"],
  ["accent-soft", "bg-accent-soft"],
  ["warn", "bg-warn"],
  ["danger", "bg-danger"],
];

const typeScale = [
  ["6xl", "text-6xl font-bold"],
  ["5xl", "text-5xl font-bold"],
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
              <div className={`h-16 rounded-md border border-line-strong ${cls}`} />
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
        <p className="font-mono text-2xl text-accent">{t.receipt.lines.map((l) => l.value).join(" · ")}</p>
      </Container>

      <div className="space-y-24">
        {t.chapters.map((c) => (
          <Chapter key={c.id} id={c.id} number={c.number} title={c.title}>
            <div className="h-24 rounded-md border border-dashed border-line" />
          </Chapter>
        ))}
      </div>
    </div>
  );
}
