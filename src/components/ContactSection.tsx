"use client";

import Link from "next/link";
import { useState, type ReactNode, type SubmitEvent } from "react";
import type { Dict } from "@/lib/i18n";
import { isEmail, mailtoUrl } from "@/lib/mailto";

export const CONTACT = {
  email: "hello@greenlanepaw.com",
  phone: "+91 81970 17799", // India; also shown in the footer
  phoneBE: "+32 467 85 99 60",
};

const OFFICES = [
  ["BE", "Avenue Eiffel 8, 1300 Wavre, Belgium"],
  ["EE", "Tartu mnt 67/1, 10115 Tallinn, Estonia"],
  ["IN", "No. 66/19, 8th Street, Gopalapuram, Gandhinagar, Vellore - 632 006, Tamil Nadu, India"],
];
const PHONES = [["BE", CONTACT.phoneBE], ["IN", CONTACT.phone]];

const PIN = "M21 10c0 7-9 13-9 13S3 17 3 10a9 9 0 0 1 18 0zM12 13a3 3 0 1 0 0-6 3 3 0 0 0 0 6z";
const MAIL = "M4 4h16a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2zM22 6l-10 7L2 6";
const CALL = "M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z";
const CHAT = "M21 12a8 8 0 0 1-11.6 7.1L4 20.5l1.4-4.9A8 8 0 1 1 21 12zM8.5 11h.01M12 11h.01M15.5 11h.01";

const Icon = ({ d, size = 20 }: { d: string; size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d} /></svg>
);

const REQUIRED = ["name", "email", "message"];

// Contact: company details on the left, message form on the right.
export default function ContactSection({ t, art }: { t: Dict["contact"]; art: ReactNode }) {
  const [bad, setBad] = useState<string[]>([]);
  const [status, setStatus] = useState<"idle" | "opened" | "error">("idle");

  // The site has no mail service yet, so the form opens the visitor's own email app with the message filled in.
  const submit = (e: SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);
    const get = (k: string) => String(data.get(k) ?? "").trim();
    const missing = REQUIRED.filter((k) => !get(k));
    if (get("email") && !isEmail(get("email"))) missing.push("email");
    if (!data.get("consent")) missing.push("consent");
    setBad(missing);
    if (missing.length) {
      setStatus("error");
      (form.elements.namedItem(missing[0]) as HTMLElement | null)?.focus();
      return;
    }
    const details: [string, string][] = [[t.name, get("name")], [t.mail, get("email")], [t.phone, get("phone")], [t.org, get("org")]];
    window.location.href = mailtoUrl(CONTACT.email, `${t.subject} ${get("name")}`, get("message"), details);
    setStatus("opened");
  };

  const field = (name: string) => ({
    name,
    id: `ct-${name}`,
    className: "bk-input",
    "aria-invalid": bad.includes(name) || undefined,
    onInput: () => setBad((b) => b.filter((x) => x !== name)),
  });
  const label = (name: string, text: string) => (
    <label htmlFor={`ct-${name}`} className="bk-label">{text}{REQUIRED.includes(name) && <span className="bk-req" aria-hidden="true"> *</span>}</label>
  );

  return (
    <section id="contact" className="ct">
      {art}
      <div className="ct-grid">
        <div className="ct-info">
          <div className="paw-duo-pill ct-eyebrow"><span></span>{t.eyebrow}</div>
          <h2>{t.h[0]} <span>{t.h[1]}</span></h2>
          <p>{t.p}</p>
          <p>{t.p2}</p>
          <div className="ct-cards">
            {OFFICES.map(([cc, address], i) => (
              <div key={cc} className="lift ct-card">
                <span className="ct-ic"><Icon d={PIN} /><span className="ct-cc">{cc}</span></span>
                <div><h3>{t.offices[i]}</h3><address>{address}</address></div>
              </div>
            ))}
            <a href={`mailto:${CONTACT.email}`} className="lift ct-card ct-card--dark">
              <span className="ct-ic"><Icon d={MAIL} /></span>
              <div><h3>{t.email}</h3><span className="ct-value">{CONTACT.email}</span></div>
            </a>
            <div className="lift ct-card">
              <span className="ct-ic"><Icon d={CALL} /></span>
              <div><h3>{t.call}</h3>{PHONES.map(([cc, tel]) => (<a key={cc} href={`tel:${tel.replace(/[^\d+]/g, "")}`} className="ct-value"><span>{cc}</span>{tel}</a>))}</div>
            </div>
          </div>
        </div>

        <form className="ct-form" onSubmit={submit} noValidate>
          <h3><span className="ct-ic"><Icon d={CHAT} /></span>{t.form}</h3>
          <div className="bk-full">{label("name", t.name)}<input {...field("name")} maxLength={120} autoComplete="name" required /></div>
          <div className="bk-full">{label("email", t.mail)}<input {...field("email")} type="email" maxLength={254} autoComplete="email" required /></div>
          <div>{label("phone", t.phone)}<input {...field("phone")} type="tel" maxLength={40} autoComplete="tel" /></div>
          <div>{label("org", t.org)}<input {...field("org")} maxLength={160} autoComplete="organization" /></div>
          <div className="bk-full ct-grow">{label("message", t.help)}<textarea {...field("message")} className="bk-input bk-textarea" rows={4} maxLength={1200} placeholder={t.helpPh} required /></div>
          <p className="bk-full ct-warn"><Icon size={16} d="M12 9v4M12 17h.01M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z" />{t.warning}</p>
          <label className="bk-full ct-consent"><input type="checkbox" name="consent" aria-invalid={bad.includes("consent") || undefined} onChange={() => setBad((b) => b.filter((x) => x !== "consent"))} /><span>{t.consent[0]} <Link href="/privacy-policy" target="_blank" rel="noopener">{t.consent[1]}</Link> {t.consent[2]}</span></label>
          <button type="submit" className="btn bk-submit bk-full">{t.submit} <Icon size={16} d="M5 12h14M13 6l6 6-6 6" /></button>
          <div className="bk-full ct-status" role="status">
            {status === "opened" && <p className="is-ok">{t.opened} <a href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a></p>}
            {status === "error" && bad.length > 0 && <p className="is-err">{t.error}</p>}
          </div>
        </form>
      </div>
    </section>
  );
}
