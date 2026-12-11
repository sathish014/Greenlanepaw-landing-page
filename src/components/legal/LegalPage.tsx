/* eslint-disable @next/next/no-img-element -- plain <img> matches the rest of the site */
import Link from "next/link";
import type { ReactNode } from "react";
import CookieSettingsButton from "./CookieSettingsButton";

export type LegalSection = { id: string; title: string; content: ReactNode };

export const COMPANY = {
  brand: "GreenLane Paw",
  email: "hello@greenlanepaw.com",
  phone: "+91 98765 43210",
  address: "GreenLane Paw Care Hub, Indiranagar, Bengaluru, Karnataka, India",
};

export const LEGAL_PAGES = [
  { href: "/privacy-policy", label: "Privacy Policy" },
  { href: "/terms-and-conditions", label: "Terms & Conditions" },
];

/** A detail the business still has to fill in. Rendered highlighted so it is easy to spot. */
export function Fill({ children }: { children: ReactNode }) {
  return <mark className="legal-fill">[{children}]</mark>;
}

const Paw = ({ size, fill, style }: { size: number; fill: string; style?: React.CSSProperties }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill={fill} aria-hidden="true" style={style}>
    <ellipse cx="12" cy="16" rx="5" ry="4.2" />
    <circle cx="5.5" cy="10" r="2.2" />
    <circle cx="9.5" cy="5.8" r="2.2" />
    <circle cx="14.5" cy="5.8" r="2.2" />
    <circle cx="18.5" cy="10" r="2.2" />
  </svg>
);

type Props = {
  path: string;
  eyebrow: string;
  title: ReactNode;
  intro: string;
  updated: string;
  sections: LegalSection[];
};

export default function LegalPage({ path, eyebrow, title, intro, updated, sections }: Props) {
  return (
    <div className="legal" style={{ fontFamily: "var(--font-inter), system-ui, sans-serif", color: "#3f4742", background: "#f6f2e9", minHeight: "100vh" }}>
      {/* Header */}
      <header style={{ background: "#fff", borderBottom: "1px solid #e6e0d3" }}>
        <div style={{ maxWidth: "1200px", margin: "0 auto", padding: "18px 20px", display: "flex", flexWrap: "wrap", alignItems: "center", gap: "16px 28px" }}>
          <Link href="/" aria-label="GreenLane Paw home" style={{ display: "flex" }}>
            <img src="/assets/greenlane-wordmark.png" alt="GreenLane Paw" style={{ display: "block", height: "26px", width: "auto" }} />
          </Link>
          <nav aria-label="Legal" className="main-nav" style={{ display: "flex", flexWrap: "wrap", gap: "4px 24px", fontSize: "15px" }}>
            {LEGAL_PAGES.map((p) => (
              <Link key={p.href} href={p.href} data-label={p.label} aria-current={p.href === path ? "page" : undefined} className={p.href === path ? "nav-link is-active" : "nav-link"}>
                {p.label}
              </Link>
            ))}
          </nav>
          <Link href="/" className="btn" style={{ marginLeft: "auto", display: "inline-flex", alignItems: "center", gap: "8px", background: "#114f3c", color: "#fff", fontWeight: 600, fontSize: "15px", padding: "12px 20px", borderRadius: "999px" }}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M19 12H5M11 18l-6-6 6-6" /></svg>
            Back to Home
          </Link>
        </div>
      </header>

      {/* Hero */}
      <section className="paw-art paw-art--lg" style={{ position: "relative", overflow: "hidden", background: "#114f3c" }}>
        <Paw size={220} fill="#114f3c" style={{ position: "absolute", right: "-40px", top: "-30px", animation: "drift 10s ease-in-out infinite" }} />
        <Paw size={130} fill="#114f3c" style={{ position: "absolute", left: "-30px", bottom: "-40px", animation: "drift 12s 2s ease-in-out infinite" }} />
        <div style={{ position: "relative", maxWidth: "1200px", margin: "0 auto", padding: "64px 20px 72px" }}>
          <div style={{ display: "inline-flex", alignItems: "center", gap: "8px", fontSize: "13px", fontWeight: 700, letterSpacing: ".14em", color: "#a8b9a1", border: "1px solid rgba(168,185,161,.35)", padding: "8px 16px", borderRadius: "999px" }}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 2 4 5v6c0 5 3.4 9.4 8 11 4.6-1.6 8-6 8-11V5z" /></svg>
            {eyebrow}
          </div>
          <h1 style={{ fontFamily: "var(--font-outfit), sans-serif", fontWeight: 800, fontSize: "clamp(36px, 5vw, 60px)", lineHeight: 1.05, letterSpacing: "-.02em", color: "#fff", margin: "20px 0 16px", animation: "fadeUp .7s ease both" }}>{title}</h1>
          <p style={{ maxWidth: "720px", margin: 0, fontSize: "18px", lineHeight: 1.6, color: "#dfe7db", animation: "fadeUp .7s .1s ease both" }}>{intro}</p>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "10px", marginTop: "26px", animation: "fadeUp .7s .2s ease both" }}>
            <span style={{ display: "inline-flex", alignItems: "center", gap: "8px", background: "rgba(255,255,255,.1)", color: "#fff", fontSize: "14px", fontWeight: 600, padding: "8px 14px", borderRadius: "999px" }}>
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="3" /><path d="M8 3v4M16 3v4M3 10h18" /></svg>
              Last updated: {updated}
            </span>
            <span className="paw-duo-pill" style={{ display: "inline-flex", alignItems: "center", gap: "8px", background: "#f7e6dc", color: "#8f4f2f", fontSize: "14px", fontWeight: 600, padding: "8px 14px", borderRadius: "999px" }}>
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 9v4M12 17h.01M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z" /></svg>
              Draft: pending legal review
            </span>
          </div>
        </div>
      </section>

      {/* Body */}
      <main style={{ maxWidth: "1200px", margin: "0 auto", padding: "48px 20px 72px" }}>
        <div className="legal-grid">
          <aside className="legal-toc">
            <div style={{ fontSize: "12px", fontWeight: 700, letterSpacing: ".14em", color: "#114f3c", marginBottom: "12px" }}>ON THIS PAGE</div>
            <ol style={{ listStyle: "none", margin: 0, padding: 0, display: "flex", flexDirection: "column", gap: "2px" }}>
              {sections.map((s, i) => (
                <li key={s.id}>
                  <a href={`#${s.id}`} className="legal-toc-link">
                    <span style={{ fontFamily: "var(--font-outfit), sans-serif", fontWeight: 700, color: "#1f6a52", minWidth: "24px" }}>{String(i + 1).padStart(2, "0")}</span>
                    {s.title}
                  </a>
                </li>
              ))}
            </ol>
          </aside>

          <article className="legal-article" style={{ background: "#fff", border: "1px solid #e6e0d3", borderRadius: "28px", padding: "12px 40px", minWidth: 0 }}>
            {sections.map((s, i) => (
              <section key={s.id} id={s.id} className="legal-section" style={{ padding: "32px 0", borderTop: i ? "1px solid #efeadf" : "none", scrollMarginTop: "24px" }}>
                <h2 style={{ display: "flex", alignItems: "baseline", gap: "14px", margin: "0 0 14px", fontFamily: "var(--font-outfit), sans-serif", fontWeight: 700, fontSize: "24px", color: "#343b37" }}>
                  <span style={{ fontWeight: 800, fontSize: "15px", color: "#1f6a52", background: "#eef2ec", padding: "4px 10px", borderRadius: "999px" }}>{String(i + 1).padStart(2, "0")}</span>
                  {s.title}
                </h2>
                <div className="legal-prose">{s.content}</div>
              </section>
            ))}
          </article>
        </div>

        {/* Contact card */}
        <div className="paw-art" style={{ position: "relative", overflow: "hidden", marginTop: "40px", background: "#114f3c", borderRadius: "28px", padding: "36px", display: "flex", flexWrap: "wrap", alignItems: "center", gap: "24px", color: "#fff" }}>
          <Paw size={150} fill="#114f3c" style={{ position: "absolute", right: "28%", bottom: "-50px", animation: "drift 9s ease-in-out infinite" }} />
          <div style={{ position: "relative", flex: "1 1 360px", minWidth: 0 }}>
            <h2 style={{ margin: "0 0 8px", fontFamily: "var(--font-outfit), sans-serif", fontWeight: 800, fontSize: "28px" }}>Questions about this page?</h2>
            <p style={{ margin: 0, fontSize: "16px", lineHeight: 1.6, color: "#dfe7db" }}>Our team is here to help with anything about your data, your rights or these terms.</p>
          </div>
          <div style={{ position: "relative", display: "flex", flexWrap: "wrap", gap: "12px" }}>
            <a href={`mailto:${COMPANY.email}`} className="btn" style={{ display: "inline-flex", alignItems: "center", gap: "8px", background: "#fff", color: "#114f3c", fontWeight: 700, fontSize: "15px", padding: "14px 22px", borderRadius: "999px" }}>{COMPANY.email}</a>
            <a href={`tel:${COMPANY.phone.replace(/\s/g, "")}`} className="btn" style={{ display: "inline-flex", alignItems: "center", gap: "8px", color: "#fff", fontWeight: 600, fontSize: "15px", padding: "13px 22px", borderRadius: "999px", border: "1.5px solid #a8b9a1" }}>{COMPANY.phone}</a>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer style={{ background: "#fff", borderTop: "1px solid #e6e0d3" }}>
        <div style={{ maxWidth: "1200px", margin: "0 auto", padding: "24px 20px", display: "flex", flexWrap: "wrap", gap: "12px 24px", alignItems: "center", justifyContent: "space-between", fontSize: "14px", color: "#5f6862" }}>
          <span>© 2026 GreenLane Paw. All rights reserved.</span>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "8px 20px" }}>
            {LEGAL_PAGES.map((p) => (
              <Link key={p.href} href={p.href} style={{ color: "#4a524d" }}>{p.label}</Link>
            ))}
            <CookieSettingsButton className="legal-footer-btn" />
          </div>
        </div>
      </footer>
    </div>
  );
}
