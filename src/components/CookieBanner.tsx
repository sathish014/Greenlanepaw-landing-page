"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import CookieSettings, { COOKIE_EVENT, readCookiePrefs, writeCookiePrefs } from "@/components/CookieSettings";

// First-visit cookie notice. Shows until the visitor accepts, rejects or saves their own choice
// (stored by CookieSettings in localStorage), then never again on this browser.
export default function CookieBanner() {
  const [show, setShow] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const [custom, setCustom] = useState(false);

  useEffect(() => {
    // Wait a moment after load so the banner slides in instead of flashing with the page.
    const t = window.setTimeout(() => {
      if (!readCookiePrefs()) setShow(true);
    }, 900);
    const onSaved = () => setLeaving(true);
    window.addEventListener(COOKIE_EVENT, onSaved);
    return () => {
      clearTimeout(t);
      window.removeEventListener(COOKIE_EVENT, onSaved);
    };
  }, []);

  if (!show) return null;

  return (
    <>
      {!custom && (
        <section
          className={leaving ? "ck-banner is-leaving" : "ck-banner"}
          role="region"
          aria-label="Cookie consent"
          onAnimationEnd={() => leaving && setShow(false)}
        >
          <div className="ck-art" aria-hidden="true">
            <svg viewBox="0 0 64 64" width="56" height="56">
              <path d="M32 6a26 26 0 1 0 26 27 7 7 0 0 1-8-7 7 7 0 0 1-7-8 7 7 0 0 1-6-9z" fill="#e0a868" />
              <path d="M32 6a26 26 0 1 0 26 27 7 7 0 0 1-8-7 7 7 0 0 1-7-8 7 7 0 0 1-6-9z" fill="none" stroke="#b9773a" strokeWidth="2.5" />
              <circle cx="22" cy="24" r="3.6" fill="#6b3f1f" />
              <circle cx="36" cy="38" r="3.2" fill="#6b3f1f" />
              <circle cx="21" cy="42" r="2.6" fill="#6b3f1f" />
              <circle cx="44" cy="46" r="2.4" fill="#6b3f1f" />
              <circle cx="31" cy="27" r="1.8" fill="#6b3f1f" />
              <ellipse cx="52" cy="13" rx="3" ry="2.4" fill="#114f3c" />
              <circle cx="47.5" cy="8.5" r="1.5" fill="#114f3c" />
              <circle cx="52" cy="6.8" r="1.5" fill="#114f3c" />
              <circle cx="56.5" cy="8.5" r="1.5" fill="#114f3c" />
            </svg>
          </div>
          <div className="ck-text">
            <h2>We use cookies</h2>
            <p>
              Essential cookies keep GreenLane Paw working. With your OK we also use analytics and marketing cookies to
              improve the site and show relevant offers. Read our <Link href="/privacy-policy#cookies">Cookie Policy</Link>.
            </p>
          </div>
          <div className="ck-actions">
            <button type="button" className="ck-btn ck-btn--ghost" onClick={() => setCustom(true)}>Customise</button>
            <button type="button" className="ck-btn ck-btn--outline" onClick={() => writeCookiePrefs(false, false)}>Reject all</button>
            <button type="button" className="ck-btn ck-btn--solid" onClick={() => writeCookiePrefs(true, true)}>Accept all</button>
          </div>
        </section>
      )}
      <CookieSettings open={custom} onClose={() => setCustom(false)} />
    </>
  );
}
