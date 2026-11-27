"use client";
import { useEffect, useState } from "react";
import Container from "./Container";
import Grid from "./Grid";

// Columns 5–6 only exist from tablet up, 7–12 only on desktop.
const columnVisibility = (i) => (i < 4 ? "" : i < 6 ? "hidden md:block" : "hidden lg:block");

function Overlay() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    function onKey(e) {
      if (e.key !== "g" && e.key !== "G") return;
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const el = e.target;
      if (el instanceof HTMLElement && (el.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName))) return;
      setVisible((v) => !v);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  if (!visible) return null;
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-50">
      <Container className="h-full">
        <Grid className="h-full">
          {Array.from({ length: 12 }, (_, i) => (
            <div key={i} className={`h-full border-x border-line bg-accent-soft/40 ${columnVisibility(i)}`} />
          ))}
        </Grid>
      </Container>
    </div>
  );
}

// Development-only grid overlay, toggled with the G key. Never rendered in production.
export default function GridOverlay() {
  if (process.env.NODE_ENV !== "development") return null;
  return <Overlay />;
}
