"use client";
import { useEffect, useState } from "react";

// Phones / tablets (coarse pointer or narrow screen) → mailto: (opens the Gmail / mail app).
const MOBILE = "(pointer: coarse), (max-width: 767px)";

/**
 * Email link props for an anchor. Desktop: Gmail compose in a new tab; mobile/tablet: mailto:.
 * Server render (and no JS) = mailto:, which always works; the desktop switch happens after hydration.
 * @returns {{ href: string, target?: string, rel?: string }}
 */
export function useEmailLink(email, subject) {
  const mailto = `mailto:${email}?subject=${encodeURIComponent(subject)}`;
  const [desktop, setDesktop] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia(MOBILE);
    const update = () => setDesktop(!mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);
  if (!desktop) return { href: mailto };
  const gmail = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(email)}&su=${encodeURIComponent(subject)}`;
  return { href: gmail, target: "_blank", rel: "noopener noreferrer" };
}
