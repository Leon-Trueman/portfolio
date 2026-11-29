import Container from "./Container";
import SpecLabels, { boxTheme } from "../ui/SpecLabels";

// One full-width "poster" (sections 01–06). Title comes from t.chapters, never hardcoded.
// - `theme`: cream | navy | glacier | orange (semantic color tokens, see app/globals.css).
// - `specs`: small corner labels [{ label, value }] (ROLE / STACK / STATUS / YEAR ...).
// - `titleAs="p"` + `hideTitle` for the hero, where the page <h1> is the giant name.
// The outer <section> is never transformed (scroll triggers measure it); the stacking motion
// moves `.poster-inner` only (components/motion/PosterStack.jsx).
// tabIndex -1 lets the drawer move focus to the poster after navigating.
export default function Poster({
  id,
  number,
  total = "06",
  title,
  theme = "cream",
  specs = [],
  titleAs: Title = "h2",
  hideTitle = false,
  bare = false,
  minH = "min-h-svh",
  className = "",
  innerClassName = "",
  children,
}) {
  const headingId = `${id}-title`;
  return (
    <section
      id={id}
      tabIndex={-1}
      aria-labelledby={headingId}
      data-poster={id}
      className={`relative scroll-mt-16 focus:outline-none ${className}`}
    >
      <div className={`poster-inner theme-${theme} relative ${minH} bg-bg text-text ${innerClassName}`}>
        {bare ? (
          children
        ) : (
          <Container className="pt-6 pb-20 lg:pt-8 lg:pb-28">
            <PosterHead id={id} number={number} total={total} title={title} theme={theme} specs={specs} Title={Title} hideTitle={hideTitle} />
            {children}
          </Container>
        )}
      </div>
    </section>
  );
}

/** Number + title row and the spec labels. Exported for posters that lay out their own frame (work). */
export function PosterHead({ id, number, total = "06", title, theme, specs, Title = "h2", hideTitle = false, giant = true }) {
  return (
    <>
      <header className="flex flex-wrap items-start justify-between gap-x-6 gap-y-4 border-t-2 border-line-strong pt-3">
        <p className={`${boxTheme[theme]} bg-bg px-2 py-1 font-mono text-[0.6875rem] leading-tight tracking-wider text-text`}>
          {number}
          <span aria-hidden="true" className="text-muted"> / {total}</span>
        </p>
        <SpecLabels specs={specs} theme={theme} />
      </header>
      <Title
        id={`${id}-title`}
        className={
          hideTitle
            ? "sr-only"
            : giant
              ? "font-poster mt-6 text-poster-lg break-words lg:mt-8"
              : "mt-4 font-mono text-xs uppercase tracking-[0.18em]"
        }
      >
        {title}
      </Title>
    </>
  );
}
