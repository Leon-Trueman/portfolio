"use client";
import { useEffect, useState } from "react";

// Live local clock (HH:MM:SS) for a time zone. Empty placeholder on the server, so no hydration mismatch.
// Not announced to screen readers on every tick (no aria-live).
export default function LocalClock({ timeZone, className = "" }) {
  const [now, setNow] = useState(null);
  useEffect(() => {
    const tick = () => setNow(new Date());
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);
  const fmt = (opts) => new Intl.DateTimeFormat("en-GB", { timeZone, hour12: false, ...opts }).format(now);
  return (
    <time
      dateTime={now ? now.toISOString() : undefined}
      className={`inline-block font-mono tabular-nums ${className}`}
      suppressHydrationWarning
    >
      {now ? fmt({ hour: "2-digit", minute: "2-digit", second: "2-digit" }) : "--:--:--"}
    </time>
  );
}
