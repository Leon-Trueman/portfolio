// Centered page column: max 1536px, responsive side padding that respects safe areas.
export default function Container({ as: Tag = "div", className = "", children, ...props }) {
  return (
    <Tag className={`mx-auto w-full max-w-[96rem] px-safe ${className}`} {...props}>
      {children}
    </Tag>
  );
}
