"use client";
import { useEffect, useRef, useState } from "react";
import { useLang } from "../LangProvider";
import { btn } from "./styles";

export default function CopyButton({ text, label, className = btn.small }) {
  const { t } = useLang();
  const [state, setState] = useState(null);
  const timer = useRef(null);
  useEffect(() => () => clearTimeout(timer.current), []);

  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setState("ok");
    } catch {
      setState("fail");
    }
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setState(null), 1600);
  }

  return (
    <button type="button" className={className} onClick={copy}>
      <span aria-live="polite">{state === "ok" ? t.contact.copied : state === "fail" ? t.contact.copyFail : t.contact.copy}</span>
      <span className="sr-only">: {label || text}</span>
    </button>
  );
}
