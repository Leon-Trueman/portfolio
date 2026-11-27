// Swiss grid: 4 columns (mobile), 6 (tablet, md), 12 (desktop, lg).
// Children set their own span, e.g. className="col-span-4 md:col-span-3 lg:col-span-6".
export default function Grid({ as: Tag = "div", className = "", children, ...props }) {
  return (
    <Tag className={`grid grid-cols-4 gap-4 md:grid-cols-6 md:gap-6 lg:grid-cols-12 ${className}`} {...props}>
      {children}
    </Tag>
  );
}
