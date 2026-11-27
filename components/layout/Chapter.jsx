import Container from "./Container";

// One page chapter (01–04). `title` comes from the language data (t.chapters), never hardcoded.
export default function Chapter({ id, number, title, className = "", children }) {
  const headingId = `${id}-title`;
  return (
    <section id={id} aria-labelledby={headingId} className={`scroll-mt-16 ${className}`}>
      <Container>
        <header className="flex items-baseline gap-4 border-t border-line pt-4 pb-10 md:gap-6">
          <span className="font-mono text-sm text-accent">{number}</span>
          <h2 id={headingId} className="text-2xl font-medium">
            {title}
          </h2>
        </header>
        {children}
      </Container>
    </section>
  );
}
