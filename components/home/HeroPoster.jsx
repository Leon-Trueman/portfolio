"use client";
import { useEffect, useRef } from "react";
import Image from "next/image";
import { site, modules } from "@/data";
import { tr, format, formatMonth } from "@/lib/i18n";
import { useLang } from "../LangProvider";
import Poster, { PosterHead } from "../layout/Poster";
import Container from "../layout/Container";
import CvModal from "../ui/CvModal";
import StatusDot from "../ui/StatusDot";
import LocalClock from "../ui/LocalClock";
import { gsap, MOTION_OK } from "../motion/gsap";
import { btn, monoLabel } from "../ui/styles";

const HERO_STACK = ["laravel", "php", "mysql"];

// Poster 01 (navy): giant "LEON / TRUEMAN" that shrinks and slides while the next poster rises,
// role, Depok + live GMT+7 clock, availability. Optional photo slot with parallax (site.heroPhoto).
export default function HeroPoster() {
  const { t, lang } = useLang();
  const chapter = t.chapters.find((c) => c.id === "intro");
  const nameRef = useRef(null);
  const photoRef = useRef(null);
  const photo = site.heroPhoto;

  const ready = site.availableFrom ? format(t.hero.from, { date: formatMonth(site.availableFrom, lang) }) : t.hero.immediately;
  const status = `${tr(site.availability.short, lang)} · ${ready}`;
  const stack = HERO_STACK.map((id) => modules.find((m) => m.id === id).label).join(" · ");
  const specs = [
    { label: t.spec.stack, value: stack },
    { label: t.spec.mode, value: t.workMode },
  ];

  useEffect(() => {
    const mm = gsap.matchMedia();
    mm.add(MOTION_OK, () => {
      const st = { trigger: `#${chapter.id}`, start: "top 64px", end: "bottom top", scrub: true };
      gsap.to(nameRef.current, { scale: 0.56, xPercent: 6, yPercent: 34, ease: "none", transformOrigin: "0% 100%", scrollTrigger: st });
      if (photoRef.current) gsap.to(photoRef.current, { yPercent: -14, ease: "none", scrollTrigger: st });
    });
    return () => mm.revert();
  }, [chapter.id]);

  return (
    <Poster id={chapter.id} theme="navy" bare minH="min-h-[calc(100svh-var(--topbar-h))]" innerClassName="overflow-clip">
        {photo && (
          <div ref={photoRef} className="pointer-events-none absolute inset-y-0 right-0 hidden w-[42%] md:block">
            <Image
              src={photo.src}
              width={photo.width}
              height={photo.height}
              alt={tr(photo.alt, lang)}
              priority
              sizes="42vw"
              className="h-full w-full object-cover object-top"
            />
          </div>
        )}
        <Container className="@container relative flex min-h-[calc(100svh-var(--topbar-h))] flex-col pt-6 pb-10 lg:pt-8 lg:pb-12">
          <PosterHead id={chapter.id} number={chapter.number} title={chapter.title} theme="navy" specs={specs} Title="p" hideTitle />

          <h1 ref={nameRef} className="font-poster mt-8 text-poster-xl will-change-transform lg:mt-10">
            <span aria-hidden="true" className="block text-text">{site.posterName[0]}</span>
            <span aria-hidden="true" className="block text-graphic">{site.posterName[1]}</span>
            <span className="sr-only">{`${site.name}, ${t.role}`}</span>
          </h1>
          <p aria-hidden="true" className={`${monoLabel} mt-5`}>{site.name}</p>

          <div className="mt-auto grid grid-cols-4 gap-x-4 gap-y-8 pt-10 md:grid-cols-6 md:gap-x-6 lg:grid-cols-12">
            <div className="col-span-4 md:col-span-6 lg:col-span-7">
              <p className="max-w-[36rem] text-2xl font-bold text-balance">{t.headline}</p>
              <p className="mt-4 max-w-[38rem] text-muted">{t.intro}</p>
              <div className="mt-7 flex flex-wrap gap-3">
                <a href="#work" className={btn.primary}>{t.cta.work}</a>
                <CvModal />
              </div>
            </div>
            <dl className="col-span-4 grid content-end gap-px self-end border-2 border-line-strong bg-line-strong md:col-span-6 lg:col-span-4 lg:col-start-9">
              <div className="bg-bg p-4">
                <dt className={monoLabel}>{t.spec.role}</dt>
                <dd className="mt-1 text-xl font-bold">{t.role}</dd>
              </div>
              <div className="bg-bg p-4">
                <dt className={monoLabel}>
                  {t.spec.base} · {t.hero.localTime}
                </dt>
                <dd className="mt-1 flex flex-wrap items-baseline gap-x-3 text-xl font-bold">
                  {site.city}
                  <span className="font-mono text-base font-medium">
                    <LocalClock timeZone={site.timeZone} /> {site.utcOffset}
                  </span>
                </dd>
              </div>
              <div className="bg-bg p-4">
                <dt className={monoLabel}>{t.spec.status}</dt>
                <dd className="mt-1 flex items-center gap-2.5 text-xl font-bold">
                  <StatusDot tone="graphic" />
                  {status}
                </dd>
              </div>
            </dl>
          </div>
        </Container>
    </Poster>
  );
}
