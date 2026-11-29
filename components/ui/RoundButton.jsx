"use client";
import { Magnetic } from "../motion/Type";

// Big round orange action (link or button), magnetic on desktop. Navy on Blaze Orange is 4.4:1, so the
// label is always bold and ≥ 19px (WCAG "large text"). Hover: a navy disc grows from the centre.
export default function RoundButton({ href, onClick, children, size = "md", className = "", ...rest }) {
  const dims = { md: "size-36 text-[1.1875rem] sm:size-44", lg: "size-52 text-[1.375rem] sm:size-72 sm:text-[1.75rem]" }[size];
  const cls = `group/round relative isolate grid ${dims} cursor-pointer place-items-center overflow-hidden rounded-full bg-blaze p-4 text-center leading-tight font-bold text-navy no-underline transition-colors duration-200 hover:text-cream focus-visible:outline-offset-4 ${className}`;
  const inner = (
    <>
      <span aria-hidden="true" className="absolute inset-0 -z-10 scale-0 rounded-full bg-navy transition-transform duration-300 ease-out group-hover/round:scale-100" />
      <span className="vf [--wght:720] transition-[--wght] duration-200 group-hover/round:[--wght:850]">{children}</span>
    </>
  );
  return (
    <Magnetic>
      {href ? (
        <a href={href} className={cls} {...rest}>
          {inner}
        </a>
      ) : (
        <button type="button" onClick={onClick} className={cls} {...rest}>
          {inner}
        </button>
      )}
    </Magnetic>
  );
}
