"use client";
import Container from "@/components/layout/Container";
import { useLang } from "@/components/LangProvider";
import { btn } from "@/components/ui/styles";

export default function NotFound() {
  const { t } = useLang();
  return (
    <Container className="py-24 lg:py-32">
      <p className="font-mono text-sm text-accent">404</p>
      <h1 className="mt-4 text-4xl font-bold text-balance">{t.notFound.title}</h1>
      <p className="mt-4 text-lg text-muted">{t.notFound.text}</p>
      <a href="/" className={`${btn.primary} mt-10`}>{t.notFound.home}</a>
    </Container>
  );
}
