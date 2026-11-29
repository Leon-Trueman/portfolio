"use client";
import { useEffect, useRef, useState } from "react";
import { gsap, motionOk } from "../motion/gsap";

// Page-transition curtain with a label ("• Work"): rises from the bottom, the jump happens while it
// covers the screen, then it leaves through the top. Decorative (aria-hidden); the jump itself moves
// focus to the target section. With reduced motion the jump is instant and no curtain is shown.
let runner = null;

/** Cover the screen, run `jump()` while covered, uncover. Resolves when done. */
export function playCurtain(label, jump) {
  if (!runner || !motionOk()) {
    jump();
    return Promise.resolve();
  }
  return runner(label, jump);
}

export default function Curtain() {
  const ref = useRef(null);
  const [label, setLabel] = useState("");
  useEffect(() => {
    runner = (text, jump) =>
      new Promise((resolve) => {
        setLabel(text);
        const el = ref.current;
        gsap
          .timeline({ onComplete: resolve })
          .set(el, { yPercent: 100, autoAlpha: 1, borderRadius: "50% 50% 0 0 / 12vh 12vh 0 0" })
          .to(el, { yPercent: 0, borderRadius: "0% 0% 0 0 / 0vh 0vh 0 0", duration: 0.45, ease: "power3.inOut" })
          .from(el.firstChild, { yPercent: 60, autoAlpha: 0, duration: 0.3, ease: "power2.out" }, "-=0.2")
          .add(jump)
          .to(el, { yPercent: -100, borderRadius: "0 0 50% 50% / 0 0 12vh 12vh", duration: 0.45, ease: "power3.inOut" }, "+=0.15")
          .set(el, { autoAlpha: 0 });
      });
    return () => {
      runner = null;
    };
  }, []);
  return (
    <div ref={ref} aria-hidden="true" className="invisible fixed inset-0 z-[70] grid place-items-center bg-blaze text-navy opacity-0">
      <p className="font-display-xl flex items-center gap-[0.3em] text-[clamp(2.5rem,9vw,8rem)] leading-none">
        <span className="inline-block size-[0.28em] rounded-full bg-navy" />
        {label}
      </p>
    </div>
  );
}
