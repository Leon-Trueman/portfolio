"use client";
import { useCallback, useEffect, useRef, useState } from "react";

const FOCUSABLE = 'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])';

// Shared behaviour for the hash-addressed modals (#case-neverbux, #case-thesis):
// - Opened by the trigger → pushState(hash); Close/Esc → history.back() (popstate closes it).
// - Opened by a deep link (hash on load) → Close uses replaceState(#<slotId>) so the visitor stays on the site.
// - popstate/hashchange to any other hash closes it; Forward to the hash reopens it.
// - Native <dialog>: body scroll locked, Tab trapped, scroll position restored, focus back to the trigger.
export function useHashDialog({ hash, slotId }) {
  const [open, setOpen] = useState(false);
  const dialogRef = useRef(null);
  const triggerRef = useRef(null);
  const ownEntry = useRef(false); // true when the hash entry was pushed by us (or by an in-page link)

  const openModal = useCallback(() => {
    if (location.hash !== hash) history.pushState({ modal: slotId }, "", hash);
    ownEntry.current = true;
    setOpen(true);
  }, [hash, slotId]);

  const closeModal = useCallback(() => {
    if (ownEntry.current && location.hash === hash) {
      history.back(); // popstate below closes the dialog
      return;
    }
    ownEntry.current = false;
    history.replaceState(history.state, "", `#${slotId}`);
    setOpen(false);
  }, [hash, slotId]);

  useEffect(() => {
    // Deep link on first load: open, place the slot behind the dialog, close later with replaceState.
    if (location.hash === hash) {
      ownEntry.current = false;
      document.getElementById(slotId)?.scrollIntoView({ block: "start", behavior: "instant" });
      setOpen(true);
    }
    function onHistory() {
      if (location.hash === hash) {
        ownEntry.current = true;
        setOpen(true);
      } else {
        ownEntry.current = false;
        setOpen(false);
      }
    }
    window.addEventListener("popstate", onHistory);
    window.addEventListener("hashchange", onHistory);
    return () => {
      window.removeEventListener("popstate", onHistory);
      window.removeEventListener("hashchange", onHistory);
    };
  }, [hash, slotId]);

  useEffect(() => {
    const d = dialogRef.current;
    if (!d || !open) return;
    const savedY = window.scrollY;
    if (!d.open) d.showModal();
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    function onKey(e) {
      if (e.key !== "Tab") return;
      const items = [...d.querySelectorAll(FOCUSABLE)].filter((el) => el.offsetParent !== null);
      if (!items.length) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      } else if (!d.contains(document.activeElement)) {
        e.preventDefault();
        first.focus();
      }
    }
    d.addEventListener("keydown", onKey);
    return () => {
      d.removeEventListener("keydown", onKey);
      if (d.open) d.close();
      document.body.style.overflow = prevOverflow;
      triggerRef.current?.focus({ preventScroll: true });
      // The native focus restore on close can nudge the page; put it back exactly where it was.
      window.scrollTo({ top: savedY, behavior: "instant" });
    };
  }, [open]);

  return { open, openModal, closeModal, dialogRef, triggerRef };
}
