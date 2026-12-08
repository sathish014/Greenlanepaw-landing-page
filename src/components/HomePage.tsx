"use client";
/* eslint-disable @next/next/no-img-element -- plain <img> keeps the design's exact sizing */

import { Fragment, useCallback, useEffect, useRef, useState, type SubmitEvent } from "react";
import Link from "next/link";
import CookieSettings from "@/components/CookieSettings";

const SERVICES = [
  "Early Access Waitlist",
  "Pet Consultation (Vet)",
  "Pet Grooming",
  "Pet Trainer",
  "Pet Boarding / Sitting",
  "The Monthly Care Box",
];

// Pre-select the matching service in the booking form from the button that opened it.
function serviceFor(title: string) {
  const t = title.toLowerCase();
  if (t.includes("early access")) return SERVICES[0];
  if (t.includes("consult") || t.includes("vet") || t.includes("pharmacy") || t.includes("profile")) return SERVICES[1];
  if (t.includes("groom")) return SERVICES[2];
  if (t.includes("train")) return SERVICES[3];
  if (t.includes("board") || t.includes("sitting")) return SERVICES[4];
  if (t.includes("care box") || t.includes("shop")) return SERVICES[5];
  return SERVICES[1];
}

function aiReply(question: string) {
  const q = question.toLowerCase();
  if (q.includes("eat") || q.includes("diet") || q.includes("food")) {
    return "Based on Bruno's weight (12.4 kg) and high activity (82%), 280g of balanced adult kibble split into two meals plus omega-3 treats is ideal today.";
  }
  if (q.includes("vaccine") || q.includes("booster")) {
    return "Bruno's Rabies booster is due in 5 days. I've pre-filled his health records so you can book a 10-minute clinic or home visit anytime.";
  }
  if (q.includes("water") || q.includes("hydration")) {
    return "1.2 L is right on target for Bruno's weight and today's 2.4 km walk! Keep fresh water available after his evening play.";
  }
  return "I've checked Bruno's recent vitals (92 bpm, Balanced nutrition, High activity). Everything looks steady. Would you like me to share these notes with a licensed vet?";
}

const NAV: [string, string][] = [
  ["#home", "Home"],
  ["#services", "Services"],
  ["#pawai", "Paw AI"],
  ["#shop", "Pet Shop"],
  ["#how", "How It Works"],
  ["#contact", "Contact"],
];

const LEGAL: [string, string][] = [
  ["/gdpr-compliance", "GDPR Compliance"],
  ["/privacy-policy", "Privacy Policy"],
  ["/terms-and-conditions", "Terms & Conditions"],
];

const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

const week = [40, 52, 46, 70, 82, 60, 92].map((v, i) => ({
  day: days[i],
  h: v + "%",
  c: i === 4 ? "#059669" : "#34d399",
  d: (0.3 + i * 0.1).toFixed(1) + "s",
}));

const wave = Array.from({ length: 36 }, (_, i) => ({
  h: 20 + Math.round(Math.abs(Math.sin(i * 1.7)) * 70) + "%",
  c: i > 22 && i < 27 ? "#a3e635" : i % 3 === 0 ? "#6ee7b7" : "#ffffff",
  dur: (0.8 + (i % 5) * 0.15).toFixed(2) + "s",
  d: ((i % 7) * 0.08).toFixed(2) + "s",
}));

const petData = [
  // Full photo (not a cut-out): shown inside the morphing blob instead of standing on the stage.
  { name: "Cooper, golden retriever in the snow", thumb: "/assets/pet-snow-thumb.jpg", big: "/assets/pet-snow.jpg", alt: "Golden retriever sitting in falling snow", photo: true, h: "100%", mt: "0px", weight: "29.8 kg", act: "88%" },
  { name: "Bruno, golden retriever puppy", thumb: "/assets/b2dd00a3ffd9661872dc06a5c9b594ef.jpg", big: "/assets/42fa370d1b892a249ea5765f332e0976.png", alt: "Golden retriever puppy with an orange collar", h: "420px", mt: "0px", weight: "12.4 kg", act: "82%" },
  { name: "Honey, golden puppy", thumb: "/assets/517603933e3f17e557218b9bb68fb5c6.jpg", big: "/assets/pet-honey.png", alt: "Golden puppy lying down with its tongue out", h: "290px", mt: "130px", weight: "8.6 kg", act: "91%" },
  { name: "Mochi, cream cat", thumb: "/assets/69a586f1f26fd50670f5d768d240e02c.jpg", big: "/assets/pet-mochi.png", alt: "Cream and white cat with amber eyes", h: "330px", mt: "90px", weight: "4.3 kg", act: "64%" },
  { name: "Max and Luna, dog and cat", thumb: "/assets/e357bb91ce1391521d65f25b6cac02b5.jpg", big: "/assets/pet-max-luna.png", alt: "A golden retriever and a grey cat nuzzling", h: "350px", mt: "70px", weight: "28.5 kg", act: "76%" },
];

const T = [
  ["#047857", "#d1fae5"],
  ["#1d4ed8", "#dbeafe"],
  ["#6d28d9", "#ede9fe"],
  ["#b45309", "#fef3c7"],
  ["#be185d", "#fce7f3"],
];

const svcData = [
  ["Pet Consultation", "Online & clinic", "Video calls or clinic visits with licensed vets.", "M6 3v5a5 5 0 0 0 10 0V3M11 13v2a5 5 0 0 0 10 0v-2M19 11a2 2 0 1 0 4 0a2 2 0 1 0-4 0"],
  ["Pet Grooming", "Spa & styling", "Baths, trims and spa days with trusted groomers.", "M6 9a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM6 21a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM20 4 8.1 15.9M14.5 14.5 20 20M8.1 8.1 12 12"],
  ["Pet Trainer", "Obedience & fun", "Reward-based training for great manners.", "M22 10 12 5 2 10l10 5 10-5zM6 12v5c3 3 9 3 12 0v-5"],
  ["Pet Sitting", "In-home care", "Caring sitters who visit or stay at your home.", "M3 10l9-7 9 7v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1zM12 17s-3-1.8-3-3.6a1.6 1.6 0 0 1 3-.9 1.6 1.6 0 0 1 3 .9c0 1.8-3 3.6-3 3.6z"],
  ["Pet Pharmacy", "Pet medicines", "Prescriptions and everyday pet medicines, delivered.", "M10.5 20.5 3.5 13.5a5 5 0 0 1 7-7l7 7a5 5 0 0 1-7 7zM7 10l7 7"],
  ["Paw AI", "AI health assistant", "Ask health questions any time, day or night.", "M12 3l1.8 4.7L18.5 9.5l-4.7 1.8L12 16l-1.8-4.7L5.5 9.5l4.7-1.8zM19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8z"],
  ["Pet Profile", "Health records", "Vaccines, records and history in one place.", "M3 5h18v14H3zM7 10a2 2 0 1 0 4 0 2 2 0 0 0-4 0M6 16c.5-1.5 2-2.5 3-2.5s2.5 1 3 2.5M14 9h4M14 13h4"],
  ["Pet Boarding", "Resorts & care", "Safe, comfy stays while you are away.", "M3 18V8M3 13h18v5M21 13a3 3 0 0 0-3-3h-7v3M5 10a2 2 0 1 0 4 0 2 2 0 0 0-4 0"],
  ["Pet Travel", "Flights & trips", "Plan pet-friendly flights and holidays.", "M10.5 13.5 3 21M17.8 19.2 16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-.5-.1-.9.1-1.1.5l-.3.5c-.2.5-.1 1 .3 1.3L9 12l-2 3H4l-1 1 3 2 2 3 1-1v-3l3-2 3.5 5.3c.3.4.8.5 1.3.3l.5-.2c.4-.3.6-.7.5-1.2z"],
  ["Pet Memorial", "Dignified farewell", "Gentle, respectful farewell services.", "M12 21s-8-5.2-8-11a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 10c0 5.8-8 11-8 11z"],
  ["Pet Cab", "Sanitized rides", "Clean, pet-safe rides to the vet and beyond.", "M5 17h14M5 17a2 2 0 1 0 4 0 2 2 0 0 0-4 0M15 17a2 2 0 1 0 4 0 2 2 0 0 0-4 0M3 17v-5l2-5h14l2 5v5M3 12h18"],
  ["Pet Food Delivery", "Meals & treats", "Fresh meals and treats at your door.", "M3 7h11v9H3zM14 10h4l3 3v3h-7M5 18a2 2 0 1 0 4 0 2 2 0 0 0-4 0M15 18a2 2 0 1 0 4 0 2 2 0 0 0-4 0"],
  ["Pet Photography", "Capture moments", "Professional photo shoots of your best friend.", "M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2zM8 13a4 4 0 1 0 8 0 4 4 0 0 0-8 0"],
  ["Pet Wellness", "Preventive care", "Check-ups and preventive care plans.", "M22 12h-4l-3 9L9 3l-3 9H2"],
  ["Pet Walker", "Daily walks", "Daily walks with verified, caring walkers.", "M11 4a2 2 0 1 0 4 0 2 2 0 0 0-4 0M8 21l3-6 3 2v4M7 12l3-4 4 1 3 3M17 12l3 9"],
];

const svcAll = svcData.map((d, i) => ({
  name: d[0],
  sub: d[1],
  desc: d[2],
  icon: d[3],
  num: String(i + 1).padStart(2, "0"),
  color: T[i % 5][0],
  tint: T[i % 5][1],
  delay: ((i % 5) * 0.06).toFixed(2) + "s",
}));

export default function HomePage() {
  const [sel, setSel] = useState(0);
  const [svcOpen, setSvcOpen] = useState(false);
  const [bookOpen, setBookOpen] = useState(false);
  const [booked, setBooked] = useState(false);
  const [bookTitle, setBookTitle] = useState("Book a Visit");
  const [toastMsg, setToastMsg] = useState("");
  const [cookieOpen, setCookieOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const closeCookies = useCallback(() => setCookieOpen(false), []);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [reminded, setReminded] = useState(false);
  const [chat, setChat] = useState<{ user: boolean; text: string }[]>([]);
  const [typing, setTyping] = useState(false);
  const [chatInput, setChatInput] = useState("");
  const chatRef = useRef<HTMLDivElement>(null);

  const pets = petData.map((p, i) => ({
    ...p,
    on: i === sel,
    border: i === sel ? "3px solid #10b981" : "2px solid #fff",
    shadow: i === sel ? "0 10px 24px -10px rgba(6,95,70,.6)" : "0 8px 20px -12px rgba(17,24,39,.4)",
    scale: i === sel ? "scale(1.06)" : "scale(1)",
    pick: () => setSel(i),
  }));
  const cur = petData[sel];

  const svcShown = svcOpen ? svcAll : svcAll.slice(0, 10);
  const svcLabel = svcOpen ? "Show Less" : "View More Services";
  const svcRot = svcOpen ? "rotate(180deg)" : "none";
  const toggleSvc = () => setSvcOpen((o) => !o);

  const notBooked = !booked;
  const [bkSvc, setBkSvc] = useState(SERVICES[1]);
  const isEarly = bkSvc === SERVICES[0];
  const openModal = (title: string) => {
    setBookTitle(title);
    setBkSvc(serviceFor(title));
    setBookOpen(true);
    setBooked(false);
  };
  const openBook = () => openModal("Book a Visit");
  const openEarly = () => openModal("Get Early Access");
  const closeBook = useCallback(() => {
    setBookOpen(false);
    setBooked(false);
  }, []);
  const submitBook = (e: SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    setBooked(true);
  };
  const [paused, setPaused] = useState(false);
  const pendingReplies = useRef(0);

  // Booking dialog: close on Escape and stop the page behind it from scrolling.
  useEffect(() => {
    if (!bookOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && closeBook();
    window.addEventListener("keydown", onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [bookOpen, closeBook]);

  useEffect(() => () => {
    if (toastTimer.current) clearTimeout(toastTimer.current);
  }, []);

  const toast = (msg: string) => {
    setToastMsg(msg);
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToastMsg(""), 4000);
  };

  const remind = () => {
    setReminded(true);
    toast("Reminder set for Bruno’s vet check tomorrow at 10:30 AM.");
  };

  const ask = (q: string) => {
    const text = q.trim();
    if (!text) return;
    setChat((c) => [...c, { user: true, text }]);
    setTyping(true);
    pendingReplies.current += 1;
    setTimeout(() => {
      setChat((c) => [...c, { user: false, text: aiReply(text) }]);
      pendingReplies.current -= 1;
      if (pendingReplies.current === 0) setTyping(false);
    }, 500);
  };
  const sendChat = (e: SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    ask(chatInput);
    setChatInput("");
  };
  const subscribe = (e: SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    e.currentTarget.reset();
    toast("Subscribed! Welcome to the GreenLane Paw community.");
  };

  useEffect(() => {
    const el = chatRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [chat, typing]);

  return (
<div style={{ fontFamily: "var(--font-inter), system-ui, sans-serif", color: "#374151", background: "#f6fbf8", position: "relative", overflow: "hidden" }}>

{/* Header + Hero (dashboard style) */}
<section id="home" style={{ position: "relative", background: "#ffffff", padding: "28px 20px 56px", overflow: "hidden" }}>
<svg width="46" height="46" viewBox="0 0 24 24" aria-hidden="true" style={{ position: "absolute", left: "8%", top: "120px", animation: "leaf 9s linear infinite" }}><path d="M4 20C4 10 10 4 20 4c0 10-6 16-16 16z" fill="#34d399"></path><path d="M4 20 14 10" stroke="#047857" strokeWidth="1.5"></path></svg>
<svg width="34" height="34" viewBox="0 0 24 24" aria-hidden="true" style={{ position: "absolute", left: "46%", top: "40px", animation: "leaf 11s 2s linear infinite" }}><path d="M4 20C4 10 10 4 20 4c0 10-6 16-16 16z" fill="#6ee7b7"></path><path d="M4 20 14 10" stroke="#047857" strokeWidth="1.5"></path></svg>
<svg width="40" height="40" viewBox="0 0 24 24" aria-hidden="true" style={{ position: "absolute", right: "6%", top: "60px", animation: "leaf 10s 4s linear infinite" }}><path d="M4 20C4 10 10 4 20 4c0 10-6 16-16 16z" fill="#10b981"></path><path d="M4 20 14 10" stroke="#065f46" strokeWidth="1.5"></path></svg>
<div style={{ position: "relative", maxWidth: "1320px", margin: "0 auto", background: "#ffffff", padding: "20px 8px 32px" }}>

<header className="site-header" style={{ position: "relative", zIndex: 50, animation: "fadeUp .6s ease both" }}>
<a href="#home" aria-label="GreenLane Paw home" className="site-logo"><img src="/assets/afd8e2ca540df6c40828f1555ba2bb5f.png" alt="GreenLane Paw" /></a>
<nav aria-label="Main" id="main-nav" className={menuOpen ? "main-nav is-open" : "main-nav"}>
{NAV.map(([href, label]) => (
<a key={href} href={href} data-label={label} onClick={() => setMenuOpen(false)} aria-current={href === "#home" ? "page" : undefined} className={href === "#home" ? "nav-link is-active" : "nav-link"}>{label}</a>
))}
<button type="button" className="btn nav-cta" onClick={() => { setMenuOpen(false); openEarly(); }}>Get Early Access</button>
</nav>
<div className="site-actions">
<a href="tel:+919876543210" className="helpline" aria-label="24/7 Vet Helpline, +91 98765 43210"><span style={{ position: "relative", flex: "none", width: "38px", height: "38px", borderRadius: "50%", background: "#ecfdf5", color: "#059669", display: "grid", placeItems: "center" }}><span style={{ position: "absolute", inset: "0", borderRadius: "50%", animation: "pulse 1.8s infinite" }}></span><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z"></path></svg></span><span className="helpline-text"><span style={{ fontSize: "11px", fontWeight: "600", color: "#6b7280" }}>24/7 Vet Helpline</span><span style={{ fontSize: "14px", fontWeight: "700", color: "#111827" }}>+91 98765 43210</span></span></a>
<button className="btn early-btn" onClick={openEarly}><svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="#fbbf24" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 2l2.2 5.8L20 10l-5.8 2.2L12 18l-2.2-5.8L4 10l5.8-2.2z"></path></svg>Get Early Access</button>
<button type="button" className="menu-btn" aria-label={menuOpen ? "Close menu" : "Open menu"} aria-expanded={menuOpen} aria-controls="main-nav" onClick={() => setMenuOpen((o) => !o)}><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">{menuOpen ? <path d="M6 6l12 12M18 6 6 18"></path> : <path d="M4 7h16M4 12h16M4 17h16"></path>}</svg></button>
</div>
</header>

<div style={{ display: "flex", flexWrap: "wrap", gap: "28px", marginTop: "30px" }}>
{/* Left: headline + pet stage */}
<div style={{ flex: "1 1 520px", minWidth: "0", position: "relative" }}>
<div style={{ display: "inline-flex", alignItems: "center", gap: "8px", margin: "10px 0 0 40px", fontSize: "13px", fontWeight: "700", letterSpacing: ".14em", color: "#047857", animation: "fadeUp .8s .1s ease both" }}><span style={{ width: "8px", height: "8px", borderRadius: "50%", background: "#10b981", animation: "pulse 1.8s infinite" }}></span>AI-POWERED PET CARE</div>
<h1 style={{ fontFamily: "var(--font-outfit), sans-serif", fontWeight: "800", fontSize: "clamp(42px, 5vw, 70px)", lineHeight: "1", letterSpacing: "-.03em", color: "#111827", margin: "14px 0 18px 40px", animation: "fadeUp .8s .15s ease both" }}>Your Pet&apos;s Health,<br /><span style={{ color: "#059669" }}>Smarter with AI.</span></h1>
<p style={{ fontSize: "19px", lineHeight: "1.5", fontWeight: "500", color: "#111827", margin: "0 0 10px 40px", maxWidth: "460px", animation: "fadeUp .8s .3s ease both" }}>A smarter way to manage your pet&apos;s care, all in one connected platform.</p>
<p style={{ fontSize: "15px", lineHeight: "1.6", color: "#6b7280", margin: "0 0 0 40px", maxWidth: "480px", animation: "fadeUp .8s .38s ease both" }}>GreenLane Paw brings pet parents, veterinary professionals and pet-care providers together through intelligent AI assistance, connected pet profiles and convenient access to everyday pet-care services.</p>
<div style={{ display: "flex", flexWrap: "wrap", gap: "12px", margin: "24px 0 0 40px", animation: "fadeUp .8s .45s ease both" }}>
<button className="btn" onClick={openEarly} style={{ display: "inline-flex", alignItems: "center", gap: "8px", background: "#059669", color: "#fff", font: "inherit", fontWeight: "600", fontSize: "15px", padding: "14px 24px", border: "0", borderRadius: "999px", cursor: "pointer" }}>Get Early Access <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"></path></svg></button>
<a href="#services" className="btn" style={{ display: "inline-flex", alignItems: "center", gap: "8px", background: "#fff", color: "#064e3b", fontWeight: "600", fontSize: "15px", padding: "13px 24px", borderRadius: "999px", border: "1.5px solid #a7f3d0" }}>Explore Services</a>
</div>

<div className="pet-stage" style={{ position: "relative", height: "470px", marginTop: "0" }}>
<div style={{ position: "absolute", left: "0", top: "48px", display: "flex", flexDirection: "column", gap: "10px", zIndex: "4", animation: "fadeUp .8s .5s ease both" }}>
{pets.map((p, pi) => (<Fragment key={pi}>
<button aria-label={p.name} aria-pressed={p.on} onClick={p.pick} style={{ position: "relative", width: "70px", height: "70px", padding: "0", borderRadius: "18px", border: p.border, background: "#fff", overflow: "hidden", boxShadow: p.shadow, transform: p.scale, transition: "transform .25s, box-shadow .25s", cursor: "pointer" }}><img src={p.thumb} alt="" style={{ display: "block", width: "100%", height: "100%", objectFit: "cover" }} /></button>
</Fragment>))}
</div>

<div style={{ position: "absolute", left: "50%", top: "52%", width: "420px", height: "420px", margin: "-210px 0 0 -190px", borderRadius: "50%", border: "1.5px solid rgba(16,185,129,.45)", animation: "spin 30s linear infinite" }}>
<span style={{ position: "absolute", top: "50%", left: "-6px", width: "12px", height: "12px", borderRadius: "50%", background: "#34d399", boxShadow: "0 0 12px 4px rgba(52,211,153,.7)" }}></span>
<span style={{ position: "absolute", top: "14%", right: "12%", width: "10px", height: "10px", borderRadius: "50%", background: "#34d399", boxShadow: "0 0 12px 4px rgba(52,211,153,.7)" }}></span>
<span style={{ position: "absolute", bottom: "4%", left: "34%", width: "10px", height: "10px", borderRadius: "50%", background: "#34d399", boxShadow: "0 0 12px 4px rgba(52,211,153,.7)" }}></span>
</div>
<div style={{ position: "absolute", left: "50%", top: "52%", width: "350px", height: "350px", margin: "-175px 0 0 -155px", borderRadius: "50%", border: "2px dashed rgba(16,185,129,.55)", animation: "spin 22s linear infinite reverse" }}></div>
<div style={{ position: "absolute", left: "50%", top: "52%", width: "290px", height: "290px", margin: "-145px 0 0 -125px", borderRadius: "50%", background: "rgba(209,250,229,.75)", animation: "morph 10s ease-in-out infinite" }}></div>

<div style={{ position: "absolute", left: "50%", bottom: "0", width: "440px", marginLeft: "-200px", height: "420px", zIndex: "2" }}>
{pets.map((p, pi) => (<Fragment key={pi}>
{p.on && p.photo && (
<div style={{ position: "absolute", left: "74px", top: "40px", width: "330px", height: "330px", animation: "popIn .7s ease both" }}>
<div style={{ width: "100%", height: "100%", animation: "float 6s ease-in-out infinite" }}>
<div style={{ width: "100%", height: "100%", overflow: "hidden", border: "6px solid #fff", boxSizing: "border-box", boxShadow: "0 30px 50px -24px rgba(6,95,70,.55)", animation: "morph 10s ease-in-out infinite" }}><img src={p.big} alt={p.alt} style={{ display: "block", width: "100%", height: "100%", objectFit: "cover", objectPosition: "6% 0%" }} /></div>
</div>
</div>
)}
{p.on && !p.photo && (<>
<div style={{ position: "absolute", inset: "0", animation: "popIn .7s ease both" }}><img src={p.big} alt={p.alt} style={{ display: "block", width: "100%", height: p.h, marginTop: p.mt, objectFit: "contain", objectPosition: "bottom", filter: "drop-shadow(0 24px 24px rgba(6,95,70,.25))", animation: "float 6s ease-in-out infinite" }} /></div>
</>)}
</Fragment>))}
<div style={{ position: "absolute", left: "8%", right: "8%", top: "10%", height: "3px", borderRadius: "3px", background: "#34d399", boxShadow: "0 0 16px 6px rgba(52,211,153,.55)", animation: "scan 3.2s ease-in-out infinite alternate" }}></div>
</div>

<div style={{ position: "absolute", left: "50%", bottom: "14px", width: "200px", height: "74px", marginLeft: "-80px", zIndex: "3" }}>
<span style={{ position: "absolute", left: "0", top: "0", width: "22px", height: "22px", borderLeft: "3px solid #fff", borderTop: "3px solid #fff", borderRadius: "8px 0 0 0" }}></span>
<span style={{ position: "absolute", right: "0", top: "0", width: "22px", height: "22px", borderRight: "3px solid #fff", borderTop: "3px solid #fff", borderRadius: "0 8px 0 0" }}></span>
<span style={{ position: "absolute", left: "0", bottom: "0", width: "22px", height: "22px", borderLeft: "3px solid #fff", borderBottom: "3px solid #fff", borderRadius: "0 0 0 8px" }}></span>
<span style={{ position: "absolute", right: "0", bottom: "0", width: "22px", height: "22px", borderRight: "3px solid #fff", borderBottom: "3px solid #fff", borderRadius: "0 0 8px 0" }}></span>
<span style={{ position: "absolute", left: "18px", right: "18px", top: "17px", height: "40px", borderRadius: "999px", background: "rgba(6,95,70,.55)", backdropFilter: "blur(6px)", color: "#fff", fontWeight: "600", fontSize: "16px", display: "grid", placeItems: "center", animation: "blinkText 1.4s ease-in-out infinite" }}>Scanning...</span>
</div>

<div style={{ position: "absolute", left: "96px", top: "150px", zIndex: "4", animation: "popIn .8s .9s ease both" }}>
<div style={{ display: "flex", alignItems: "center", gap: "12px", background: "rgba(255,255,255,.88)", backdropFilter: "blur(8px)", border: "1px solid #fff", borderRadius: "18px", padding: "12px 16px", boxShadow: "0 16px 32px -16px rgba(6,95,70,.45)", animation: "float 5s 1.6s ease-in-out infinite" }}>
<span style={{ width: "38px", height: "38px", borderRadius: "12px", background: "#ecfdf5", color: "#059669", display: "grid", placeItems: "center" }}><svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="4" y="4" width="16" height="16" rx="4"></rect><path d="M9 10a3 3 0 0 1 6 0M12 10l1.5-2"></path></svg></span>
<span style={{ display: "flex", flexDirection: "column" }}><span style={{ fontSize: "12px", color: "#6b7280" }}>Healthy weight</span><span style={{ fontFamily: "var(--font-outfit), sans-serif", fontWeight: "700", fontSize: "20px", color: "#111827" }}>{cur.weight}</span></span>
<svg width="56" height="28" viewBox="0 0 56 28" aria-hidden="true"><path d="M2 24 L14 18 L24 21 L36 10 L46 13 L54 3" fill="none" stroke="#10b981" strokeWidth="2.5" strokeLinecap="round" strokeDasharray="300" style={{ animation: "draw 2.4s 1.4s ease-out both" }}></path></svg>
</div>
</div>
<div style={{ position: "absolute", right: "0", top: "230px", zIndex: "4", animation: "popIn .8s 1.2s ease both" }}>
<div style={{ display: "flex", alignItems: "center", gap: "12px", background: "rgba(255,255,255,.88)", backdropFilter: "blur(8px)", border: "1px solid #fff", borderRadius: "18px", padding: "12px 16px", boxShadow: "0 16px 32px -16px rgba(6,95,70,.45)", animation: "float 5.5s 2s ease-in-out infinite" }}>
<span style={{ width: "38px", height: "38px", borderRadius: "12px", background: "#ecfdf5", color: "#059669", display: "grid", placeItems: "center" }}><svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="14" cy="4" r="2"></circle><path d="M8 21l3-6 3 2v4M7 12l3-4 4 1 3 3"></path></svg></span>
<span style={{ display: "flex", flexDirection: "column" }}><span style={{ fontSize: "12px", color: "#6b7280" }}>Activity</span><span style={{ fontFamily: "var(--font-outfit), sans-serif", fontWeight: "700", fontSize: "20px", color: "#111827" }}>{cur.act}</span></span>
<span style={{ display: "flex", alignItems: "flex-end", gap: "3px", height: "24px" }}><span style={{ width: "5px", height: "40%", borderRadius: "2px", background: "#a7f3d0", transformOrigin: "bottom", animation: "eq 1s ease-in-out infinite" }}></span><span style={{ width: "5px", height: "70%", borderRadius: "2px", background: "#34d399", transformOrigin: "bottom", animation: "eq 1s .2s ease-in-out infinite" }}></span><span style={{ width: "5px", height: "100%", borderRadius: "2px", background: "#059669", transformOrigin: "bottom", animation: "eq 1s .4s ease-in-out infinite" }}></span></span>
</div>
</div>
</div>
</div>

{/* Right: dashboard cards */}
<div className="dash" style={{ flex: "1 1 560px", minWidth: "0", display: "grid", gridTemplateColumns: "1.3fr 1fr", gap: "16px", alignContent: "start" }}>
<div className="lift" style={{ background: "#fff", borderRadius: "24px", padding: "20px", boxShadow: "0 12px 30px -20px rgba(17,24,39,.25)", animation: "fadeUp .8s .3s ease both" }}>
<div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "14px" }}><h2 style={{ fontFamily: "var(--font-outfit), sans-serif", fontSize: "20px", fontWeight: "700", color: "#111827", margin: "0" }}>Pet Wellness</h2></div>
<div style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: "10px" }}>
<div style={{ display: "flex", gap: "10px", alignItems: "center", border: "1px solid #f3f4f6", borderRadius: "16px", padding: "12px" }}><span style={{ flex: "none", width: "38px", height: "38px", borderRadius: "12px", background: "#eff6ff", color: "#2563eb", display: "grid", placeItems: "center" }}><svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2s7 8 7 13a7 7 0 0 1-14 0c0-5 7-13 7-13z"></path></svg></span><span><span style={{ display: "block", fontSize: "12px", color: "#6b7280" }}>Water intake</span><span style={{ fontWeight: "700", color: "#111827", fontSize: "15px" }}>1.2 L</span> <span style={{ fontSize: "11px", fontWeight: "600", color: "#047857", background: "#ecfdf5", padding: "2px 7px", borderRadius: "999px" }}>Good</span></span></div>
<div style={{ display: "flex", gap: "10px", alignItems: "center", border: "1px solid #f3f4f6", borderRadius: "16px", padding: "12px" }}><span style={{ flex: "none", width: "38px", height: "38px", borderRadius: "12px", background: "#ecfdf5", color: "#059669", display: "grid", placeItems: "center" }}><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><circle cx="14" cy="4" r="2"></circle><path d="M8 21l3-6 3 2v4M7 12l3-4 4 1 3 3"></path></svg></span><span><span style={{ display: "block", fontSize: "12px", color: "#6b7280" }}>Activity</span><span style={{ fontWeight: "700", color: "#111827", fontSize: "15px" }}>82%</span> <span style={{ fontSize: "11px", fontWeight: "600", color: "#047857", background: "#ecfdf5", padding: "2px 7px", borderRadius: "999px" }}>High</span></span></div>
<div style={{ display: "flex", gap: "10px", alignItems: "center", border: "1px solid #f3f4f6", borderRadius: "16px", padding: "12px" }}><span style={{ flex: "none", width: "38px", height: "38px", borderRadius: "12px", background: "#fffbeb", color: "#d97706", display: "grid", placeItems: "center" }}><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><circle cx="12" cy="12" r="9"></circle><path d="M8 14s1.5 2 4 2 4-2 4-2M9 9h.01M15 9h.01"></path></svg></span><span><span style={{ display: "block", fontSize: "12px", color: "#6b7280" }}>Mood</span><span style={{ fontWeight: "700", color: "#111827", fontSize: "15px" }}>Happy</span></span></div>
<div style={{ display: "flex", gap: "10px", alignItems: "center", border: "1px solid #f3f4f6", borderRadius: "16px", padding: "12px" }}><span style={{ flex: "none", width: "38px", height: "38px", borderRadius: "12px", background: "#ecfdf5", color: "#059669", display: "grid", placeItems: "center" }}><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="M3 11h18l-2 8H5z"></path><path d="M7 11a5 5 0 0 1 10 0"></path></svg></span><span><span style={{ display: "block", fontSize: "12px", color: "#6b7280" }}>Nutrition</span><span style={{ fontWeight: "700", color: "#111827", fontSize: "15px" }}>Balanced</span></span></div>
<div style={{ display: "flex", gap: "10px", alignItems: "center", border: "1px solid #f3f4f6", borderRadius: "16px", padding: "12px" }}><span style={{ flex: "none", width: "38px", height: "38px", borderRadius: "12px", background: "#fce7f3", color: "#be185d", display: "grid", placeItems: "center" }}><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><circle cx="6" cy="6" r="3"></circle><circle cx="6" cy="18" r="3"></circle><path d="M20 4 8.1 15.9M14.5 14.5 20 20M8.1 8.1 12 12"></path></svg></span><span><span style={{ display: "block", fontSize: "12px", color: "#6b7280" }}>Grooming</span><span style={{ fontWeight: "700", color: "#111827", fontSize: "15px" }}>On Track</span></span></div>
<button onClick={() => openModal("24/7 Vet Helpline")} style={{ display: "flex", gap: "10px", alignItems: "center", border: "1px solid #f3f4f6", borderRadius: "16px", padding: "12px", background: "#fff", font: "inherit", textAlign: "left", cursor: "pointer" }}><span style={{ flex: "none", width: "38px", height: "38px", borderRadius: "12px", background: "#ede9fe", color: "#6d28d9", display: "grid", placeItems: "center" }}><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z"></path></svg></span><span><span style={{ display: "block", fontSize: "12px", color: "#6b7280" }}>24/7</span><span style={{ fontWeight: "700", color: "#111827", fontSize: "15px" }}>Vet Helpline</span></span></button>
</div>
</div>

<div className="lift" style={{ background: "#d1fae5", borderRadius: "24px", padding: "20px", display: "flex", flexDirection: "column", animation: "fadeUp .8s .4s ease both" }}>
<div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}><h2 style={{ fontFamily: "var(--font-outfit), sans-serif", fontSize: "20px", fontWeight: "700", color: "#111827", margin: "0" }}>Weekly activity</h2><span style={{ fontSize: "12px", fontWeight: "600", color: "#111827", background: "rgba(255,255,255,.7)", padding: "5px 10px", borderRadius: "999px" }}>Live</span></div>
<div style={{ position: "relative", display: "flex", alignItems: "flex-end", gap: "8px", flex: "1", minHeight: "130px", marginTop: "28px" }}>
<span style={{ position: "absolute", left: "52%", top: "-6px", background: "#064e3b", color: "#fff", fontSize: "12px", fontWeight: "700", padding: "5px 9px", borderRadius: "9px", animation: "float 3s ease-in-out infinite" }}>82%</span>
{week.map((w, wi) => (<Fragment key={wi}>
<div style={{ flex: "1", display: "flex", flexDirection: "column", alignItems: "center", gap: "6px", height: "100%", justifyContent: "flex-end" }}><div style={{ width: "100%", height: w.h, background: w.c, borderRadius: "6px", transformOrigin: "bottom", animation: `grow 1s ${w.d} ease-out both` }}></div><span style={{ fontSize: "10px", color: "#065f46" }}>{w.day}</span></div>
</Fragment>))}
</div>
</div>

<div className="lift" style={{ background: "#065f46", borderRadius: "24px", padding: "20px", color: "#fff", animation: "fadeUp .8s .5s ease both" }}>
<div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}><div><h2 style={{ fontFamily: "var(--font-outfit), sans-serif", fontSize: "20px", fontWeight: "700", margin: "0" }}>Smart Care</h2><div style={{ fontSize: "13px", color: "#a7f3d0", marginTop: "4px" }}>Real-time activity &amp; health insights</div></div><button type="button" onClick={() => setPaused((p) => !p)} aria-pressed={paused} aria-label={paused ? "Resume live insights" : "Pause live insights"} style={{ flex: "none", width: "42px", height: "42px", borderRadius: "50%", border: "0", background: "#fff", color: "#065f46", display: "grid", placeItems: "center", cursor: "pointer" }}><svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">{paused ? <path d="M7 4.5v15a1 1 0 0 0 1.5.9l12-7.5a1 1 0 0 0 0-1.8l-12-7.5A1 1 0 0 0 7 4.5z"></path> : <><rect x="5" y="4" width="5" height="16" rx="1.5"></rect><rect x="14" y="4" width="5" height="16" rx="1.5"></rect></>}</svg></button></div>
<div style={{ display: "flex", alignItems: "center", gap: "3px", height: "64px", margin: "16px 0 12px" }}>
{wave.map((v, vi) => (<Fragment key={vi}>
<span style={{ flex: "1", height: v.h, borderRadius: "2px", background: v.c, animation: `eq ${v.dur} ${v.d} ease-in-out infinite`, animationPlayState: paused ? "paused" : "running" }}></span>
</Fragment>))}
</div>
<div style={{ display: "flex", justifyContent: "space-between", fontSize: "13px", color: "#d1fae5" }}><span>Daily activity</span><span>20:16</span></div>
</div>

<div className="lift" style={{ background: "#fff", borderRadius: "24px", padding: "20px", position: "relative", overflow: "hidden", boxShadow: "0 12px 30px -20px rgba(17,24,39,.25)", animation: "fadeUp .8s .6s ease both" }}>
<h2 style={{ fontFamily: "var(--font-outfit), sans-serif", fontSize: "20px", fontWeight: "700", color: "#111827", margin: "0" }}>Vet Care Tips</h2>
<div style={{ fontSize: "13px", color: "#6b7280", marginTop: "4px" }}>By licensed professionals</div>
<div style={{ position: "relative", marginTop: "14px", borderRadius: "18px", overflow: "hidden", height: "150px" }}><img src="/assets/4b4233473c225f071b7e31d23b16cdc9.jpg" alt="A vet gently examining a white puppy and a tabby kitten" style={{ display: "block", width: "100%", height: "100%", objectFit: "cover", objectPosition: "60% center", animation: "kenburns 14s ease-in-out infinite alternate" }} /></div>
</div>

<div className="lift" style={{ gridColumn: "1 / -1", background: "#fff", borderRadius: "24px", padding: "20px", boxShadow: "0 12px 30px -20px rgba(17,24,39,.25)", animation: "fadeUp .8s .7s ease both" }}>
<div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "8px" }}><h2 style={{ fontFamily: "var(--font-outfit), sans-serif", fontSize: "20px", fontWeight: "700", color: "#111827", margin: "0" }}>Recent Updates</h2></div>
<div style={{ display: "flex", alignItems: "center", gap: "14px", padding: "12px 0", borderBottom: "1px solid #f3f4f6" }}><span style={{ flex: "none", width: "42px", height: "42px", borderRadius: "12px", background: "#ecfdf5", color: "#059669", display: "grid", placeItems: "center" }}><svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><ellipse cx="12" cy="16" rx="5" ry="4.2"></ellipse><circle cx="5.5" cy="10" r="2.2"></circle><circle cx="9.5" cy="5.8" r="2.2"></circle><circle cx="14.5" cy="5.8" r="2.2"></circle><circle cx="18.5" cy="10" r="2.2"></circle></svg></span><span style={{ flex: "1", minWidth: "0" }}><span style={{ display: "block", fontWeight: "600", color: "#111827", fontSize: "15px" }}>Daily walk completed</span><span style={{ fontSize: "13px", color: "#6b7280" }}>30 minutes · 2.4 km</span></span><span style={{ fontSize: "12px", fontWeight: "600", color: "#047857", background: "#d1fae5", padding: "5px 12px", borderRadius: "999px" }}>Completed</span></div>
<div style={{ display: "flex", alignItems: "center", gap: "14px", padding: "12px 0", borderBottom: "1px solid #f3f4f6" }}><span style={{ flex: "none", width: "42px", height: "42px", borderRadius: "12px", background: "#fff7ed", color: "#ea580c", display: "grid", placeItems: "center" }}><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="m18 2 4 4M17 7l3-3M19 9 8.7 19.3a1 1 0 0 1-1.4 0L4.7 16.7a1 1 0 0 1 0-1.4L15 5M9 11l4 4M5 19l-3 3"></path></svg></span><span style={{ flex: "1", minWidth: "0" }}><span style={{ display: "block", fontWeight: "600", color: "#111827", fontSize: "15px" }}>Vaccination due soon</span><span style={{ fontSize: "13px", color: "#6b7280" }}>Rabies booster · 5 days left</span></span><span style={{ fontSize: "12px", fontWeight: "600", color: "#92400e", background: "#fef3c7", padding: "5px 12px", borderRadius: "999px" }}>Due Soon</span></div>
<div style={{ display: "flex", alignItems: "center", gap: "14px", padding: "12px 0 0" }}><span style={{ flex: "none", width: "42px", height: "42px", borderRadius: "12px", background: "#eff6ff", color: "#2563eb", display: "grid", placeItems: "center" }}><svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2s7 8 7 13a7 7 0 0 1-14 0c0-5 7-13 7-13z"></path></svg></span><span style={{ flex: "1", minWidth: "0" }}><span style={{ display: "block", fontWeight: "600", color: "#111827", fontSize: "15px" }}>Water intake on track</span><span style={{ fontSize: "13px", color: "#6b7280" }}>1.2 L today</span></span><span style={{ fontSize: "12px", fontWeight: "600", color: "#047857", background: "#d1fae5", padding: "5px 12px", borderRadius: "999px" }}>On Track</span></div>
</div>
</div>
</div>
</div>
</section>

{/* Services */}
<section id="services" style={{ position: "relative", maxWidth: "1200px", margin: "0 auto", padding: "64px 20px" }}>
<svg width="90" height="90" viewBox="0 0 24 24" fill="#d1fae5" aria-hidden="true" style={{ position: "absolute", right: "-20px", top: "20px", animation: "drift 8s ease-in-out infinite" }}><ellipse cx="12" cy="16" rx="5" ry="4.2"></ellipse><circle cx="5.5" cy="10" r="2.2"></circle><circle cx="9.5" cy="5.8" r="2.2"></circle><circle cx="14.5" cy="5.8" r="2.2"></circle><circle cx="18.5" cy="10" r="2.2"></circle></svg>
<div style={{ textAlign: "center", maxWidth: "640px", margin: "0 auto 40px" }}>
<div style={{ fontSize: "13px", fontWeight: "700", letterSpacing: ".14em", color: "#047857" }}>OUR SERVICES</div>
<h2 style={{ fontFamily: "var(--font-outfit), sans-serif", fontWeight: "800", fontSize: "clamp(30px, 3.6vw, 44px)", lineHeight: "1.1", color: "#111827", margin: "12px 0 14px" }}>Everything Your Pet Needs, <span style={{ color: "#059669" }}>In One App</span></h2>
<p style={{ fontSize: "17px", lineHeight: "1.6", color: "#6b7280", margin: "0" }}>From routine check-ups to grooming days, book trusted local experts and keep every detail of your pet&apos;s care in one place.</p>
</div>
<div className="svc" style={{ display: "grid", gridTemplateColumns: "repeat(5, minmax(0, 1fr))", gap: "18px" }}>
{svcShown.map((v, vi) => (<Fragment key={vi}>
<div className="svc-card" role="button" tabIndex={0} aria-label={v.name}
  onClick={() => (v.name === "Paw AI" ? document.getElementById("pawai")?.scrollIntoView({ behavior: "smooth" }) : openModal(v.name))}
  onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); e.currentTarget.click(); } }}
  style={{ cursor: "pointer", position: "relative", background: "#fff", border: "1px solid #e5e7eb", borderRadius: "24px", padding: "24px 22px 22px", minHeight: "236px", boxSizing: "border-box", display: "flex", flexDirection: "column", overflow: "hidden", transition: "background .35s, border-color .35s, transform .35s, box-shadow .35s", animation: `fadeUp .5s ${v.delay} ease both` }}>
<span className="svc-num" style={{ position: "absolute", right: "18px", top: "10px", fontFamily: "var(--font-outfit), sans-serif", fontWeight: "800", fontSize: "46px", lineHeight: "1", color: "#f3f4f6", transition: "color .35s" }}>{v.num}</span>
<svg className="svc-paw" width="70" height="70" viewBox="0 0 24 24" fill={v.tint} aria-hidden="true" style={{ position: "absolute", right: "-12px", bottom: "-12px", transition: "opacity .35s" }}><ellipse cx="12" cy="16" rx="5" ry="4.2"></ellipse><circle cx="5.5" cy="10" r="2.2"></circle><circle cx="9.5" cy="5.8" r="2.2"></circle><circle cx="14.5" cy="5.8" r="2.2"></circle><circle cx="18.5" cy="10" r="2.2"></circle></svg>
<span className="svc-ic" style={{ position: "relative", width: "58px", height: "58px", borderRadius: "18px", background: v.color, color: "#fff", display: "grid", placeItems: "center", boxShadow: `0 12px 22px -12px ${v.color}`, transition: "transform .35s, background .35s, color .35s" }}><svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={v.icon}></path></svg></span>
<h3 style={{ position: "relative", fontFamily: "var(--font-outfit), sans-serif", fontSize: "19px", fontWeight: "700", color: "#111827", margin: "22px 0 4px", transition: "color .35s" }}>{v.name}</h3>
<div className="svc-sub" style={{ position: "relative", fontSize: "13px", fontWeight: "700", color: v.color, transition: "color .35s" }}>{v.sub}</div>
<p className="svc-desc" style={{ position: "relative", margin: "10px 0 0", fontSize: "14px", lineHeight: "1.5", color: "#6b7280", transition: "color .35s" }}>{v.desc}</p>
</div>
</Fragment>))}
</div>
<div style={{ textAlign: "center", marginTop: "32px" }}><button className="btn" onClick={toggleSvc} aria-expanded={svcOpen} style={{ display: "inline-flex", alignItems: "center", gap: "8px", background: "#059669", color: "#fff", font: "inherit", fontWeight: "600", fontSize: "15px", padding: "14px 26px", border: "0", borderRadius: "999px", cursor: "pointer" }}>{svcLabel} <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true" style={{ transform: svcRot, transition: "transform .3s" }}><path d="m6 9 6 6 6-6"></path></svg></button></div>
</section>

{/* Paw AI */}
<section id="pawai" style={{ position: "relative", background: "#064e3b", overflow: "hidden" }}>
<svg width="220" height="220" viewBox="0 0 24 24" fill="#065f46" aria-hidden="true" style={{ position: "absolute", left: "-40px", bottom: "-30px", animation: "drift 10s ease-in-out infinite" }}><ellipse cx="12" cy="16" rx="5" ry="4.2"></ellipse><circle cx="5.5" cy="10" r="2.2"></circle><circle cx="9.5" cy="5.8" r="2.2"></circle><circle cx="14.5" cy="5.8" r="2.2"></circle><circle cx="18.5" cy="10" r="2.2"></circle></svg>
<svg width="160" height="160" viewBox="0 0 24 24" fill="#065f46" aria-hidden="true" style={{ position: "absolute", right: "-30px", top: "40px", animation: "drift 12s 2s ease-in-out infinite" }}><ellipse cx="12" cy="16" rx="5" ry="4.2"></ellipse><circle cx="5.5" cy="10" r="2.2"></circle><circle cx="9.5" cy="5.8" r="2.2"></circle><circle cx="14.5" cy="5.8" r="2.2"></circle><circle cx="18.5" cy="10" r="2.2"></circle></svg>
<div style={{ position: "relative", maxWidth: "1200px", margin: "0 auto", padding: "88px 20px" }}>
<div style={{ textAlign: "center", maxWidth: "680px", margin: "0 auto 56px" }}>
<div style={{ display: "inline-flex", alignItems: "center", gap: "8px", fontSize: "13px", fontWeight: "700", letterSpacing: ".14em", color: "#6ee7b7", border: "1px solid rgba(110,231,183,.35)", padding: "8px 16px", borderRadius: "999px" }}><svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2l2.2 5.8L20 10l-5.8 2.2L12 18l-2.2-5.8L4 10l5.8-2.2z"></path></svg>MEET PAW AI</div>
<h2 style={{ fontFamily: "var(--font-outfit), sans-serif", fontWeight: "800", fontSize: "clamp(32px, 4vw, 52px)", lineHeight: "1.08", color: "#fff", margin: "18px 0 16px" }}>Ask Anything. <span style={{ color: "#6ee7b7" }}>Get Answers in Seconds.</span></h2>
<p style={{ fontSize: "18px", lineHeight: "1.6", color: "#d1fae5", margin: "0" }}>Paw AI knows your pet&apos;s history, spots changes early and tells you when it&apos;s time to see a vet, any time of day.</p>
</div>

<div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "center", gap: "32px" }}>
<div style={{ flex: "1 1 260px", maxWidth: "330px", display: "flex", flexDirection: "column", gap: "20px" }}>
<div className="lift" style={{ background: "rgba(255,255,255,.06)", border: "1px solid rgba(255,255,255,.12)", borderRadius: "22px", padding: "22px", animation: "fadeUp .8s .2s ease both" }}><span style={{ width: "46px", height: "46px", borderRadius: "14px", background: "#10b981", color: "#fff", display: "grid", placeItems: "center" }}><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M22 12h-4l-3 9L9 3l-3 9H2"></path></svg></span><h3 style={{ fontFamily: "var(--font-outfit), sans-serif", fontSize: "19px", fontWeight: "700", color: "#fff", margin: "16px 0 6px" }}>Smart health tracking</h3><p style={{ margin: "0", fontSize: "15px", lineHeight: "1.55", color: "#a7f3d0" }}>Activity, weight, sleep and meals in one simple timeline.</p></div>
<div className="lift" style={{ background: "rgba(255,255,255,.06)", border: "1px solid rgba(255,255,255,.12)", borderRadius: "22px", padding: "22px", animation: "fadeUp .8s .35s ease both" }}><span style={{ width: "46px", height: "46px", borderRadius: "14px", background: "#10b981", color: "#fff", display: "grid", placeItems: "center" }}><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M15 10l5-3v10l-5-3z"></path><rect x="3" y="6" width="12" height="12" rx="3"></rect></svg></span><h3 style={{ fontFamily: "var(--font-outfit), sans-serif", fontSize: "19px", fontWeight: "700", color: "#fff", margin: "16px 0 6px" }}>Instant vet connect</h3><p style={{ margin: "0", fontSize: "15px", lineHeight: "1.55", color: "#a7f3d0" }}>Share AI health notes with a vet on a video call in minutes.</p></div>
</div>

{/* Phone */}
<div style={{ flex: "0 0 auto", position: "relative", width: "300px", height: "600px" }}>
<span style={{ position: "absolute", left: "50%", top: "50%", width: "420px", height: "420px", margin: "-210px 0 0 -210px", borderRadius: "50%", border: "2px solid rgba(110,231,183,.5)", animation: "ring 3.6s ease-out infinite" }}></span>
<span style={{ position: "absolute", left: "50%", top: "50%", width: "420px", height: "420px", margin: "-210px 0 0 -210px", borderRadius: "50%", border: "2px solid rgba(110,231,183,.5)", animation: "ring 3.6s 1.8s ease-out infinite" }}></span>
<span style={{ position: "absolute", left: "50%", top: "50%", width: "360px", height: "360px", margin: "-180px 0 0 -180px", borderRadius: "50%", background: "#047857", opacity: ".6" }}></span>
<div style={{ position: "relative", width: "300px", height: "600px", borderRadius: "46px", background: "#0b1f19", padding: "10px", boxSizing: "border-box", boxShadow: "0 40px 80px -30px rgba(0,0,0,.6)", animation: "float 7s ease-in-out infinite" }}>
<div style={{ position: "relative", height: "100%", borderRadius: "37px", background: "#f6fbf8", overflow: "hidden", display: "flex", flexDirection: "column" }}>
<div style={{ position: "absolute", left: "50%", top: "10px", width: "90px", height: "24px", marginLeft: "-45px", borderRadius: "14px", background: "#0b1f19" }}></div>
<div style={{ display: "flex", alignItems: "center", gap: "10px", padding: "46px 16px 14px", background: "#fff", borderBottom: "1px solid #e5e7eb" }}>
<img src="/assets/ad7a350c717cf23d7bbd6b5eec287869.jpg" alt="" style={{ width: "40px", height: "40px", borderRadius: "50%", objectFit: "cover" }} />
<span style={{ display: "flex", flexDirection: "column" }}><span style={{ fontWeight: "700", fontSize: "14px", color: "#111827" }}>Paw AI · Bruno</span><span style={{ display: "flex", alignItems: "center", gap: "5px", fontSize: "11px", color: "#047857" }}><span style={{ width: "6px", height: "6px", borderRadius: "50%", background: "#10b981" }}></span>Online now</span></span>
</div>
<div ref={chatRef} className="chat-scroll" style={{ flex: "1", minHeight: "0", overflowY: "auto", padding: "16px 14px", display: "flex", flexDirection: "column", gap: "12px" }}>
<div style={{ alignSelf: "flex-end", maxWidth: "82%", background: "#059669", color: "#fff", fontSize: "13px", lineHeight: "1.45", padding: "10px 13px", borderRadius: "16px 16px 4px 16px", animation: "fadeUp .6s .4s ease both" }}>Bruno keeps scratching his ear. Should I worry?</div>
<div style={{ alignSelf: "flex-start", maxWidth: "88%", background: "#fff", border: "1px solid #e5e7eb", color: "#374151", fontSize: "13px", lineHeight: "1.45", padding: "10px 13px", borderRadius: "16px 16px 16px 4px", animation: "fadeUp .6s 1.2s ease both" }}>Frequent ear scratching can be a sign of an infection or an allergy. A vet check in the next day or two is a good idea.</div>
<div style={{ flex: "none", alignSelf: "flex-start", width: "88%", boxSizing: "border-box", background: "#fff", border: "1px solid #a7f3d0", borderRadius: "16px", padding: "12px", animation: "fadeUp .6s 1.9s ease both" }}>
<div style={{ display: "flex", alignItems: "center", gap: "8px", fontSize: "12px", fontWeight: "700", color: "#065f46" }}><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="3"></rect><path d="M8 3v4M16 3v4M3 10h18"></path></svg>Next available vet</div>
<div style={{ fontSize: "13px", color: "#111827", fontWeight: "600", margin: "6px 0 10px" }}>Tomorrow, 10:30 AM</div>
<div style={{ display: "flex", gap: "6px" }}><button onClick={() => openModal("Vet Video Consultation (Tomorrow 10:30 AM)")} style={{ flex: "1", border: "0", font: "inherit", cursor: "pointer", textAlign: "center", background: "#059669", color: "#fff", fontSize: "12px", fontWeight: "600", padding: "8px 0", borderRadius: "999px" }}>Book vet</button><button onClick={remind} disabled={reminded} style={{ flex: "1", border: "0", font: "inherit", cursor: reminded ? "default" : "pointer", textAlign: "center", background: reminded ? "#d1fae5" : "#ecfdf5", color: "#047857", fontSize: "12px", fontWeight: "600", padding: "8px 0", borderRadius: "999px" }}>{reminded ? "✓ Reminder set" : "Remind me"}</button></div>
</div>
{chat.map((m, mi) => (
<div key={mi} style={m.user
  ? { flex: "none", alignSelf: "flex-end", maxWidth: "82%", background: "#059669", color: "#fff", fontSize: "13px", lineHeight: "1.45", padding: "10px 13px", borderRadius: "16px 16px 4px 16px", animation: "fadeUp .4s ease both" }
  : { flex: "none", alignSelf: "flex-start", maxWidth: "88%", background: "#fff", border: "1px solid #e5e7eb", color: "#374151", fontSize: "13px", lineHeight: "1.45", padding: "10px 13px", borderRadius: "16px 16px 16px 4px", animation: "fadeUp .4s ease both" }}>{m.text}</div>
))}
{typing && (
<div aria-label="Paw AI is typing" style={{ flex: "none", alignSelf: "flex-start", display: "flex", gap: "5px", background: "#fff", border: "1px solid #e5e7eb", padding: "12px 14px", borderRadius: "16px 16px 16px 4px" }}><span style={{ width: "7px", height: "7px", borderRadius: "50%", background: "#10b981", animation: "dot 1.2s infinite" }}></span><span style={{ width: "7px", height: "7px", borderRadius: "50%", background: "#10b981", animation: "dot 1.2s .2s infinite" }}></span><span style={{ width: "7px", height: "7px", borderRadius: "50%", background: "#10b981", animation: "dot 1.2s .4s infinite" }}></span></div>
)}
</div>
<div className="chat-chips" style={{ display: "flex", gap: "5px", overflowX: "auto", padding: "8px 10px" }}>
{[["🍗 Diet plan", "What should Bruno eat today?"], ["💉 Vaccine check", "When is Bruno’s next vaccine?"], ["💧 Hydration", "Is 1.2L water enough for Bruno?"]].map(([label, q]) => (
<button key={label} type="button" onClick={() => ask(q)} style={{ flex: "none", border: "1px solid #a7f3d0", background: "#ecfdf5", color: "#065f46", font: "inherit", fontSize: "10.5px", fontWeight: "600", padding: "5px 8px", borderRadius: "999px", cursor: "pointer" }}>{label}</button>
))}
</div>
<form onSubmit={sendChat} style={{ margin: "0 12px 16px", display: "flex", alignItems: "center", gap: "8px", background: "#fff", border: "1px solid #e5e7eb", borderRadius: "999px", padding: "6px 6px 6px 14px" }}><label htmlFor="paw-chat-input" style={{ position: "absolute", width: "1px", height: "1px", overflow: "hidden", clip: "rect(0 0 0 0)" }}>Ask Paw AI</label><input id="paw-chat-input" value={chatInput} onChange={(e) => setChatInput(e.target.value)} placeholder="Ask Paw AI anything..." style={{ flex: "1", minWidth: "0", border: "0", outline: "none", background: "transparent", font: "inherit", fontSize: "12px", color: "#111827" }} /><button type="submit" aria-label="Send message" style={{ flex: "none", width: "32px", height: "32px", border: "0", borderRadius: "50%", background: "#059669", color: "#fff", display: "grid", placeItems: "center", cursor: "pointer" }}><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"></path></svg></button></form>
</div>
</div>
<div style={{ position: "absolute", right: "-54px", top: "120px", animation: "popIn .8s 1s ease both" }}><div style={{ display: "flex", alignItems: "center", gap: "8px", background: "#fff", borderRadius: "14px", padding: "10px 14px", boxShadow: "0 16px 30px -14px rgba(0,0,0,.5)", animation: "float 5s 1.8s ease-in-out infinite" }}><span style={{ width: "8px", height: "8px", borderRadius: "50%", background: "#10b981", animation: "pulse 1.6s infinite" }}></span><span style={{ fontSize: "13px", fontWeight: "700", color: "#111827" }}>Vitals normal</span></div></div>
<div style={{ position: "absolute", left: "-60px", bottom: "120px", animation: "popIn .8s 1.4s ease both" }}><div style={{ display: "flex", alignItems: "center", gap: "8px", background: "#fff", borderRadius: "14px", padding: "10px 14px", boxShadow: "0 16px 30px -14px rgba(0,0,0,.5)", animation: "float 5.5s 2.2s ease-in-out infinite" }}><svg width="16" height="16" viewBox="0 0 24 24" fill="#ef4444" aria-hidden="true"><path d="M12 21s-8-5.2-8-11a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 10c0 5.8-8 11-8 11z"></path></svg><span style={{ fontSize: "13px", fontWeight: "700", color: "#111827" }}>92 bpm</span></div></div>
</div>

<div style={{ flex: "1 1 260px", maxWidth: "330px", display: "flex", flexDirection: "column", gap: "20px" }}>
<div className="lift" style={{ background: "rgba(255,255,255,.06)", border: "1px solid rgba(255,255,255,.12)", borderRadius: "22px", padding: "22px", animation: "fadeUp .8s .5s ease both" }}><span style={{ width: "46px", height: "46px", borderRadius: "14px", background: "#10b981", color: "#fff", display: "grid", placeItems: "center" }}><svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><ellipse cx="12" cy="16" rx="5" ry="4.2"></ellipse><circle cx="5.5" cy="10" r="2.2"></circle><circle cx="9.5" cy="5.8" r="2.2"></circle><circle cx="14.5" cy="5.8" r="2.2"></circle><circle cx="18.5" cy="10" r="2.2"></circle></svg></span><h3 style={{ fontFamily: "var(--font-outfit), sans-serif", fontSize: "19px", fontWeight: "700", color: "#fff", margin: "16px 0 6px" }}>Personalized care plans</h3><p style={{ margin: "0", fontSize: "15px", lineHeight: "1.55", color: "#a7f3d0" }}>Food, exercise and grooming tips built for your pet&apos;s breed and age.</p></div>
<div className="lift" style={{ background: "rgba(255,255,255,.06)", border: "1px solid rgba(255,255,255,.12)", borderRadius: "22px", padding: "22px", animation: "fadeUp .8s .65s ease both" }}><span style={{ width: "46px", height: "46px", borderRadius: "14px", background: "#10b981", color: "#fff", display: "grid", placeItems: "center" }}><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="3"></rect><path d="M8 3v4M16 3v4M3 10h18"></path></svg></span><h3 style={{ fontFamily: "var(--font-outfit), sans-serif", fontSize: "19px", fontWeight: "700", color: "#fff", margin: "16px 0 6px" }}>Reminders that remember</h3><p style={{ margin: "0", fontSize: "15px", lineHeight: "1.55", color: "#a7f3d0" }}>Vaccines, deworming, meds and refills, never missed again.</p></div>
</div>
</div>

<div style={{ textAlign: "center", marginTop: "52px" }}><a href="#contact" className="btn" style={{ display: "inline-flex", alignItems: "center", gap: "8px", background: "#fff", color: "#064e3b", fontWeight: "700", fontSize: "15px", padding: "15px 26px", borderRadius: "999px" }}>Talk to Our Team <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"></path></svg></a></div>
</div>
</section>

{/* How it works */}
<section id="how" style={{ maxWidth: "1200px", margin: "0 auto", padding: "72px 20px 24px" }}>
<div style={{ textAlign: "center", marginBottom: "36px" }}><div style={{ fontSize: "13px", fontWeight: "700", letterSpacing: ".14em", color: "#047857" }}>HOW IT WORKS</div><h2 style={{ fontFamily: "var(--font-outfit), sans-serif", fontWeight: "800", fontSize: "clamp(28px, 3.2vw, 40px)", color: "#111827", margin: "12px 0 0" }}>Better Care in <span style={{ color: "#059669" }}>Three Simple Steps</span></h2></div>
<div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: "20px" }}>
<div className="lift" style={{ background: "#fff", border: "1px solid #e5e7eb", borderRadius: "22px", padding: "28px", display: "flex", gap: "16px", alignItems: "flex-start" }}><span style={{ flex: "none", width: "46px", height: "46px", borderRadius: "14px", background: "#059669", color: "#fff", fontFamily: "var(--font-outfit), sans-serif", fontWeight: "800", fontSize: "20px", display: "grid", placeItems: "center" }}>1</span><div><h3 style={{ fontFamily: "var(--font-outfit), sans-serif", fontSize: "18px", fontWeight: "700", color: "#111827", margin: "0 0 6px" }}>Create a pet profile</h3><p style={{ margin: "0", fontSize: "15px", lineHeight: "1.55", color: "#6b7280" }}>Add breed, age, diet and health history in under two minutes.</p></div></div>
<div className="lift" style={{ background: "#fff", border: "1px solid #e5e7eb", borderRadius: "22px", padding: "28px", display: "flex", gap: "16px", alignItems: "flex-start" }}><span style={{ flex: "none", width: "46px", height: "46px", borderRadius: "14px", background: "#059669", color: "#fff", fontFamily: "var(--font-outfit), sans-serif", fontWeight: "800", fontSize: "20px", display: "grid", placeItems: "center" }}>2</span><div><h3 style={{ fontFamily: "var(--font-outfit), sans-serif", fontSize: "18px", fontWeight: "700", color: "#111827", margin: "0 0 6px" }}>Get AI insights</h3><p style={{ margin: "0", fontSize: "15px", lineHeight: "1.55", color: "#6b7280" }}>Paw AI learns your pet&apos;s normal and flags anything unusual.</p></div></div>
<div className="lift" style={{ background: "#fff", border: "1px solid #e5e7eb", borderRadius: "22px", padding: "28px", display: "flex", gap: "16px", alignItems: "flex-start" }}><span style={{ flex: "none", width: "46px", height: "46px", borderRadius: "14px", background: "#059669", color: "#fff", fontFamily: "var(--font-outfit), sans-serif", fontWeight: "800", fontSize: "20px", display: "grid", placeItems: "center" }}>3</span><div><h3 style={{ fontFamily: "var(--font-outfit), sans-serif", fontSize: "18px", fontWeight: "700", color: "#111827", margin: "0 0 6px" }}>Book trusted experts</h3><p style={{ margin: "0", fontSize: "15px", lineHeight: "1.55", color: "#6b7280" }}>Vets, groomers and trainers near you, booked in a tap.</p></div></div>
</div>
</section>

{/* Shop */}
<section id="shop" style={{ maxWidth: "1200px", margin: "0 auto", padding: "72px 20px" }}>
<div style={{ display: "flex", flexWrap: "wrap", alignItems: "flex-end", justifyContent: "space-between", gap: "16px", marginBottom: "30px" }}>
<div><div style={{ fontSize: "13px", fontWeight: "700", letterSpacing: ".14em", color: "#047857" }}>PET SHOP</div><h2 style={{ fontFamily: "var(--font-outfit), sans-serif", fontWeight: "800", fontSize: "clamp(30px, 3.6vw, 44px)", color: "#111827", margin: "10px 0 8px" }}>Everything They Love, <span style={{ color: "#059669" }}>Delivered</span></h2><p style={{ margin: "0", fontSize: "16px", color: "#6b7280" }}>Vet-approved food, toys and care products, picked for your pet by Paw AI.</p></div>

</div>

<div style={{ display: "flex", flexWrap: "wrap", gap: "20px" }}>
<div style={{ flex: "1 1 380px", minWidth: "0", position: "relative", overflow: "hidden", background: "#064e3b", borderRadius: "28px", padding: "34px", minHeight: "420px", boxSizing: "border-box" }}>
<div style={{ position: "absolute", right: "-40px", bottom: "-50px", width: "300px", height: "300px", background: "#047857", animation: "morph 11s ease-in-out infinite" }}></div>
<img src="/assets/42fa370d1b892a249ea5765f332e0976.png" alt="Golden retriever puppy" style={{ position: "absolute", right: "10px", bottom: "0", height: "300px", width: "auto", filter: "drop-shadow(0 20px 20px rgba(0,0,0,.3))", animation: "float 6s ease-in-out infinite" }} />
<div style={{ position: "relative", maxWidth: "240px" }}>
<span style={{ display: "inline-flex", alignItems: "center", gap: "6px", background: "rgba(110,231,183,.15)", color: "#6ee7b7", fontSize: "12px", fontWeight: "700", letterSpacing: ".06em", padding: "6px 12px", borderRadius: "999px" }}><svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2l2.2 5.8L20 10l-5.8 2.2L12 18l-2.2-5.8L4 10l5.8-2.2z"></path></svg>PAW AI PICKS</span>
<h3 style={{ fontFamily: "var(--font-outfit), sans-serif", fontWeight: "800", fontSize: "32px", lineHeight: "1.1", color: "#fff", margin: "16px 0 12px" }}>The Monthly Care Box</h3>
<p style={{ fontSize: "15px", lineHeight: "1.55", color: "#d1fae5", margin: "0 0 24px" }}>Food, treats and toys matched to your pet, reordered automatically before you run out.</p>
<button className="btn" onClick={() => openModal("The Monthly Care Box")} style={{ display: "inline-flex", alignItems: "center", gap: "8px", background: "#fff", color: "#064e3b", border: "0", font: "inherit", cursor: "pointer", fontWeight: "700", fontSize: "15px", padding: "14px 22px", borderRadius: "999px" }}>Ask About the Box <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"></path></svg></button>
</div>
</div>

<div style={{ flex: "2 1 560px", minWidth: "0", display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(170px, 1fr))", gap: "16px" }}>
<div className="lift" role="button" tabIndex={0} onClick={() => openModal("Pet Shop: Food & Treats")} onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); openModal("Pet Shop: Food & Treats"); } }} style={{ cursor: "pointer", background: "#fff", border: "1px solid #e5e7eb", borderRadius: "24px", padding: "24px", display: "flex", flexDirection: "column", gap: "14px", color: "inherit" }}><span style={{ width: "56px", height: "56px", borderRadius: "18px", background: "#fef3c7", color: "#b45309", display: "grid", placeItems: "center" }}><svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M3 11h18l-2 9H5z"></path><path d="M7 11a5 5 0 0 1 10 0M12 4v2"></path></svg></span><span style={{ fontFamily: "var(--font-outfit), sans-serif", fontWeight: "700", fontSize: "19px", color: "#111827" }}>Food &amp; Treats</span><span style={{ fontSize: "14px", lineHeight: "1.5", color: "#6b7280" }}>Dry, wet and fresh meals for every life stage.</span></div>
<div className="lift" role="button" tabIndex={0} onClick={() => openModal("Pet Shop: Toys & Play")} onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); openModal("Pet Shop: Toys & Play"); } }} style={{ cursor: "pointer", background: "#fff", border: "1px solid #e5e7eb", borderRadius: "24px", padding: "24px", display: "flex", flexDirection: "column", gap: "14px", color: "inherit" }}><span style={{ width: "56px", height: "56px", borderRadius: "18px", background: "#fce7f3", color: "#be185d", display: "grid", placeItems: "center" }}><svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"></circle><path d="M3.5 9c4 1 13 1 17 0M3.5 15c4-1 13-1 17 0"></path></svg></span><span style={{ fontFamily: "var(--font-outfit), sans-serif", fontWeight: "700", fontSize: "19px", color: "#111827" }}>Toys &amp; Play</span><span style={{ fontSize: "14px", lineHeight: "1.5", color: "#6b7280" }}>Chews, balls and puzzles that keep tails wagging.</span></div>
<div className="lift" role="button" tabIndex={0} onClick={() => openModal("Pet Shop: Beds & Comfort")} onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); openModal("Pet Shop: Beds & Comfort"); } }} style={{ cursor: "pointer", background: "#fff", border: "1px solid #e5e7eb", borderRadius: "24px", padding: "24px", display: "flex", flexDirection: "column", gap: "14px", color: "inherit" }}><span style={{ width: "56px", height: "56px", borderRadius: "18px", background: "#ecfdf5", color: "#047857", display: "grid", placeItems: "center" }}><svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="3" y="7" width="18" height="11" rx="5"></rect><path d="M7 11h10"></path></svg></span><span style={{ fontFamily: "var(--font-outfit), sans-serif", fontWeight: "700", fontSize: "19px", color: "#111827" }}>Beds &amp; Comfort</span><span style={{ fontSize: "14px", lineHeight: "1.5", color: "#6b7280" }}>Cozy beds, mats and blankets for sweet dreams.</span></div>
<div className="lift" role="button" tabIndex={0} onClick={() => openModal("Pet Shop: Grooming")} onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); openModal("Pet Shop: Grooming"); } }} style={{ cursor: "pointer", background: "#fff", border: "1px solid #e5e7eb", borderRadius: "24px", padding: "24px", display: "flex", flexDirection: "column", gap: "14px", color: "inherit" }}><span style={{ width: "56px", height: "56px", borderRadius: "18px", background: "#e0f2fe", color: "#0369a1", display: "grid", placeItems: "center" }}><svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><circle cx="6" cy="6" r="3"></circle><circle cx="6" cy="18" r="3"></circle><path d="M20 4 8.1 15.9M14.5 14.5 20 20M8.1 8.1 12 12"></path></svg></span><span style={{ fontFamily: "var(--font-outfit), sans-serif", fontWeight: "700", fontSize: "19px", color: "#111827" }}>Grooming</span><span style={{ fontSize: "14px", lineHeight: "1.5", color: "#6b7280" }}>Shampoos, brushes and nail care for home spa days.</span></div>
<div className="lift" role="button" tabIndex={0} onClick={() => openModal("Pet Shop: Health & Meds")} onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); openModal("Pet Shop: Health & Meds"); } }} style={{ cursor: "pointer", background: "#fff", border: "1px solid #e5e7eb", borderRadius: "24px", padding: "24px", display: "flex", flexDirection: "column", gap: "14px", color: "inherit" }}><span style={{ width: "56px", height: "56px", borderRadius: "18px", background: "#fee2e2", color: "#b91c1c", display: "grid", placeItems: "center" }}><svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"></rect><path d="M12 8v8M8 12h8"></path></svg></span><span style={{ fontFamily: "var(--font-outfit), sans-serif", fontWeight: "700", fontSize: "19px", color: "#111827" }}>Health &amp; Meds</span><span style={{ fontSize: "14px", lineHeight: "1.5", color: "#6b7280" }}>Supplements, tick care and vet prescriptions.</span></div>
<div className="lift" role="button" tabIndex={0} onClick={() => openModal("Pet Shop: Collars & Leashes")} onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); openModal("Pet Shop: Collars & Leashes"); } }} style={{ cursor: "pointer", background: "#fff", border: "1px solid #e5e7eb", borderRadius: "24px", padding: "24px", display: "flex", flexDirection: "column", gap: "14px", color: "inherit" }}><span style={{ width: "56px", height: "56px", borderRadius: "18px", background: "#ede9fe", color: "#6d28d9", display: "grid", placeItems: "center" }}><svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><ellipse cx="12" cy="10" rx="8" ry="5"></ellipse><circle cx="12" cy="18" r="3"></circle><path d="M12 15v-0"></path></svg></span><span style={{ fontFamily: "var(--font-outfit), sans-serif", fontWeight: "700", fontSize: "19px", color: "#111827" }}>Collars &amp; Leashes</span><span style={{ fontSize: "14px", lineHeight: "1.5", color: "#6b7280" }}>Comfy collars, harnesses and ID tags.</span></div>
</div>
</div>

<div style={{ marginTop: "20px", background: "#fff", border: "1px solid #e5e7eb", borderRadius: "22px", padding: "18px 24px", display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: "16px" }}>
<div style={{ display: "flex", alignItems: "center", gap: "12px" }}><span style={{ flex: "none", width: "42px", height: "42px", borderRadius: "12px", background: "#ecfdf5", color: "#059669", display: "grid", placeItems: "center" }}><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M3 7h11v9H3zM14 10h4l3 3v3h-7"></path><circle cx="7" cy="18" r="2"></circle><circle cx="17" cy="18" r="2"></circle></svg></span><span><span style={{ display: "block", fontWeight: "700", color: "#111827", fontSize: "15px" }}>Fast doorstep delivery</span><span style={{ fontSize: "13px", color: "#6b7280" }}>Free on qualifying orders</span></span></div>
<div style={{ display: "flex", alignItems: "center", gap: "12px" }}><span style={{ flex: "none", width: "42px", height: "42px", borderRadius: "12px", background: "#ecfdf5", color: "#059669", display: "grid", placeItems: "center" }}><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 2 4 5v6c0 5 3.4 9.4 8 11 4.6-1.6 8-6 8-11V5z"></path><path d="m9 12 2 2 4-4"></path></svg></span><span><span style={{ display: "block", fontWeight: "700", color: "#111827", fontSize: "15px" }}>Vet-approved products</span><span style={{ fontSize: "13px", color: "#6b7280" }}>Checked by our care team</span></span></div>
<div style={{ display: "flex", alignItems: "center", gap: "12px" }}><span style={{ flex: "none", width: "42px", height: "42px", borderRadius: "12px", background: "#ecfdf5", color: "#059669", display: "grid", placeItems: "center" }}><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M21 12a9 9 0 1 1-3-6.7L21 8"></path><path d="M21 3v5h-5"></path></svg></span><span><span style={{ display: "block", fontWeight: "700", color: "#111827", fontSize: "15px" }}>Auto-reorder</span><span style={{ fontSize: "13px", color: "#6b7280" }}>Paw AI restocks before you run out</span></span></div>
<div style={{ display: "flex", alignItems: "center", gap: "12px" }}><span style={{ flex: "none", width: "42px", height: "42px", borderRadius: "12px", background: "#ecfdf5", color: "#059669", display: "grid", placeItems: "center" }}><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M3 12h18M3 12l5-5M3 12l5 5"></path></svg></span><span><span style={{ display: "block", fontWeight: "700", color: "#111827", fontSize: "15px" }}>Easy returns</span><span style={{ fontSize: "13px", color: "#6b7280" }}>No-fuss refunds</span></span></div>
</div>
</section>

{/* CTA band */}
<section style={{ maxWidth: "1200px", margin: "0 auto", padding: "8px 20px 64px" }}>
<div style={{ position: "relative", overflow: "hidden", background: "#065f46", borderRadius: "32px", padding: "52px 48px", display: "flex", flexWrap: "wrap", alignItems: "center", gap: "32px" }}>
<svg width="160" height="160" viewBox="0 0 24 24" fill="#047857" aria-hidden="true" style={{ position: "absolute", right: "30%", bottom: "-40px", animation: "drift 9s ease-in-out infinite" }}><ellipse cx="12" cy="16" rx="5" ry="4.2"></ellipse><circle cx="5.5" cy="10" r="2.2"></circle><circle cx="9.5" cy="5.8" r="2.2"></circle><circle cx="14.5" cy="5.8" r="2.2"></circle><circle cx="18.5" cy="10" r="2.2"></circle></svg>
<div style={{ flex: "1 1 420px", minWidth: "0", position: "relative" }}>
<h2 style={{ fontFamily: "var(--font-outfit), sans-serif", fontWeight: "800", fontSize: "clamp(30px, 3.6vw, 46px)", lineHeight: "1.1", color: "#fff", margin: "0 0 14px" }}>A Happier, Healthier Life for Your <span style={{ color: "#6ee7b7" }}>Best Friend</span></h2>
<p style={{ fontSize: "17px", lineHeight: "1.6", color: "#d1fae5", margin: "0 0 28px", maxWidth: "520px" }}>Book a consultation today and give your pet the care they deserve, from day one.</p>
<div style={{ display: "flex", flexWrap: "wrap", gap: "14px" }}><button className="btn" onClick={openBook} style={{ border: "0", font: "inherit", cursor: "pointer", display: "inline-flex", alignItems: "center", gap: "8px", background: "#fff", color: "#065f46", fontWeight: "700", fontSize: "15px", padding: "15px 26px", borderRadius: "999px" }}>Book a Visit <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"></path></svg></button><span style={{ display: "inline-flex", alignItems: "center", gap: "8px", color: "#fff", fontWeight: "600", fontSize: "15px", padding: "14px 24px", borderRadius: "999px", border: "1.5px solid #6ee7b7" }}>App coming soon · Launching soon</span></div>
</div>
<div style={{ flex: "1 1 460px", maxWidth: "540px", position: "relative", height: "216px", minWidth: "260px" }}>
<div style={{ position: "absolute", inset: "0", overflow: "hidden", borderRadius: "24px", border: "4px solid #6ee7b7", boxShadow: "0 24px 40px -20px rgba(0,0,0,.45)", animation: "float 6s ease-in-out infinite" }}><img src="/assets/32a0f0813b8ab4877402b8bfe08a9f70.jpg" alt="A ginger cat, three dogs and a black cat peeking over a white ledge" style={{ display: "block", width: "100%", height: "100%", objectFit: "cover", objectPosition: "center 70%", transformOrigin: "center 80%", animation: "kenburns 14s ease-in-out infinite alternate" }} /></div>
<svg width="56" height="48" viewBox="0 0 70 60" aria-hidden="true" style={{ position: "absolute", right: "0", top: "0" }}><g stroke="#6ee7b7" strokeWidth="4" strokeLinecap="round"><path d="M10 40 L22 28" style={{ transformOrigin: "16px 34px", animation: "spark 1.6s ease-in-out infinite" }}></path><path d="M34 22 L36 6" style={{ transformOrigin: "35px 14px", animation: "spark 1.6s .3s ease-in-out infinite" }}></path><path d="M50 30 L64 22" style={{ transformOrigin: "57px 26px", animation: "spark 1.6s .6s ease-in-out infinite" }}></path></g></svg>
</div>
</div>
</section>

{/* Testimonials */}
<section id="contact" style={{ maxWidth: "1200px", margin: "0 auto", padding: "80px 20px 32px" }}>
<div style={{ display: "flex", flexWrap: "wrap", gap: "48px", alignItems: "center" }}>
<div style={{ flex: "1 1 460px", minWidth: "0" }}>
<div style={{ display: "inline-flex", alignItems: "center", gap: "8px", background: "#fffbeb", border: "1px solid #fde68a", color: "#92400e", fontSize: "12px", fontWeight: "700", letterSpacing: ".08em", padding: "7px 14px", borderRadius: "999px" }}><span style={{ width: "8px", height: "8px", borderRadius: "50%", background: "#f59e0b", animation: "pulse 1.6s infinite" }}></span>LAUNCHING SOON</div>
<h2 style={{ fontFamily: "var(--font-outfit), sans-serif", fontWeight: "800", fontSize: "clamp(30px, 3.6vw, 46px)", lineHeight: "1.1", color: "#111827", margin: "16px 0 14px" }}>Our Promise to <span style={{ color: "#059669" }}>Every Pet Parent</span></h2>
<p style={{ fontSize: "17px", lineHeight: "1.6", color: "#4b5563", margin: "0 0 30px", maxWidth: "520px" }}>We&apos;re just getting started, and we&apos;re building GreenLane Paw around a few things we will never compromise on.</p>
<div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: "16px" }}>
<div className="lift" style={{ background: "#fff", border: "1px solid #e5e7eb", borderRadius: "20px", padding: "20px", animation: "fadeUp .7s .1s ease both" }}><span style={{ width: "44px", height: "44px", borderRadius: "14px", background: "#ecfdf5", color: "#059669", display: "grid", placeItems: "center" }}><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 2 4 5v6c0 5 3.4 9.4 8 11 4.6-1.6 8-6 8-11V5z"></path><path d="m9 12 2 2 4-4"></path></svg></span><h3 style={{ fontFamily: "var(--font-outfit), sans-serif", fontSize: "18px", fontWeight: "700", color: "#111827", margin: "14px 0 6px" }}>Only verified experts</h3><p style={{ margin: "0", fontSize: "14px", lineHeight: "1.55", color: "#6b7280" }}>Every vet, groomer and trainer is licence-checked before joining.</p></div>
<div className="lift" style={{ background: "#fff", border: "1px solid #e5e7eb", borderRadius: "20px", padding: "20px", animation: "fadeUp .7s .2s ease both" }}><span style={{ width: "44px", height: "44px", borderRadius: "14px", background: "#ecfdf5", color: "#059669", display: "grid", placeItems: "center" }}><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="4" y="11" width="16" height="10" rx="3"></rect><path d="M8 11V7a4 4 0 0 1 8 0v4"></path></svg></span><h3 style={{ fontFamily: "var(--font-outfit), sans-serif", fontSize: "18px", fontWeight: "700", color: "#111827", margin: "14px 0 6px" }}>Your data stays yours</h3><p style={{ margin: "0", fontSize: "14px", lineHeight: "1.55", color: "#6b7280" }}>Your pet&apos;s health records are private and never sold.</p></div>
<div className="lift" style={{ background: "#fff", border: "1px solid #e5e7eb", borderRadius: "20px", padding: "20px", animation: "fadeUp .7s .3s ease both" }}><span style={{ width: "44px", height: "44px", borderRadius: "14px", background: "#ecfdf5", color: "#059669", display: "grid", placeItems: "center" }}><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 21s-8-5.2-8-11a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 10c0 5.8-8 11-8 11z"></path></svg></span><h3 style={{ fontFamily: "var(--font-outfit), sans-serif", fontSize: "18px", fontWeight: "700", color: "#111827", margin: "14px 0 6px" }}>AI that knows its limits</h3><p style={{ margin: "0", fontSize: "14px", lineHeight: "1.55", color: "#6b7280" }}>Paw AI guides you, but real vets make the medical calls.</p></div>
<div className="lift" style={{ background: "#fff", border: "1px solid #e5e7eb", borderRadius: "20px", padding: "20px", animation: "fadeUp .7s .4s ease both" }}><span style={{ width: "44px", height: "44px", borderRadius: "14px", background: "#ecfdf5", color: "#059669", display: "grid", placeItems: "center" }}><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"></circle><path d="M12 7v5l3 2"></path></svg></span><h3 style={{ fontFamily: "var(--font-outfit), sans-serif", fontSize: "18px", fontWeight: "700", color: "#111827", margin: "14px 0 6px" }}>Help around the clock</h3><p style={{ margin: "0", fontSize: "14px", lineHeight: "1.55", color: "#6b7280" }}>Support and the vet helpline, any hour, every day.</p></div>
</div>
</div>

<div style={{ flex: "1 1 400px", minWidth: "0", position: "relative" }}>
<div style={{ position: "absolute", inset: "24px -12px -18px 24px", background: "#a7f3d0", borderRadius: "34px", animation: "morph 14s ease-in-out infinite" }}></div>
<div style={{ position: "relative", background: "#064e3b", borderRadius: "30px", padding: "32px", color: "#fff", overflow: "hidden" }}>
<svg width="140" height="140" viewBox="0 0 24 24" fill="#065f46" aria-hidden="true" style={{ position: "absolute", right: "-24px", top: "-20px", animation: "drift 8s ease-in-out infinite" }}><ellipse cx="12" cy="16" rx="5" ry="4.2"></ellipse><circle cx="5.5" cy="10" r="2.2"></circle><circle cx="9.5" cy="5.8" r="2.2"></circle><circle cx="14.5" cy="5.8" r="2.2"></circle><circle cx="18.5" cy="10" r="2.2"></circle></svg>
<div style={{ position: "relative" }}>
<div style={{ display: "inline-flex", alignItems: "center", gap: "8px", fontSize: "13px", fontWeight: "600", color: "#a7f3d0" }}><span style={{ width: "8px", height: "8px", borderRadius: "50%", background: "#34d399", animation: "pulse 1.6s infinite" }}></span>We&apos;re here 24/7</div>
<h3 style={{ fontFamily: "var(--font-outfit), sans-serif", fontWeight: "800", fontSize: "30px", lineHeight: "1.15", margin: "12px 0 8px" }}>Get in Touch</h3>
<p style={{ fontSize: "15px", lineHeight: "1.55", color: "#d1fae5", margin: "0 0 10px" }}>Questions about your pet or our services? Reach us any way you like.</p>
<div style={{ display: "flex", alignItems: "center", gap: "14px", padding: "14px 0", borderBottom: "1px solid rgba(255,255,255,.12)" }}><span style={{ flex: "none", width: "46px", height: "46px", borderRadius: "14px", background: "rgba(110,231,183,.15)", color: "#6ee7b7", display: "grid", placeItems: "center" }}><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z"></path></svg></span><span style={{ display: "flex", flexDirection: "column", minWidth: "0" }}><span style={{ fontSize: "12px", fontWeight: "600", letterSpacing: ".04em", color: "#a7f3d0" }}>24/7 VET HELPLINE</span><a href="tel:+919876543210" style={{ fontSize: "16px", fontWeight: "600", color: "#fff" }}>+91 98765 43210</a></span></div>
<div style={{ display: "flex", alignItems: "center", gap: "14px", padding: "14px 0", borderBottom: "1px solid rgba(255,255,255,.12)" }}><span style={{ flex: "none", width: "46px", height: "46px", borderRadius: "14px", background: "rgba(110,231,183,.15)", color: "#6ee7b7", display: "grid", placeItems: "center" }}><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M21 11.5a8.4 8.4 0 0 1-12.5 7.4L3 21l2.1-5.4A8.4 8.4 0 1 1 21 11.5z"></path></svg></span><span style={{ display: "flex", flexDirection: "column", minWidth: "0" }}><span style={{ fontSize: "12px", fontWeight: "600", letterSpacing: ".04em", color: "#a7f3d0" }}>WHATSAPP</span><a href="https://wa.me/919876543210" target="_blank" rel="noopener noreferrer" style={{ fontSize: "16px", fontWeight: "600", color: "#fff" }}>+91 98765 43210</a></span></div>
<div style={{ display: "flex", alignItems: "center", gap: "14px", padding: "14px 0", borderBottom: "1px solid rgba(255,255,255,.12)" }}><span style={{ flex: "none", width: "46px", height: "46px", borderRadius: "14px", background: "rgba(110,231,183,.15)", color: "#6ee7b7", display: "grid", placeItems: "center" }}><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4 4h16a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2zM22 6l-10 7L2 6"></path></svg></span><span style={{ display: "flex", flexDirection: "column", minWidth: "0" }}><span style={{ fontSize: "12px", fontWeight: "600", letterSpacing: ".04em", color: "#a7f3d0" }}>EMAIL</span><a href="mailto:hello@greenlanepaw.com" style={{ fontSize: "16px", fontWeight: "600", color: "#fff", overflowWrap: "anywhere" }}>hello@greenlanepaw.com</a></span></div>
<div style={{ display: "flex", alignItems: "center", gap: "14px", padding: "14px 0", borderBottom: "1px solid rgba(255,255,255,.12)" }}><span style={{ flex: "none", width: "46px", height: "46px", borderRadius: "14px", background: "rgba(110,231,183,.15)", color: "#6ee7b7", display: "grid", placeItems: "center" }}><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M21 10c0 7-9 13-9 13S3 17 3 10a9 9 0 0 1 18 0zM12 13a3 3 0 1 0 0-6 3 3 0 0 0 0 6z"></path></svg></span><span style={{ display: "flex", flexDirection: "column", minWidth: "0" }}><span style={{ fontSize: "12px", fontWeight: "600", letterSpacing: ".04em", color: "#a7f3d0" }}>VISIT US</span><span style={{ fontSize: "16px", fontWeight: "600", color: "#fff" }}>GreenLane Paw Care Hub, Indiranagar, Bengaluru</span></span></div>
<div style={{ display: "flex", alignItems: "center", gap: "14px", padding: "14px 0 0" }}><span style={{ flex: "none", width: "46px", height: "46px", borderRadius: "14px", background: "rgba(110,231,183,.15)", color: "#6ee7b7", display: "grid", placeItems: "center" }}><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><circle cx="12" cy="12" r="9"></circle><path d="M12 7v5l3 2"></path></svg></span><span style={{ display: "flex", flexDirection: "column" }}><span style={{ fontSize: "12px", fontWeight: "600", letterSpacing: ".04em", color: "#a7f3d0" }}>CLINIC &amp; SUPPORT HOURS</span><span style={{ fontSize: "16px", fontWeight: "600", color: "#fff" }}>Mon–Sun, 9 AM – 9 PM</span></span></div>
<button className="btn" onClick={openBook} style={{ marginTop: "24px", width: "100%", height: "54px", borderRadius: "999px", border: "0", background: "#fff", color: "#064e3b", font: "inherit", fontSize: "16px", fontWeight: "700", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: "8px" }}>Book a Visit <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"></path></svg></button>
</div>
</div>
</div>
</div>
</section>

{/* Happy tails */}
<section style={{ maxWidth: "1200px", margin: "0 auto", padding: "48px 20px 80px" }}>
<div style={{ position: "relative", background: "#ecfdf5", borderRadius: "36px", padding: "44px 28px 56px", overflow: "hidden" }}>
<svg width="120" height="120" viewBox="0 0 24 24" fill="#d1fae5" aria-hidden="true" style={{ position: "absolute", left: "20px", bottom: "10px", animation: "drift 8s ease-in-out infinite" }}><ellipse cx="12" cy="16" rx="5" ry="4.2"></ellipse><circle cx="5.5" cy="10" r="2.2"></circle><circle cx="9.5" cy="5.8" r="2.2"></circle><circle cx="14.5" cy="5.8" r="2.2"></circle><circle cx="18.5" cy="10" r="2.2"></circle></svg>
<svg width="90" height="90" viewBox="0 0 24 24" fill="#d1fae5" aria-hidden="true" style={{ position: "absolute", right: "30px", top: "30px", animation: "drift 9s 1s ease-in-out infinite" }}><ellipse cx="12" cy="16" rx="5" ry="4.2"></ellipse><circle cx="5.5" cy="10" r="2.2"></circle><circle cx="9.5" cy="5.8" r="2.2"></circle><circle cx="14.5" cy="5.8" r="2.2"></circle><circle cx="18.5" cy="10" r="2.2"></circle></svg>
<div style={{ position: "relative", textAlign: "center", maxWidth: "620px", margin: "0 auto" }}>
<div style={{ fontSize: "13px", fontWeight: "700", letterSpacing: ".14em", color: "#047857" }}>OUR HAPPY TAILS</div>
<h2 style={{ fontFamily: "var(--font-outfit), sans-serif", fontWeight: "800", fontSize: "clamp(28px, 3.4vw, 44px)", color: "#111827", margin: "10px 0 10px" }}>A Glimpse Into Their <span style={{ color: "#059669" }}>Happy Moments</span></h2>
<p style={{ margin: "0", fontSize: "16px", color: "#4b5563" }}>Little wins, big cuddles and first check-ups. Share yours and join our story from day one.</p>
</div>

<div style={{ position: "relative", marginTop: "36px" }}>
<svg viewBox="0 0 1000 80" preserveAspectRatio="none" aria-hidden="true" style={{ position: "absolute", left: "-28px", right: "-28px", top: "0", width: "calc(100% + 56px)", height: "80px" }}><path d="M0 8 Q500 90 1000 8" fill="none" stroke="#6b7280" strokeWidth="2"></path></svg>
<div style={{ position: "relative", display: "flex", flexWrap: "wrap", justifyContent: "center", gap: "28px 26px" }}>

<div style={{ marginTop: "18px", transformOrigin: "50% 0", animation: "swing 4.2s ease-in-out infinite" }}>
<span style={{ display: "block", width: "14px", height: "30px", margin: "0 auto -14px", borderRadius: "4px", background: "#059669", position: "relative", zIndex: "2" }}></span>
<div className="lift" style={{ background: "#fff", padding: "12px 12px 14px", borderRadius: "6px", boxShadow: "0 18px 30px -16px rgba(6,95,70,.45)", transform: "rotate(-4deg)" }}><div className="zoom" style={{ width: "228px", height: "200px", overflow: "hidden", borderRadius: "3px" }}><img src="/assets/355eeead311484d0daf5c19d2ad5584f.jpg" alt="A black, a ginger and a grey tabby kitten sitting together" style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} /></div><div style={{ fontFamily: "var(--font-caveat), cursive", fontSize: "24px", color: "#111827", textAlign: "center", marginTop: "8px" }}>The kitten crew</div></div>
</div>

<div style={{ marginTop: "52px", transformOrigin: "50% 0", animation: "swing 4.8s .6s ease-in-out infinite" }}>
<span style={{ display: "block", width: "14px", height: "30px", margin: "0 auto -14px", borderRadius: "4px", background: "#f59e0b", position: "relative", zIndex: "2" }}></span>
<div className="lift" style={{ background: "#fff", padding: "12px 12px 14px", borderRadius: "6px", boxShadow: "0 18px 30px -16px rgba(6,95,70,.45)", transform: "rotate(3deg)" }}><div className="zoom" style={{ width: "228px", height: "200px", overflow: "hidden", borderRadius: "3px" }}><img src="/assets/a6187c2f3512b5f5b182686a07876a5c.jpg" alt="A border collie raising its paw for a high five" style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "center 30%", display: "block" }} /></div><div style={{ fontFamily: "var(--font-caveat), cursive", fontSize: "24px", color: "#111827", textAlign: "center", marginTop: "8px" }}>High five, hooman!</div></div>
</div>

<div style={{ marginTop: "52px", transformOrigin: "50% 0", animation: "swing 4.5s 1.2s ease-in-out infinite" }}>
<span style={{ display: "block", width: "14px", height: "30px", margin: "0 auto -14px", borderRadius: "4px", background: "#059669", position: "relative", zIndex: "2" }}></span>
<div className="lift" style={{ background: "#fff", padding: "12px 12px 14px", borderRadius: "6px", boxShadow: "0 18px 30px -16px rgba(6,95,70,.45)", transform: "rotate(-2deg)" }}><div className="zoom" style={{ width: "228px", height: "200px", overflow: "hidden", borderRadius: "3px" }}><img src="/assets/18aa2ee06de9d8b1ab60541f4bfc34fe.jpg" alt="A smiling groomer brushing a relaxed ginger cat" style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} /></div><div style={{ fontFamily: "var(--font-caveat), cursive", fontSize: "24px", color: "#111827", textAlign: "center", marginTop: "8px" }}>Spa day vibes</div></div>
</div>

<div style={{ marginTop: "18px", transformOrigin: "50% 0", animation: "swing 5s .3s ease-in-out infinite" }}>
<span style={{ display: "block", width: "14px", height: "30px", margin: "0 auto -14px", borderRadius: "4px", background: "#f59e0b", position: "relative", zIndex: "2" }}></span>
<div className="lift" role="button" tabIndex={0} aria-label="Share your happy tail" onClick={() => openModal("Share Your Happy Tail (#GreenLanePaw)")} onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); openModal("Share Your Happy Tail (#GreenLanePaw)"); } }} style={{ cursor: "pointer", display: "block", background: "#fff", padding: "12px 12px 14px", borderRadius: "6px", boxShadow: "0 18px 30px -16px rgba(6,95,70,.45)", transform: "rotate(5deg)" }}><div style={{ width: "228px", height: "200px", borderRadius: "3px", background: "#064e3b", color: "#fff", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: "12px", textAlign: "center", padding: "20px", boxSizing: "border-box" }}><span style={{ width: "56px", height: "56px", borderRadius: "50%", border: "2px dashed #6ee7b7", color: "#6ee7b7", display: "grid", placeItems: "center" }}><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"></path><circle cx="12" cy="13" r="4"></circle></svg></span><span style={{ fontFamily: "var(--font-outfit), sans-serif", fontWeight: "700", fontSize: "19px", lineHeight: "1.2" }}>Your pet could be here</span><span style={{ fontSize: "13px", color: "#a7f3d0" }}>Share with #GreenLanePaw</span></div><div style={{ fontFamily: "var(--font-caveat), cursive", fontSize: "24px", color: "#047857", textAlign: "center", marginTop: "8px" }}>Add your moment</div></div>
</div>

</div>
</div>


</div>
</section>

{/* Footer */}
<footer style={{ background: "#fff", borderTop: "1px solid #e5e7eb" }}>
<div style={{ maxWidth: "1200px", margin: "0 auto", padding: "64px 20px 28px" }}>
<div className="ft" style={{ display: "grid", gridTemplateColumns: "1.7fr .8fr 1fr 1fr .9fr 1.6fr", gap: "40px 32px" }}>

<div style={{ minWidth: "0", maxWidth: "340px" }}>
<img src="/assets/afd8e2ca540df6c40828f1555ba2bb5f.png" alt="GreenLane Paw" style={{ display: "block", width: "240px", maxWidth: "100%", height: "auto" }} />
<p style={{ fontSize: "15px", lineHeight: "1.65", color: "#4b5563", margin: "18px 0 22px" }}>AI platform for connected pet care. Connecting pet parents, vets, groomers, trainers and smart health tools to keep every pet healthier and happier.</p>
<div style={{ display: "flex", alignItems: "center", gap: "16px", flexWrap: "wrap" }}>
<img src="/assets/861a4960c6ea99cc7151968d80b98a6f.png" alt="GDPR compliant badge" style={{ display: "block", width: "96px", height: "96px" }} />
</div>
</div>

<div>
<h3 style={{ fontFamily: "var(--font-outfit), sans-serif", fontWeight: "700", fontSize: "16px", color: "#111827", margin: "0 0 16px" }}>Socials</h3>
<div style={{ display: "flex", gap: "10px" }}>
<span title="Facebook" aria-label="Facebook" role="img" style={{ width: "44px", height: "44px", borderRadius: "14px", background: "#ecfdf5", color: "#047857", display: "grid", placeItems: "center" }}><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"></path></svg></span>
<span title="Instagram" aria-label="Instagram" role="img" style={{ width: "44px", height: "44px", borderRadius: "14px", background: "#ecfdf5", color: "#047857", display: "grid", placeItems: "center" }}><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"></rect><circle cx="12" cy="12" r="4"></circle><circle cx="17.5" cy="6.5" r=".8" fill="currentColor"></circle></svg></span>
<span title="X" aria-label="X" role="img" style={{ width: "44px", height: "44px", borderRadius: "14px", background: "#ecfdf5", color: "#047857", display: "grid", placeItems: "center" }}><svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M17.8 3h3.1l-6.8 7.7L22 21h-6.2l-4.9-6.3L5.3 21H2.2l7.2-8.3L2 3h6.4l4.4 5.8zm-1.1 16.2h1.7L7.4 4.7H5.6z"></path></svg></span>
</div>
</div>

<div>
<h3 style={{ fontFamily: "var(--font-outfit), sans-serif", fontWeight: "700", fontSize: "16px", color: "#111827", margin: "0 0 16px" }}>Platform</h3>
<div style={{ display: "flex", flexDirection: "column", gap: "12px" }}><a href="#contact" style={{ color: "#4b5563", fontSize: "15px" }}>Why GreenLane Paw</a><a href="#services" style={{ color: "#4b5563", fontSize: "15px" }}>Services</a><a href="#pawai" style={{ color: "#4b5563", fontSize: "15px" }}>Paw AI</a><a href="#how" style={{ color: "#4b5563", fontSize: "15px" }}>How It Works</a><a href="#shop" style={{ color: "#4b5563", fontSize: "15px" }}>Pet Shop</a></div>
</div>

<div>
<h3 style={{ fontFamily: "var(--font-outfit), sans-serif", fontWeight: "700", fontSize: "16px", color: "#111827", margin: "0 0 16px" }}>Legal</h3>
<div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>{LEGAL.map(([href, label]) => (<Link key={href} href={href} style={{ color: "#4b5563", fontSize: "15px" }}>{label}</Link>))}<button onClick={() => setCookieOpen(true)} style={{ textAlign: "left", padding: "0", border: "0", background: "none", font: "inherit", color: "#4b5563", fontSize: "15px", cursor: "pointer" }}>Cookie Settings</button></div>
</div>

<div>
<h3 style={{ fontFamily: "var(--font-outfit), sans-serif", fontWeight: "700", fontSize: "16px", color: "#111827", margin: "0 0 16px" }}>Support</h3>
<div style={{ display: "flex", flexDirection: "column", gap: "12px" }}><a href="#contact" style={{ color: "#4b5563", fontSize: "15px" }}>Contact</a><button onClick={openBook} style={{ textAlign: "left", padding: "0", border: "0", background: "none", font: "inherit", color: "#4b5563", fontSize: "15px", cursor: "pointer" }}>Book a Visit</button><a href="tel:+919876543210" style={{ color: "#4b5563", fontSize: "15px" }}>+91 98765 43210</a></div>
</div>

<div style={{ minWidth: "0" }}>
<h3 style={{ fontFamily: "var(--font-outfit), sans-serif", fontWeight: "700", fontSize: "16px", color: "#111827", margin: "0 0 16px" }}>Stay Connected</h3>
<p style={{ margin: "0 0 14px", fontSize: "14px", lineHeight: "1.55", color: "#6b7280" }}>Pet care tips, launch news and offers, straight to your inbox.</p>
<form onSubmit={subscribe}>
<label htmlFor="ft-email" style={{ position: "absolute", width: "1px", height: "1px", overflow: "hidden", clip: "rect(0 0 0 0)" }}>Email address</label>
<input id="ft-email" type="email" required placeholder="Enter your email address" style={{ width: "100%", boxSizing: "border-box", height: "50px", border: "1px solid #d1d5db", borderRadius: "14px", padding: "0 16px", font: "inherit", fontSize: "15px", color: "#111827", background: "#f9fafb" }} />
<button type="submit" className="btn" style={{ marginTop: "10px", width: "100%", height: "50px", border: "0", borderRadius: "14px", background: "#059669", color: "#fff", font: "inherit", fontSize: "15px", fontWeight: "700", letterSpacing: ".06em", cursor: "pointer" }}>SUBSCRIBE</button>
</form>
</div>

</div>
<div style={{ marginTop: "48px", paddingTop: "22px", borderTop: "1px solid #e5e7eb", display: "flex", flexWrap: "wrap", gap: "12px", justifyContent: "space-between", alignItems: "center", fontSize: "14px", color: "#6b7280" }}>
<span>© 2026 GreenLane Paw. All rights reserved.</span>
<span style={{ fontWeight: "600", letterSpacing: ".12em", fontSize: "12px", color: "#047857" }}>AI-POWERED PET CARE, CONNECTED.</span>
</div>
</div>
</footer>

{bookOpen && (
<div className="bk-overlay" onClick={(e) => e.target === e.currentTarget && closeBook()}>
<div role="dialog" aria-modal="true" aria-labelledby="bk-title" className="bk-dialog">
{notBooked && (<form onSubmit={submitBook} className="bk-form">
<div className="bk-head">
<svg className="bk-head-paw" width="150" height="150" viewBox="0 0 24 24" fill="#065f46" aria-hidden="true"><ellipse cx="12" cy="16" rx="5" ry="4.2"></ellipse><circle cx="5.5" cy="10" r="2.2"></circle><circle cx="9.5" cy="5.8" r="2.2"></circle><circle cx="14.5" cy="5.8" r="2.2"></circle><circle cx="18.5" cy="10" r="2.2"></circle></svg>
<span className="bk-head-icon">{isEarly
  ? <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 2l2.2 5.8L20 10l-5.8 2.2L12 18l-2.2-5.8L4 10l5.8-2.2z"></path></svg>
  : <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="3"></rect><path d="M8 3v4M16 3v4M3 10h18"></path></svg>}</span>
<div className="bk-head-text">
<h2 id="bk-title">{bookTitle}</h2>
<p>{isEarly ? "Join the waitlist and be first to try GreenLane Paw when we launch." : "Tell us a little about you and your pet. We’ll call to confirm."}</p>
</div>
<button type="button" aria-label="Close" onClick={closeBook} className="bk-close"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"></path></svg></button>
</div>

<div className="bk-body">
<div className="bk-section">About you</div>
<div className="bk-grid">
<div className="bk-full"><label htmlFor="bk-service" className="bk-label">Service</label><select id="bk-service" name="service" value={bkSvc} onChange={(e) => setBkSvc(e.target.value)} className="bk-input">{SERVICES.map((o) => (<option key={o}>{o}</option>))}</select></div>
<div><label htmlFor="bk-name" className="bk-label">Your name <span className="bk-req" aria-hidden="true">*</span></label><input id="bk-name" name="name" type="text" required autoComplete="name" placeholder="Full name" className="bk-input" /></div>
<div><label htmlFor="bk-phone" className="bk-label">Phone <span className="bk-req" aria-hidden="true">*</span></label><input id="bk-phone" name="phone" type="tel" required autoComplete="tel" inputMode="tel" pattern="\+?[0-9 ]{10,}" title="Enter a valid phone number (at least 10 digits)" placeholder="+91 98765 43210" className="bk-input" /></div>
</div>

<div className="bk-section">Your pet</div>
<div className="bk-grid">
<div><label htmlFor="bk-pet" className="bk-label">Pet name</label><input id="bk-pet" name="pet" type="text" placeholder="e.g. Bruno" className="bk-input" /></div>
<fieldset className="bk-chips"><legend className="bk-label">Pet type</legend>{["Dog", "Cat", "Other"].map((t, ti) => (<label key={t} className="bk-chip"><input type="radio" name="petType" value={t} defaultChecked={ti === 0} /><span>{t}</span></label>))}</fieldset>
</div>

{!isEarly && (<>
<div className="bk-section">Preferred slot</div>
<div className="bk-grid">
<div><label htmlFor="bk-date" className="bk-label">Date</label><input id="bk-date" name="date" type="date" min={new Date().toLocaleDateString("en-CA")} className="bk-input" /></div>
<fieldset className="bk-chips"><legend className="bk-label">Time</legend>{["Morning", "Afternoon", "Evening"].map((t, ti) => (<label key={t} className="bk-chip"><input type="radio" name="time" value={t} defaultChecked={ti === 0} /><span>{t}</span></label>))}</fieldset>
</div>
</>)}

<div className="bk-full" style={{ marginTop: "16px" }}><label htmlFor="bk-note" className="bk-label">Anything we should know? <span style={{ fontWeight: 500, color: "#9ca3af" }}>(optional)</span></label><textarea id="bk-note" name="note" rows={3} placeholder={isEarly ? "What would you love GreenLane Paw to help with?" : "Symptoms, behaviour, special needs..."} className="bk-input bk-textarea"></textarea></div>
</div>

<div className="bk-foot">
<button type="submit" className="btn bk-submit">{isEarly ? "Join the Waitlist" : "Confirm Request"} <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"></path></svg></button>
<p className="bk-privacy"><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="4" y="11" width="16" height="10" rx="3"></rect><path d="M8 11V7a4 4 0 0 1 8 0v4"></path></svg>Your details are private and never shared.</p>
</div>
</form>)}
{booked && (
<div className="bk-done">
<button type="button" aria-label="Close" onClick={closeBook} className="bk-close bk-close-light"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"></path></svg></button>
<span className="bk-done-icon"><svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m5 12 5 5L20 7"></path></svg></span>
<h2 id="bk-title">{isEarly ? "You’re on the list!" : "Request received!"}</h2>
<p>{isEarly ? "Thank you for joining! We’ll let you know as soon as GreenLane Paw launches." : "Thank you! Your request has been received by the GreenLane Paw team. We’ll call you shortly to confirm."}</p>
<button type="button" onClick={closeBook} className="btn bk-submit" style={{ width: "auto", padding: "0 36px" }}>Done</button>
</div>
)}
</div>
</div>
)}

<CookieSettings open={cookieOpen} onClose={closeCookies} onSaved={toast} />

{toastMsg && (
<div role="status" aria-live="polite" style={{ position: "fixed", right: "20px", bottom: "20px", left: "auto", zIndex: "110", maxWidth: "min(380px, calc(100vw - 40px))", display: "flex", alignItems: "center", gap: "12px", background: "#064e3b", color: "#fff", padding: "14px 18px", borderRadius: "18px", boxShadow: "0 24px 40px -20px rgba(0,0,0,.55)", border: "1px solid rgba(110,231,183,.3)", fontSize: "14px", fontWeight: "500", lineHeight: "1.45", animation: "popIn .4s ease both" }}><span style={{ flex: "none", width: "26px", height: "26px", borderRadius: "50%", background: "#10b981", display: "grid", placeItems: "center" }}><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m5 12 5 5L20 7"></path></svg></span>{toastMsg}</div>
)}
</div>
  );
}
