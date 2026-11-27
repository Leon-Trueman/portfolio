"use client";
import { site } from "@/data";
import { useLang } from "./LangProvider";
import Container from "./layout/Container";

const linkClass = "no-underline hover:text-text";

export default function Footer() {
  const { t } = useLang();
  return (
    <footer className="border-t border-line">
      <Container className="flex flex-wrap justify-between gap-4 pt-7 pb-10 text-sm text-muted">
        <span>
          © <span className="font-mono">{new Date().getFullYear()}</span> {site.name},{" "}
          <span className="font-mono">{t.footer}</span>
        </span>
        <span className="flex gap-[18px]">
          <a className={linkClass} href={site.github} target="_blank" rel="noopener noreferrer">GitHub</a>
          <a className={linkClass} href={site.linkedin} target="_blank" rel="noopener noreferrer">LinkedIn</a>
          <a className={linkClass} href={`mailto:${site.email}`}>Email</a>
        </span>
      </Container>
    </footer>
  );
}
