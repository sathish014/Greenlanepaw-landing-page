"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, useTransition, type ReactNode } from "react";
import { LANG_COOKIE, LOCALES, type Locale } from "@/lib/i18n/locales";

const FLAGS: Record<Locale, ReactNode> = {
  en: (
    <>
      <path d="M0 0h60v30H0z" fill="#012169" />
      <path d="M0 0l60 30M60 0L0 30" stroke="#fff" strokeWidth="6" />
      <path d="M0 0l60 30M60 0L0 30" stroke="#C8102E" strokeWidth="2.4" />
      <path d="M30 0v30M0 15h60" stroke="#fff" strokeWidth="10" />
      <path d="M30 0v30M0 15h60" stroke="#C8102E" strokeWidth="6" />
    </>
  ),
  fr: <><path d="M0 0h20v30H0z" fill="#002654" /><path d="M20 0h20v30H20z" fill="#fff" /><path d="M40 0h20v30H40z" fill="#CE1126" /></>,
  nl: <><path d="M0 0h60v10H0z" fill="#AE1C28" /><path d="M0 10h60v10H0z" fill="#fff" /><path d="M0 20h60v10H0z" fill="#21468B" /></>,
  pl: <><path d="M0 0h60v15H0z" fill="#fff" /><path d="M0 15h60v15H0z" fill="#DC143C" /></>,
  es: <><path d="M0 0h60v30H0z" fill="#AA151B" /><path d="M0 7.5h60v15H0z" fill="#F1BF00" /></>,
};

const Flag = ({ code }: { code: Locale }) => (
  <svg className="lang-flag" viewBox="0 0 60 30" preserveAspectRatio="none" aria-hidden="true">{FLAGS[code]}</svg>
);

// Remember the choice so "/" opens this language next time (read by proxy.ts).
function saveLang(code: Locale) {
  const secure = location.protocol === "https:" ? "; secure" : "";
  document.cookie = `${LANG_COOKIE}=${code}; path=/; max-age=31536000; samesite=lax${secure}`;
}

// Language picker: stays in the header bar on every screen size, switches to /<language> and keeps the scroll position.
export default function LangPicker({ lang, label, onOpen }: { lang: Locale; label: string; onOpen?: () => void }) {
  const [open, setOpen] = useState(false);
  const [pending, start] = useTransition();
  const ref = useRef<HTMLDivElement>(null);
  const router = useRouter();
  const current = LOCALES.find((l) => l.code === lang)!;

  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => !ref.current?.contains(e.target as Node) && setOpen(false);
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const toggle = () => {
    if (!open) {
      onOpen?.();
      // Load the other languages while the visitor is choosing, so the switch is quick.
      for (const l of LOCALES) if (l.code !== lang) router.prefetch(`/${l.code}`);
    }
    setOpen(!open);
  };

  const choose = (code: Locale) => {
    setOpen(false);
    saveLang(code);
    if (code !== lang) start(() => router.push(`/${code}`, { scroll: false }));
  };

  return (
    <div ref={ref} className="lang">
      <button type="button" className="lang-btn" aria-expanded={open} aria-label={`${label}: ${current.label}`} style={{ opacity: pending ? 0.6 : 1 }} onClick={toggle}>
        <Flag code={lang} />
        <span>{lang.toUpperCase()}</span>
        <svg className="lang-chev" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6" /></svg>
      </button>
      {open && (
        <ul className="lang-list" aria-label={label}>
          {LOCALES.map((l) => (
            <li key={l.code}>
              <button type="button" className={l.code === lang ? "is-on" : ""} aria-current={l.code === lang ? "true" : undefined} onClick={() => choose(l.code)}>
                <Flag code={l.code} />
                {l.label}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
