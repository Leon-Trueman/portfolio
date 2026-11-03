"use client";
import { useState } from "react";
import { profile } from "@/data/profile";
import { useLang } from "../LangProvider";
import CvButton from "../CvButton";
import { MailIcon, PhoneIcon, PinIcon, GithubIcon, LinkedinIcon, WhatsappIcon } from "../Icons";

function CopyButton({ text }) {
  const { t } = useLang();
  const [state, setState] = useState(null);
  async function copy() {
    try { await navigator.clipboard.writeText(text); setState("ok"); } catch { setState("fail"); }
    setTimeout(() => setState(null), 1600);
  }
  return (
    <button type="button" className="small-btn" onClick={copy}>
      {state === "ok" ? t.contact.copied : state === "fail" ? t.contact.copyFail : t.contact.copy}
    </button>
  );
}

export default function ContactView() {
  const { t } = useLang();
  const c = t.contact;
  const [name, setName] = useState("");
  const [company, setCompany] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  function build() {
    if (!name.trim() || !message.trim()) { setError(c.required); return null; }
    setError("");
    return `${c.greeting(name.trim(), company.trim())}\n\n${message.trim()}`;
  }
  function sendEmail() {
    const body = build(); if (!body) return;
    window.location.href = `mailto:${profile.email}?subject=${encodeURIComponent(c.subject(name.trim()))}&body=${encodeURIComponent(body)}`;
  }
  function sendWa() {
    const body = build(); if (!body) return;
    window.open(`https://wa.me/${profile.whatsapp}?text=${encodeURIComponent(body)}`, "_blank", "noopener");
  }

  return (
    <div className="wrap">
      <div className="contact-layout">
        <header className="contact-intro">
          <span className="availability"><span className="dot" />{t.availability}</span>
          <h1>{c.title}</h1>
          <p className="lead">{c.lead}</p>
        </header>

        <div className="contact-card">
          <div className="c-row">
            <MailIcon />
            <a href={`mailto:${profile.email}`}>{profile.email}</a>
            <CopyButton text={profile.email} />
          </div>
          <div className="c-row">
            <PhoneIcon />
            <a href={`https://wa.me/${profile.whatsapp}`} target="_blank" rel="noopener noreferrer">{profile.phone}</a>
            <CopyButton text={profile.phone} />
          </div>
          <div className="c-row">
            <PinIcon />
            <span>{c.locationValue}</span>
          </div>
          <div className="c-buttons">
            <a className="dark-btn" href={`https://wa.me/${profile.whatsapp}`} target="_blank" rel="noopener noreferrer"><WhatsappIcon />WhatsApp</a>
            <a className="dark-btn" href={profile.linkedin} target="_blank" rel="noopener noreferrer"><LinkedinIcon />LinkedIn</a>
            <a className="dark-btn" href={profile.github} target="_blank" rel="noopener noreferrer"><GithubIcon />GitHub</a>
            <CvButton className="dark-btn" />
          </div>
        </div>
      </div>

      <section className="form-section page-bottom">
        <h2>{c.formTitle}</h2>
        <form className="contact-form" onSubmit={(e) => { e.preventDefault(); sendEmail(); }} noValidate>
          <div className="field">
            <label htmlFor="cf-name">{c.name}</label>
            <input id="cf-name" value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" />
          </div>
          <div className="field">
            <label htmlFor="cf-company">{c.company}</label>
            <input id="cf-company" value={company} onChange={(e) => setCompany(e.target.value)} autoComplete="organization" />
          </div>
          <div className="field full">
            <label htmlFor="cf-message">{c.message}</label>
            <textarea id="cf-message" rows={5} value={message} placeholder={c.messagePlaceholder} onChange={(e) => setMessage(e.target.value)} />
          </div>
          {error && <p className="form-error full" role="alert">{error}</p>}
          <div className="actions full">
            <button type="submit" className="btn"><MailIcon />{c.sendEmail}</button>
            <button type="button" className="btn wa" onClick={sendWa}><WhatsappIcon />{c.sendWa}</button>
          </div>
          <p className="muted small full">{c.formNote}</p>
        </form>
      </section>
    </div>
  );
}
