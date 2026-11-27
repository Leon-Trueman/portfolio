"use client";
import { useState } from "react";
import { site } from "@/data";
import { tr, format } from "@/lib/i18n";
import { useLang } from "../LangProvider";
import Chapter from "../layout/Chapter";
import Grid from "../layout/Grid";
import CopyButton from "../ui/CopyButton";
import { MailIcon, WhatsappIcon, DownloadIcon } from "../Icons";
import { btn, field, monoLabel } from "../ui/styles";

const linkClass = "break-all text-text no-underline hover:text-accent";

export default function ContactChapter() {
  const { t, lang } = useLang();
  const chapter = t.chapters.find((c) => c.id === "contact");
  const c = t.contact;
  const [name, setName] = useState("");
  const [company, setCompany] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  function build() {
    const n = name.trim();
    const m = message.trim();
    if (!n || !m) {
      setError(c.required);
      return null;
    }
    setError("");
    const co = company.trim();
    const greeting = co ? format(c.greetingWithCompany, { name: n, company: co }) : format(c.greeting, { name: n });
    return `${greeting}\n\n${m}`;
  }
  function sendEmail(e) {
    e.preventDefault();
    const body = build();
    if (!body) return;
    const subject = format(c.subject, { name: name.trim() });
    window.location.href = `mailto:${site.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  }
  function sendWa() {
    const body = build();
    if (!body) return;
    window.open(`https://wa.me/${site.whatsapp}?text=${encodeURIComponent(body)}`, "_blank", "noopener");
  }

  const rows = [
    { label: c.email, value: <a className={linkClass} href={`mailto:${site.email}`}>{site.email}</a>, copy: site.email },
    {
      label: c.phone,
      value: <a className={linkClass} href={`https://wa.me/${site.whatsapp}`} target="_blank" rel="noopener noreferrer">{site.phone}</a>,
      copy: site.phone,
    },
    { label: c.location, value: tr(site.location, lang) },
    { label: c.linkedin, value: <a className={linkClass} href={site.linkedin} target="_blank" rel="noopener noreferrer">{site.name}</a> },
    { label: c.github, value: <a className={linkClass} href={site.github} target="_blank" rel="noopener noreferrer">{site.githubUsername}</a> },
    {
      label: c.cv,
      value: (
        <a className={`${linkClass} inline-flex items-center gap-2 [&_svg]:size-4`} href={site.cvFile} download>
          <DownloadIcon />
          {site.cvFile.split("/").pop()}
        </a>
      ),
    },
  ];

  return (
    <Chapter id={chapter.id} number={chapter.number} title={chapter.title}>
      <Grid className="gap-y-14">
        <div className="col-span-4 md:col-span-6 lg:col-span-5">
          <p className="text-4xl font-bold text-balance">{c.title}</p>
          <p className="mt-4 text-muted">{c.lead}</p>
          <dl className="mt-8 divide-y divide-line border-y border-line">
            {rows.map((r) => (
              <div key={r.label} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-1 py-3 sm:grid-cols-[8.5rem_minmax(0,1fr)_auto]">
                <dt className={`${monoLabel} col-span-2 sm:col-span-1`}>{r.label}</dt>
                <dd className="min-w-0">{r.value}</dd>
                <dd>{r.copy ? <CopyButton text={r.copy} label={r.label} /> : null}</dd>
              </div>
            ))}
          </dl>
        </div>

        <section aria-labelledby="form-title" className="col-span-4 md:col-span-6 lg:col-span-6 lg:col-start-7">
          <h3 id="form-title" className="text-2xl font-bold">{c.formTitle}</h3>
          <form className="mt-6 grid gap-4 sm:grid-cols-2" onSubmit={sendEmail} noValidate>
            <div className="grid gap-1.5">
              <label htmlFor="cf-name" className="text-sm font-medium">{c.name}</label>
              <input id="cf-name" className={field} value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" required aria-invalid={!!error && !name.trim()} />
            </div>
            <div className="grid gap-1.5">
              <label htmlFor="cf-company" className="text-sm font-medium">{c.company}</label>
              <input id="cf-company" className={field} value={company} onChange={(e) => setCompany(e.target.value)} autoComplete="organization" />
            </div>
            <div className="grid gap-1.5 sm:col-span-2">
              <label htmlFor="cf-message" className="text-sm font-medium">{c.message}</label>
              <textarea id="cf-message" rows={6} className={`${field} resize-y`} value={message} placeholder={c.messagePlaceholder} onChange={(e) => setMessage(e.target.value)} required aria-invalid={!!error && !message.trim()} />
            </div>
            {error && (
              <p role="alert" className="text-sm font-medium text-danger sm:col-span-2">{error}</p>
            )}
            <div className="flex flex-wrap gap-3 sm:col-span-2">
              <button type="submit" className={btn.primary}>
                <MailIcon />
                {c.sendEmail}
              </button>
              <button type="button" className={btn.secondary} onClick={sendWa}>
                <WhatsappIcon />
                {c.sendWa}
              </button>
            </div>
            <p className="text-sm text-muted sm:col-span-2">{c.formNote}</p>
          </form>
        </section>
      </Grid>
    </Chapter>
  );
}
