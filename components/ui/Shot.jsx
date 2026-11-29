import { shots } from "@/data";

// Project screenshot: <picture> with AVIF + WebP srcsets (data/shots.js, scripts/process-shots.mjs).
// `variant`: "desktop" (upscaled desktop capture) or "mobile" (phone capture).
// `sizes` must describe the rendered width so the browser picks the 1x / 2x file.
// `fill`: cover the parent box (top-aligned), e.g. as the live-preview poster.
export default function Shot({ slug, variant = "desktop", alt = "", className = "", sizes = "(min-width: 1024px) 48vw, 90vw", priority = false, fill = false }) {
  const s = shots[slug]?.[variant];
  if (!s) return null;
  const base = `/projects/${slug}-${variant}`;
  const set = (ext) => s.widths.map((w) => `${base}-${w}.${ext} ${w}w`).join(", ");
  return (
    <picture className={fill ? "absolute inset-0 block" : undefined}>
      <source srcSet={set("avif")} sizes={sizes} type="image/avif" />
      <img
        src={`${base}-${s.widths[s.widths.length - 1]}.webp`}
        srcSet={set("webp")}
        sizes={sizes}
        alt={alt}
        width={s.width}
        height={s.height}
        loading={priority ? "eager" : "lazy"}
        decoding="async"
        draggable={false}
        className={`block select-none ${fill ? "h-full w-full object-cover object-top" : "h-auto w-full"} ${className}`}
      />
    </picture>
  );
}

// Minimal phone body around a mobile screenshot (device mockup, not a content card): navy body,
// rounded corners, a small speaker pill. `width` is the rendered width for `sizes`.
export function PhoneShot({ slug, alt = "", width = "15rem", className = "" }) {
  return (
    <div className={`rounded-[2.1rem] bg-navy p-[0.45rem] ring-1 ring-navy/20 ${className}`} style={{ width }}>
      <div className="relative overflow-hidden rounded-[1.7rem] bg-cream">
        <span aria-hidden="true" className="absolute top-1.5 left-1/2 z-10 h-1.5 w-12 -translate-x-1/2 rounded-full bg-navy" />
        <Shot slug={slug} variant="mobile" alt={alt} sizes={width} />
      </div>
    </div>
  );
}
