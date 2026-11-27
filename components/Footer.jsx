"use client";
import { profile } from "@/data/profile";
import { useLang } from "./LangProvider";
import Container from "./layout/Container";

export default function Footer() {
  const { t } = useLang();
  return (
    <footer className="border-t border-line">
      <Container className="flex flex-wrap justify-between gap-4 pt-7 pb-10 text-sm text-muted">
        <span>
          © <span className="font-mono">{new Date().getFullYear()}</span> {profile.name},{" "}
          <span className="font-mono">{t.footer}</span>
        </span>
        <span className="flex gap-[18px]">
          <a className="no-underline hover:text-text" href={profile.github} target="_blank" rel="noopener noreferrer">GitHub</a>
          <a className="no-underline hover:text-text" href={profile.linkedin} target="_blank" rel="noopener noreferrer">LinkedIn</a>
          <a className="no-underline hover:text-text" href={`mailto:${profile.email}`}>Email</a>
        </span>
      </Container>
    </footer>
  );
}
