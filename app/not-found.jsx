"use client";
import { useLang } from "@/components/LangProvider";
import { btn } from "@/components/ui/styles";

export default function NotFound() {
  const { t } = useLang();
  return (
    <div data-theme="navy" className="theme-navy flex min-h-svh flex-col justify-center bg-bg px-safe py-28 text-text">
      <p className="fill-wipe font-display-xl text-giant text-graphic [--fill-color:var(--color-blaze)] [--outline:var(--color-blaze)]" aria-hidden="true">
        404
      </p>
      <h1 className="vf mt-6 text-4xl text-balance [--wght:750]">{t.notFound.title}</h1>
      <p className="mt-4 text-lg text-muted">{t.notFound.text}</p>
      <div className="mt-8">
        <a href="/" className={btn.primary}>
          {t.notFound.home} <span aria-hidden="true">→</span>
        </a>
      </div>
    </div>
  );
}
