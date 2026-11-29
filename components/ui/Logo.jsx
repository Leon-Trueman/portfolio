import { LOGO_L, LOGO_T_ELEGANT, LOGO_T_SOLID } from "@/lib/logo";

// LT monogram. `version`: "elegant" (thin Bodoni T bar; header, menu, preloader) or "solid".
// `tone`: "color" (navy L + orange T bar, on cream/glacier) or "cream" (all cream, on navy).
// Decorative by default (the name next to it carries the meaning); pass `title` to make it an image.
export default function Logo({ version = "elegant", tone = "color", title, className = "", svgRef }) {
  const bar = version === "solid" ? LOGO_T_SOLID : LOGO_T_ELEGANT;
  const lFill = tone === "cream" ? "fill-cream stroke-cream" : "fill-navy stroke-navy";
  const tFill = tone === "cream" ? "fill-cream stroke-cream" : "fill-blaze stroke-blaze";
  return (
    <svg
      ref={svgRef}
      viewBox="0 0 64 64"
      className={className}
      role={title ? "img" : undefined}
      aria-label={title || undefined}
      aria-hidden={title ? undefined : "true"}
      focusable="false"
    >
      <path data-logo-part d={LOGO_L} className={lFill} strokeWidth="0" />
      {bar.map((d) => (
        <path key={d} data-logo-part d={d} className={tFill} strokeWidth="0" />
      ))}
    </svg>
  );
}
