"use client";

import { useEffect, useState } from "react";

export type CookiePrefs = { essential: true; analytics: boolean; marketing: boolean; savedAt: string };

const KEY = "glp-cookie-consent";

export function readCookiePrefs(): CookiePrefs | null {
  try {
    const raw = window.localStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as CookiePrefs) : null;
  } catch {
    return null;
  }
}

function writeCookiePrefs(analytics: boolean, marketing: boolean) {
  const prefs: CookiePrefs = { essential: true, analytics, marketing, savedAt: new Date().toISOString() };
  try {
    window.localStorage.setItem(KEY, JSON.stringify(prefs));
  } catch {
    /* storage blocked (private mode etc.): preferences apply for this visit only */
  }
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
    color: "#2f6b5a",
    icon: (
      <path d="M12 2 4 5v6c0 5 3.4 9.4 8 11 4.6-1.6 8-6 8-11V5zM9 12l2 2 4-4" />
    ),
  },
  {
    id: "analytics",
    title: "Analytics Cookies",
    desc: "Help us improve by tracking site usage.",
    tint: "#e2ecea",
    color: "#2e5e5e",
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
    <div
      onClick={(e) => e.target === e.currentTarget && onClose()}
      style={{ position: "fixed", inset: 0, zIndex: 120, background: "rgba(13,36,30,.55)", backdropFilter: "blur(6px)", display: "flex", alignItems: "center", justifyContent: "center", padding: "16px", animation: "fadeUp .3s ease both" }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="cookie-title"
        className="cookie-card"
        style={{ position: "relative", width: "100%", maxWidth: "720px", maxHeight: "calc(100vh - 32px)", overflowY: "auto", background: "#fff", borderRadius: "32px", boxShadow: "0 40px 80px -30px rgba(0,0,0,.5)", animation: "popIn .45s ease both", fontFamily: "var(--font-inter), system-ui, sans-serif" }}
      >
        <div className="cookie-body" style={{ padding: "44px 48px 36px" }}>
          <button
            onClick={onClose}
            aria-label="Close cookie settings"
            className="cookie-close"
            style={{ position: "absolute", right: "48px", top: "86px", width: "48px", height: "48px", borderRadius: "50%", border: 0, background: "#efeadf", color: "#5f6862", display: "grid", placeItems: "center", cursor: "pointer" }}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" /></svg>
          </button>
          <h2 id="cookie-title" style={{ margin: 0, fontFamily: "var(--font-outfit), sans-serif", fontWeight: 700, fontSize: "30px", color: "#343b37" }}>Cookie Settings</h2>
          <p style={{ margin: "22px 0 0", fontSize: "19px", color: "#8e968f" }}>Manage your privacy preferences</p>

          <div style={{ display: "flex", flexDirection: "column", gap: "24px", marginTop: "44px" }}>
            {ROWS.map((r) => {
              const required = r.id === "essential";
              const on = required ? true : value[r.id];
              return (
                <div
                  key={r.id}
                  className="cookie-row"
                  style={{ display: "flex", gap: "24px", alignItems: "flex-start", padding: "20px 20px 26px", borderRadius: "28px", border: "1px solid #efeadf", background: !required && on ? "#faf7f1" : "#fff", transition: "background .25s, border-color .25s" }}
                >
                  <span style={{ flex: "none", width: "48px", height: "48px", borderRadius: "14px", background: r.tint, color: r.color, display: "grid", placeItems: "center" }}>
                    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{r.icon}</svg>
                  </span>
                  <div style={{ flex: 1, minWidth: 0, paddingTop: "4px" }}>
                    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "12px" }}>
                      <h3 id={`ck-${r.id}`} style={{ margin: 0, fontSize: "20px", fontWeight: 700, color: "#343b37" }}>{r.title}</h3>
                      {required ? (
                        <span style={{ fontSize: "13px", fontWeight: 800, letterSpacing: ".1em", color: "#d6cfbf" }}>REQUIRED</span>
                      ) : (
                        <button
                          type="button"
                          role="switch"
                          aria-checked={on}
                          aria-labelledby={`ck-${r.id}`}
                          onClick={() => setters[r.id](!on)}
                          className="cookie-switch"
                          style={{ flex: "none", position: "relative", width: "52px", height: "30px", borderRadius: "999px", border: 0, padding: 0, background: on ? "#2f6b5a" : "#e6e0d3", cursor: "pointer", transition: "background .25s" }}
                        >
                          <span style={{ position: "absolute", top: "3px", left: on ? "25px" : "3px", width: "24px", height: "24px", borderRadius: "50%", background: "#fff", boxShadow: "0 2px 6px rgba(52,59,55,.25)", transition: "left .25s cubic-bezier(.65,0,.35,1)" }} />
                        </button>
                      )}
                    </div>
                    <p style={{ margin: "26px 0 0", fontSize: "17px", lineHeight: 1.5, color: "#5f6862" }}>{r.desc}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="cookie-foot" style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "16px 24px", padding: "36px 36px 36px 36px", background: "#faf7f1" }}>
          <button type="button" onClick={() => save(false, false, "Only essential cookies are on.")} className="cookie-link" style={{ border: 0, background: "none", padding: "8px 0", font: "inherit", fontSize: "18px", fontWeight: 700, color: "#5f6862", cursor: "pointer" }}>Reject All</button>
          <button type="button" onClick={() => save(true, true, "All cookies accepted. Thank you!")} className="cookie-link" style={{ border: 0, background: "none", padding: "8px 0", font: "inherit", fontSize: "18px", fontWeight: 700, color: "#2f6b5a", cursor: "pointer" }}>Accept All</button>
          <button type="button" onClick={() => save(analytics, marketing, "Cookie preferences saved.")} className="btn" style={{ marginLeft: "auto", display: "inline-flex", alignItems: "center", gap: "14px", border: 0, borderRadius: "999px", background: "#173f35", color: "#fff", font: "inherit", fontSize: "18px", fontWeight: 700, padding: "18px 36px", cursor: "pointer" }}>
            Save Preferences
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m9 6 6 6-6 6" /></svg>
          </button>
        </div>
      </div>
    </div>
  );
}
