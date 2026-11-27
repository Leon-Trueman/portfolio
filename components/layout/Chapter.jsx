import Container from "./Container";

// One page chapter (01–04). `title` comes from the language data (t.chapters), never hardcoded.
// `titleAs="p"` for the intro chapter, where the page <h1> follows the chapter label.
// tabIndex -1 lets the drawer move focus to the chapter after navigating.
export default function Chapter({ id, number, title, titleAs: Title = "h2", className = "", children }) {
  const headingId = `${id}-title`;
  return (
    <section
      id={id}
      tabIndex={-1}
      aria-labelledby={headingId}
      className={`scroll-mt-16 py-14 focus:outline-none lg:py-20 ${className}`}
    >
      <Container>
        <header className="flex items-baseline gap-4 border-t border-line pt-4 pb-10 md:gap-6 lg:pb-14">
          <span className="font-mono text-sm text-accent">{number}</span>
          <Title id={headingId} className="font-mono text-sm uppercase tracking-wider text-muted">
            {title}
          </Title>
        </header>
        {children}
      </Container>
    </section>
  );
}
