// Small spec boxes in a poster corner (ROLE / STACK / STATUS / YEAR), like the HEX / RGB
// labels on a print poster. Values come from data. On orange and glacier posters the boxes are
// navy (small text never sits on orange directly); on navy posters they are cream.
export const boxTheme = { orange: "theme-navy", glacier: "theme-navy", cream: "theme-navy", navy: "theme-cream" };

export default function SpecLabels({ specs = [], theme = "cream", className = "" }) {
  if (!specs.length) return null;
  return (
    <dl className={`flex flex-wrap gap-1.5 ${className}`}>
      {specs.map((s) => (
        <div key={s.label} className={`${boxTheme[theme]} flex min-w-0 items-baseline gap-2 bg-bg px-2 py-1 font-mono text-[0.6875rem] leading-tight uppercase tracking-wider text-text`}>
          <dt className="text-muted">{s.label}</dt>
          <dd className="min-w-0 break-words">{s.value}</dd>
        </div>
      ))}
    </dl>
  );
}
