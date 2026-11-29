"use client";
import { site } from "@/data";
import { useLang } from "./LangProvider";

const linkClass = "underline decoration-line underline-offset-4 hover:text-text hover:decoration-current";

// Static footer (no motion), continuing the navy contact section.
export default function Footer() {
  const { t } = useLang();
  return (
    <footer data-theme="navy" className="theme-navy relative bg-bg px-safe text-muted">
      <div className="mx-auto flex max-w-[1600px] flex-wrap justify-between gap-4 border-t border-line pt-6 pb-10 text-sm">
        <span>
          © <span className="font-mono">{new Date().getFullYear()}</span> {site.name}, <span className="font-mono">{t.footer}</span>
        </span>
        <span className="flex gap-5">
          <a className={linkClass} href="#intro">
            {t.meta.home} ↑
          </a>
        </span>
      </div>
    </footer>
  );
}
