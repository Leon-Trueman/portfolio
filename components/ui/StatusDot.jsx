// Small status light. `tone`: accent (up) | warn | danger (down) | muted (unknown).
const tones = {
  accent: "bg-accent shadow-[0_0_0_4px_var(--color-accent-soft)]",
  warn: "bg-warn",
  danger: "bg-danger",
  muted: "bg-muted",
};

export default function StatusDot({ tone = "accent", className = "" }) {
  return <span aria-hidden="true" className={`inline-block size-2 shrink-0 rounded-full ${tones[tone]} ${className}`} />;
}
