// Project screenshot (public/projects/*.avif + .webp, captured by scripts/capture-shots.mjs).
// `variant`: "desktop" (1440×900) or "mobile" (390×844, stored at 2×).
const SIZES = { desktop: [1440, 900], mobile: [780, 1688] };

export default function Shot({ shots, variant = "desktop", alt = "", className = "", sizes = "(min-width: 1024px) 60vw, 90vw", priority = false }) {
  const base = shots?.[variant];
  if (!base) return null;
  const [w, h] = SIZES[variant];
  return (
    <picture>
      <source srcSet={`${base}.avif`} type="image/avif" sizes={sizes} />
      <img
        src={`${base}.webp`}
        alt={alt}
        width={w}
        height={h}
        sizes={sizes}
        loading={priority ? "eager" : "lazy"}
        decoding="async"
        draggable={false}
        className={`block h-auto w-full select-none ${className}`}
      />
    </picture>
  );
}
