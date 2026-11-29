"use client";
import { site } from "@/data";
import { tr } from "@/lib/i18n";
import { useLang } from "../LangProvider";
import { HERO_SIZES, heroSrcSet } from "@/lib/hero";

// Hero portrait: site.heroPhoto, already processed into a navy/orange duotone with a halftone screen and a
// transparent background (scripts/process-hero.mjs), or an abstract half-body silhouette when there is none.
// `crop="avatar"`: the square head-and-shoulders crop for the round contact avatar.
export default function Portrait({ crop = "full", className = "", priority = false, decorative = false }) {
  const { lang, t } = useLang();
  const photo = site.heroPhoto;

  if (photo && crop === "avatar" && photo.avatar) {
    const { base, size } = photo.avatar;
    return (
      <picture>
        <source srcSet={`${base}.avif`} type="image/avif" />
        <img src={`${base}.webp`} width={size} height={size} alt={decorative ? "" : tr(photo.alt, lang)} loading="lazy" decoding="async" className={`object-cover ${className}`} />
      </picture>
    );
  }

  if (photo) {
    const largest = Math.max(...photo.sources);
    return (
      <picture>
        <source srcSet={heroSrcSet(photo, "avif")} sizes={HERO_SIZES} type="image/avif" />
        <img
          src={`${photo.base}-${largest}.webp`}
          srcSet={heroSrcSet(photo, "webp")}
          sizes={HERO_SIZES}
          width={photo.width}
          height={photo.height}
          alt={decorative ? "" : tr(photo.alt, lang)}
          loading={priority ? "eager" : "lazy"}
          fetchPriority={priority ? "high" : undefined}
          decoding="async"
          // The photo is cut at its left/right edges: fade the shoulders out instead of a hard vertical edge.
          className={`object-contain object-bottom [mask-image:linear-gradient(to_right,transparent,black_12%,black_88%,transparent)] ${className}`}
        />
      </picture>
    );
  }

  // Abstract silhouette: head, neck, shoulders with a collar and lapels, in navy + orange only.
  const label = crop === "avatar" ? t.contact.avatarFallback : t.hero.photoFallback;
  return (
    <svg
      viewBox={crop === "avatar" ? "80 70 240 240" : "0 0 400 480"}
      className={className}
      role={decorative ? undefined : "img"}
      aria-hidden={decorative ? "true" : undefined}
      aria-label={decorative ? undefined : label}
      preserveAspectRatio={crop === "avatar" ? "xMidYMin slice" : "xMidYMax meet"}
    >
      <defs>
        <linearGradient id={`duo-${crop}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" style={{ stopColor: "var(--color-blaze)" }} />
          <stop offset="1" style={{ stopColor: "color-mix(in oklab, var(--color-blaze) 55%, var(--color-navy))" }} />
        </linearGradient>
      </defs>
      {/* Shoulders and jacket */}
      <path d="M20 480 C 28 392, 92 350, 162 336 L 200 372 L 238 336 C 308 350, 372 392, 380 480 Z" fill={`url(#duo-${crop})`} />
      {/* Shirt + lapels */}
      <path d="M162 336 L 200 430 L 238 336 L 222 326 L 200 352 L 178 326 Z" style={{ fill: "var(--color-cream)" }} opacity="0.92" />
      <path d="M200 352 L 192 372 L 200 450 L 208 372 Z" style={{ fill: "var(--color-navy)" }} />
      {/* Neck */}
      <path d="M172 268 L 172 330 Q 200 350 228 330 L 228 268 Z" style={{ fill: "color-mix(in oklab, var(--color-blaze) 70%, var(--color-navy))" }} />
      {/* Head */}
      <ellipse cx="200" cy="196" rx="78" ry="96" fill={`url(#duo-${crop})`} />
      {/* Hair */}
      <path d="M122 186 C 118 118, 170 92, 214 96 C 262 100, 286 134, 280 186 C 268 150, 236 132, 200 134 C 162 136, 136 152, 122 186 Z" style={{ fill: "var(--color-navy)" }} />
    </svg>
  );
}
