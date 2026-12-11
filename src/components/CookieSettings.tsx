"use client";

import { useEffect, useState } from "react";

export type CookiePrefs = { essential: true; analytics: boolean; marketing: boolean; savedAt: string };

const KEY = "glp-cookie-consent";
/** Fired on window whenever cookie choices are saved, so the consent banner can close itself. */
export const COOKIE_EVENT = "glp-cookie-consent";

export function readCookiePrefs(): CookiePrefs | null {
  try {
    const raw = window.localStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as CookiePrefs) : null;
  } catch {
    return null;
  }
}

export function writeCookiePrefs(analytics: boolean, marketing: boolean) {
  const prefs: CookiePrefs = { essential: true, analytics, marketing, savedAt: new Date().toISOString() };
  try {
    window.localStorage.setItem(KEY, JSON.stringify(prefs));
  } catch {
    /* storage blocked (private mode etc.): preferences apply for this visit only */
  }
  window.dispatchEvent(new CustomEvent(COOKIE_EVENT, { detail: prefs }));
  return prefs;
}

type Props = {
  open: boolean;
  onClose: () => void;
  onSaved?: (message: string) => void;
};

const ROWS = [
  {
    id: "essential",
    title: "Essential Cookies",
    desc: "Necessary for the website to function properly.",
    tint: "#dfe7db",
    color: "#114f3c",
    icon: (
      <path d="M12 2 4 5v6c0 5 3.4 9.4 8 11 4.6-1.6 8-6 8-11V5zM9 12l2 2 4-4" />
    ),
  },
  {
    id: "analytics",
    title: "Analytics Cookies",
    desc: "Help us improve by tracking site usage.",
    tint: "#e2ecea",
    color: "#114f3c",
    icon: <path d="M21 12A9 9 0 1 1 12 3v9zM15 3.5A9 9 0 0 1 20.5 9H15z" />,
  },
  {
    id: "marketing",
    title: "Marketing Cookies",
    desc: "Used for personalized advertisements.",
    tint: "#e8ede4",
    color: "#4f6b4a",
    icon: (
      <>
        <circle cx="12" cy="12" r="9" />
        <circle cx="12" cy="12" r="5" />
        <circle cx="12" cy="12" r="1.5" />
      </>
    ),
  },
] as const;

export default function CookieSettings({ open, ...rest }: Props) {
  // Mounting the dialog only while open means saved choices are re-read on every open.
  return open ? <CookieDialog {...rest} /> : null;
}

function CookieDialog({ onClose, onSaved }: Omit<Props, "open">) {
  const [analytics, setAnalytics] = useState(() => readCookiePrefs()?.analytics ?? false);
  const [marketing, setMarketing] = useState(() => readCookiePrefs()?.marketing ?? false);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const save = (a: boolean, m: boolean, message: string) => {
    writeCookiePrefs(a, m);
    onClose();
    onSaved?.(message);
  };

  const value = { analytics, marketing };
  const setters = { analytics: setAnalytics, marketing: setMarketing };

  return (
    <div className="ckd-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div role="dialog" aria-modal="true" aria-labelledby="cookie-title" aria-describedby="cookie-desc" className="ckd">
        <div className="ckd-head">
          <span className="ckd-badge" aria-hidden="true">
            <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 3a9 9 0 1 0 9 9.5 3 3 0 0 1-3-3 3 3 0 0 1-3-3 3 3 0 0 1-3-3.5z" /><path d="M8.5 11.5h.01M12 16h.01M15.5 13.5h.01M9 16.5h.01" /></svg>
          </span>
          <div className="ckd-titles">
            <h2 id="cookie-title">Cookie Settings</h2>
            <p id="cookie-desc">Choose which cookies GreenLane Paw can use. You can change this any time.</p>
          </div>
          <button type="button" onClick={onClose} aria-label="Close cookie settings" className="ckd-close">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" /></svg>
          </button>
        </div>

        <ul className="ckd-list">
          {ROWS.map((r) => {
            const required = r.id === "essential";
            const on = required ? true : value[r.id];
            return (
              <li key={r.id} className={on ? "ckd-row is-on" : "ckd-row"}>
                <span className="ckd-ic" style={{ background: r.tint, color: r.color }} aria-hidden="true">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">{r.icon}</svg>
                </span>
                <div className="ckd-row-text">
                  <h3 id={`ck-${r.id}`}>{r.title}</h3>
                  <p>{r.desc}</p>
                </div>
                {required ? (
                  <span className="ckd-req">Always on</span>
                ) : (
                  <button type="button" role="switch" aria-checked={on} aria-labelledby={`ck-${r.id}`} onClick={() => setters[r.id](!on)} className="ckd-switch">
                    <span />
                  </button>
                )}
              </li>
            );
          })}
        </ul>

        <div className="ckd-foot">
          <button type="button" className="ckd-btn ckd-btn--ghost" onClick={() => save(false, false, "Only essential cookies are on.")}>Reject all</button>
          <button type="button" className="ckd-btn ckd-btn--outline" onClick={() => save(analytics, marketing, "Cookie preferences saved.")}>Save choices</button>
          <button type="button" className="ckd-btn ckd-btn--solid" onClick={() => save(true, true, "All cookies accepted. Thank you!")}>Accept all</button>
        </div>
      </div>
    </div>
  );
}
