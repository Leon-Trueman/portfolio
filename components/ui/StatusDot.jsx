// Small round status light (always paired with a text label). `tone`: graphic (orange, up) | accent | warn | danger | muted.
const tones = {
  graphic: "bg-graphic",
  accent: "bg-accent",
  warn: "bg-warn",
  danger: "bg-danger",
  muted: "bg-muted",
};

export default function StatusDot({ tone = "graphic", className = "" }) {
  return <span aria-hidden="true" className={`inline-block size-2 shrink-0 rounded-full ${tones[tone] || tones.graphic} ${className}`} />;
}
