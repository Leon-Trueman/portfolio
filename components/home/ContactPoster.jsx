"use client";
import { useEffect, useRef } from "react";
import { site } from "@/data";
import { tr, format } from "@/lib/i18n";
import { useLang } from "../LangProvider";
import Poster from "../layout/Poster";
import CopyButton from "../ui/CopyButton";
import CvModal from "../ui/CvModal";
import { DownloadIcon, ExternalIcon } from "../Icons";
import { gsap, ScrollTrigger, MOTION_OK } from "../motion/gsap";
import { btn } from "../ui/styles";

// Poster 06 (orange): giant email (mask reveal) + copy, GitHub, LinkedIn, CV.
// Small text and buttons sit on a navy / cream panel: never directly on the orange.
export default function ContactPoster() {
  const { t, lang } = useLang();
  const chapter = t.chapters.find((c) => c.id === "contact");
  const c = t.contact;
  const emailRef = useRef(null);
  const [user, domain] = site.email.split("@");
  const specs = [
    { label: t.spec.base, value: site.city },
    { label: t.spec.status, value: tr(site.availability.short, lang) },
    { label: t.spec.mode, value: t.workMode },
  ];

  useEffect(() => {
    const el = emailRef.current;
    const mm = gsap.matchMedia();
    mm.add(MOTION_OK, () => {
      const lines = [...el.querySelectorAll("[data-mask]")];
      lines.forEach((l) => (l.dataset.mask = "off"));
      const st = ScrollTrigger.create({
        trigger: el,
        start: "top 85%",
        once: true,
        onEnter: () => lines.forEach((l) => (l.dataset.mask = "on")),
      });
      return () => {
        st.kill();
        lines.forEach((l) => (l.dataset.mask = ""));
      };
    });
    return () => mm.revert();
  }, []);

  return (
    <Poster id={chapter.id} number={chapter.number} title={chapter.title} theme="orange" specs={specs}>
      <p className="mt-4 text-3xl font-bold text-balance md:text-4xl">{c.title}</p>

      <a
        ref={emailRef}
        href={`mailto:${site.email}`}
        aria-label={format(c.emailLabel, { email: site.email })}
        className="font-poster mt-12 block w-fit max-w-full text-poster-email normal-case no-underline decoration-4 underline-offset-8 hover:underline lg:mt-16"
      >
        <span data-mask="" className="block overflow-clip pb-[0.06em]">
          <span className="block break-all">{user}</span>
        </span>
        <span data-mask="" className="block overflow-clip pb-[0.06em]" style={{ "--mask-delay": "90ms" }}>
          <span className="block break-all">@{domain}</span>
        </span>
      </a>

      <div className="mt-12 grid gap-4 lg:mt-16 lg:grid-cols-12 lg:gap-6">
        <div className="theme-navy flex flex-col justify-between gap-5 border-2 border-line-strong bg-bg p-5 text-text lg:col-span-5">
          <p className="max-w-[34rem]">{c.lead}</p>
          <div className="flex flex-wrap items-center gap-3">
            <CopyButton text={site.email} label={c.email} className={btn.primary} />
          </div>
        </div>
        <div className="theme-cream grid grid-cols-1 gap-px border-2 border-line-strong bg-line-strong sm:grid-cols-2 lg:col-span-7">
          <a className="flex items-center justify-between gap-3 bg-bg p-5 text-lg font-bold text-text no-underline hover:bg-surface-2 [&_svg]:size-5" href={site.github} target="_blank" rel="noopener noreferrer">
            {c.github}
            <ExternalIcon />
          </a>
          <a className="flex items-center justify-between gap-3 bg-bg p-5 text-lg font-bold text-text no-underline hover:bg-surface-2 [&_svg]:size-5" href={site.linkedin} target="_blank" rel="noopener noreferrer">
            {c.linkedin}
            <ExternalIcon />
          </a>
          <a className="flex items-center justify-between gap-3 bg-bg p-5 text-lg font-bold text-text no-underline hover:bg-surface-2 [&_svg]:size-5" href={site.cvFile} download>
            {c.cv}
            <DownloadIcon />
          </a>
          <CvModal className="flex cursor-pointer items-center justify-between gap-3 bg-bg p-5 text-left text-lg font-bold text-text hover:bg-surface-2 [&_svg]:order-last [&_svg]:size-5" />
        </div>
      </div>
    </Poster>
  );
}
