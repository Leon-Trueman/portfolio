"use client";
import Container from "@/components/layout/Container";
import { useLang } from "@/components/LangProvider";
import { btn } from "@/components/ui/styles";

export default function NotFound() {
  const { t } = useLang();
  return (
    <div className="theme-orange bg-bg text-text">
      <Container className="min-h-[70svh] py-20 lg:py-28">
        <p className="font-poster text-poster-lg" aria-hidden="true">404</p>
        <h1 className="mt-6 text-4xl font-bold text-balance">{t.notFound.title}</h1>
        <div className="theme-navy mt-8 inline-flex flex-col gap-5 border-2 border-line-strong bg-bg p-5 text-text">
          <p>{t.notFound.text}</p>
          <a href="/" className={btn.primary}>{t.notFound.home}</a>
        </div>
      </Container>
    </div>
  );
}
