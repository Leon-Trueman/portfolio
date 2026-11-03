"use client";
import Link from "next/link";
import { profile } from "@/data/profile";
import { useLang } from "./LangProvider";

export default function ContactBand() {
  const { t } = useLang();
  return (
    <section className="band">
      <div className="wrap">
        <div>
          <h2>{t.band.title}</h2>
          <p>{t.band.text}</p>
        </div>
        <div className="actions">
          <a className="btn" href={`mailto:${profile.email}`}>{t.cta.email}</a>
          <Link className="btn secondary" href="/contact">{t.cta.allContact}</Link>
        </div>
      </div>
    </section>
  );
}
