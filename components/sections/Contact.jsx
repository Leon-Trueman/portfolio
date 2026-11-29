"use client";
import { useEffect, useRef, useState } from "react";
import { site } from "@/data";
import { format } from "@/lib/i18n";
import { useLang } from "../LangProvider";
import Portrait from "../ui/Portrait";
import RoundButton from "../ui/RoundButton";
import LocalClock from "../ui/LocalClock";
import CvModal from "../ui/CvModal";
import Signature from "./Signature";
import { cvHref, cvDownloadName } from "@/lib/cv";
import { useEmailLink } from "../ui/useEmailLink";
import { Scramble, SplitReveal } from "../motion/Type";
import { btn, monoLabel } from "../ui/styles";

// Email in giant type; a click copies it (feedback announced politely).
function EmailCopy() {
  const { t } = useLang();
  const [state, setState] = useState(null);
  const timer = useRef(null);
  useEffect(() => () => clearTimeout(timer.current), []);
  async function copy() {
    try {
      await navigator.clipboard.writeText(site.email);
      setState("ok");
    } catch {
      setState("fail");
    }
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setState(null), 1800);
  }
  return (
    <div>
      <button
        type="button"
        onClick={copy}
        aria-label={format(t.contact.copyLabel, { email: site.email })}
        className="group/mail vf block max-w-full cursor-pointer text-left text-email break-all tracking-[-0.04em] text-text transition-[--wght,color] duration-300 [--wght:500] hover:text-graphic hover:[--wght:800] focus-visible:[--wght:800] sm:break-normal"
      >
        {site.email}
      </button>
      <p className="mt-3 font-mono text-xs uppercase tracking-[0.12em] text-muted" aria-live="polite">
        {state === "ok" ? <span className="text-text">● {t.contact.copied}</span> : state === "fail" ? t.contact.copyFail : t.contact.emailHint}
      </p>
    </div>
  );
}

// 08 Contact (navy, curved top edge): avatar + "Let's work together", the big magnetic orange circle
// (Gmail compose on desktop, mailto: on phones/tablets), the email in giant type (click = copy), links, local
// clock and the signature.
export default function Contact() {
  const { t } = useLang();
  const c = t.contact;
  const emailLink = useEmailLink(site.email, c.subject);
  const chapter = t.chapters.find((x) => x.id === "contact");
  const link = `${btn.primary} text-lg`;
  return (
    <section
      id="contact"
      tabIndex={-1}
      data-theme="navy"
      aria-labelledby="contact-title"
      className="theme-navy relative z-10 -mt-[clamp(3rem,9vw,9rem)] scroll-mt-0 rounded-t-[50%_clamp(3rem,9vw,9rem)] border-t border-line-strong bg-bg px-safe pt-28 pb-16 text-text focus:outline-none sm:pt-40"
    >
      <div className="mx-auto max-w-[1600px]">
        <p className={monoLabel}>
          <Scramble text={`${chapter.number} — ${chapter.title}`} />
        </p>

        <div className="mt-8 grid items-end gap-10 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <div className="flex items-center gap-5">
              <div className="size-20 shrink-0 overflow-hidden rounded-full bg-surface-2 ring-1 ring-line sm:size-28">
                <Portrait crop="avatar" decorative className="h-full w-full" />
              </div>
              <span className="h-px flex-1 bg-line" aria-hidden="true" />
            </div>
            <SplitReveal as="h2" id="contact-title" weight className="font-display-xl mt-8 text-huge leading-[0.88]">
              {c.title}
            </SplitReveal>
            <p className="mt-8 max-w-[46ch] text-lg text-muted">{c.lead}</p>
          </div>
          <div className="flex lg:col-span-4 lg:justify-end">
            <RoundButton size="lg" {...emailLink}>
              {c.getInTouch}
              <span className="sr-only">
                : {format(c.getInTouchLabel, { email: site.email })}
                {emailLink.target ? ` ${t.work.newTab}` : ""}
              </span>
            </RoundButton>
          </div>
        </div>

        <div className="mt-20 border-t border-line pt-8">
          <EmailCopy />
        </div>

        <div className="mt-14 grid gap-10 border-t border-line pt-8 md:grid-cols-12">
          <ul className="flex flex-wrap gap-x-10 gap-y-2 md:col-span-7">
            <li>
              <a className={link} href={site.github} target="_blank" rel="noopener noreferrer">
                {c.github} <span aria-hidden="true">↗</span>
                <span className="sr-only"> {t.work.newTab}</span>
              </a>
            </li>
            <li>
              <a className={link} href={site.linkedin} target="_blank" rel="noopener noreferrer">
                {c.linkedin} <span aria-hidden="true">↗</span>
                <span className="sr-only"> {t.work.newTab}</span>
              </a>
            </li>
            <li>
              <a className={link} href={cvHref} download={cvDownloadName}>
                {c.cv} <span aria-hidden="true">↓</span>
              </a>
            </li>
            <li>
              <CvModal className={link} />
            </li>
          </ul>
          <div className="flex items-end justify-between gap-6 md:col-span-5">
            <p className="font-mono text-xs uppercase tracking-[0.12em] text-muted">
              {c.localTime} · {site.city} · {site.utcOffset}
              <LocalClock timeZone={site.timeZone} className="mt-1 block text-2xl text-text" />
            </p>
            <Signature className="h-24 w-auto max-w-[16rem] sm:h-32" />
          </div>
        </div>
      </div>
    </section>
  );
}
