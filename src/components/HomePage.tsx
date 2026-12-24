"use client";
/* eslint-disable @next/next/no-img-element -- plain <img> keeps the design's exact sizing */

import { Fragment, useCallback, useEffect, useRef, useState, type CSSProperties, type SubmitEvent } from "react";
import Link from "next/link";
import CookieSettings from "@/components/CookieSettings";
import ZunoLogo from "@/components/ZunoLogo";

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
  if (t.includes("early access") || t.includes("paw ai") || t.includes("explore zuno")) return SERVICES[0];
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
    return "Based on Bruno's sample profile, I can suggest balanced meal ideas for his breed, age and activity. For specific portions or dietary changes, check with a veterinary professional.";
  }
  if (q.includes("vaccine") || q.includes("booster")) {
    return "Bruno's sample profile shows a Rabies booster reminder in 5 days. I can help you organise his records before you speak with a veterinary professional.";
  }
  if (q.includes("water") || q.includes("hydration")) {
    return "Bruno's sample entry shows 1.2 L today. Keep fresh water available, and contact a veterinary professional if you notice a sudden change in how much he drinks.";
  }
  return "I can help organise Bruno's care information and suggest topics to discuss with a veterinary professional. This is a product preview, not veterinary advice.";
}

// Fill these in once confirmed; an empty value shows "Coming soon" in the contact card.
const CONTACT = {
  email: "hello@greenlanepaw.com",
  whatsapp: "", // [Official Business WhatsApp Number], e.g. "+91 00000 00000"
  address: "", // [Official Business Address]
  hours: "", // [Confirmed Support Days and Hours]
  phone: "", // [Official Support Phone Number]
};

// Rows of the "Get in touch" card, in the content doc's order. An empty value shows `pending`, or "Coming soon".
const digits = (s: string) => s.replace(/[^\d+]/g, "");
const CONTACT_ROWS: { label: string; value: string; href?: string; pending?: string; icon: string }[] = [
  { label: "EMAIL", value: CONTACT.email, href: `mailto:${CONTACT.email}`, icon: "M4 4h16a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2zM22 6l-10 7L2 6" },
  { label: "WHATSAPP", value: CONTACT.whatsapp, href: `https://wa.me/${digits(CONTACT.whatsapp).replace("+", "")}`, icon: "M21 11.5a8.4 8.4 0 0 1-12.5 7.4L3 21l2.1-5.4A8.4 8.4 0 1 1 21 11.5z" },
  { label: "PHONE", value: CONTACT.phone, href: `tel:${digits(CONTACT.phone)}`, icon: "M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z" },
  { label: "VISIT US", value: CONTACT.address, icon: "M21 10c0 7-9 13-9 13S3 17 3 10a9 9 0 0 1 18 0zM12 13a3 3 0 1 0 0-6 3 3 0 0 0 0 6z" },
  { label: "SUPPORT HOURS", value: CONTACT.hours, pending: "To be announced", icon: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 7v5l3 2" },
];

const NAV: [string, string][] = [
  ["#home", "Home"],
  ["#services", "Services"],
  ["#pawai", "Paw AI"],
  ["#shop", "Pet Shop"],
  ["#how", "How It Works"],
  ["#contact", "Contact"],
];

const LEGAL: [string, string][] = [
  ["/privacy-policy", "Privacy Policy"],
  ["/terms-and-conditions", "Terms of Service"],
  ["/privacy-policy#cookies", "Cookie Policy"],
];

const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

const week = [40, 52, 46, 70, 82, 60, 92].map((v, i) => ({
  day: days[i],
  h: v + "%",
  c: i === 4 ? "#114f3c" : "#a8b9a1",
  d: (0.3 + i * 0.1).toFixed(1) + "s",
}));

const wave = Array.from({ length: 36 }, (_, i) => ({
  h: 20 + Math.round(Math.abs(Math.sin(i * 1.7)) * 70) + "%",
  c: i > 22 && i < 27 ? "#d99a78" : i % 3 === 0 ? "#a8b9a1" : "#ffffff",
  dur: (0.8 + (i % 5) * 0.15).toFixed(2) + "s",
  d: ((i % 7) * 0.08).toFixed(2) + "s",
}));

// Brand paw badge: circled paw with a heart pad and whiskers (mustard / burnt orange, from the brand artwork).
function PawBadge({ color, size, rotate = 0, className, style }: { color: string; size: number; rotate?: number; className?: string; style?: CSSProperties }) {
  return (
    <svg className={className} width={size} height={Math.round(size * 0.8)} viewBox="0 0 80 64" fill="none" stroke={color} strokeWidth="3.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={style}>
      <g transform={`rotate(${rotate} 40 32)`}>
        <circle cx="40" cy="32" r="22"></circle>
        <ellipse cx="30" cy="27" rx="3" ry="4.2"></ellipse><ellipse cx="36.5" cy="21.5" rx="3" ry="4.2"></ellipse><ellipse cx="43.5" cy="21.5" rx="3" ry="4.2"></ellipse><ellipse cx="50" cy="27" rx="3" ry="4.2"></ellipse>
        <path d="M40 45.5c-6.5-4.5-9.5-7.5-9.5-11 0-3.2 2.3-5.5 5.2-5.5 1.9 0 3.3 1 4.3 2.8 1-1.8 2.4-2.8 4.3-2.8 2.9 0 5.2 2.3 5.2 5.5 0 3.5-3 6.5-9.5 11z"></path>
        <path d="M16 39l-10-2M17 44l-9 4M64 39l10-2M63 44l9 4"></path>
      </g>
    </svg>
  );
}

// Pet Shop categories (img = 3D icon from Microsoft Fluent Emoji, MIT licence) and shopping perks (icon = inner SVG of a 24x24 stroke icon)
const shopCats = [
  { t: "Food & Treats", d: "Explore everyday food, treats and nutrition products from participating sellers.", bg: "#f7e6dc", img: "/assets/shop/food.png" },
  { t: "Toys & Play", d: "Discover toys, interactive accessories and play essentials to keep your companion engaged.", bg: "#f4e4e0", img: "/assets/shop/toys.png" },
  { t: "Beds & Comfort", d: "Explore beds, mats, blankets and comfort accessories for your pet's rest and relaxation.", bg: "#eef2ec", img: "/assets/shop/beds.png" },
  { t: "Grooming", d: "Find shampoos, brushes and grooming essentials for your pet's everyday care.", bg: "#e2ecea", img: "/assets/shop/grooming.png" },
  { t: "Health & Care", d: "Discover pet-care essentials and products offered by participating sellers. Ask your veterinarian before using supplements or treatment-related products.", bg: "#f4e4e0", img: "/assets/shop/health.png" },
  { t: "Collars & Leashes", d: "Explore collars, harnesses, leashes and walking accessories for everyday adventures.", bg: "#e8ede4", img: "/assets/shop/collars.png" },
];
const shopPerks = [
  { t: "Convenient Delivery", d: "Explore delivery options offered by participating sellers.", icon: <><path d="M3 7h11v9H3zM14 10h4l3 3v3h-7"></path><circle cx="7" cy="18" r="2"></circle><circle cx="17" cy="18" r="2"></circle></> },
  { t: "Personalised Discovery", d: "Discover products based on your pet's profile and preferences.", icon: <><circle cx="11" cy="11" r="7"></circle><path d="m20 20-3.5-3.5"></path></> },
  { t: "Smart Assistance", d: "Use Paw AI to explore general product information and everyday pet-care questions.", icon: <><path d="M12 3l1.8 4.7L18.5 9.5l-4.7 1.8L12 16l-1.8-4.7L5.5 9.5l4.7-1.8z"></path></> },
  { t: "Connected Shopping", d: "Review product details, sellers, prices, delivery and return options before purchasing.", icon: <><path d="M6 7h12l1 14H5z"></path><path d="M9 7a3 3 0 0 1 6 0"></path></> },
];

// Paw AI mark: a friendly robot pup (antenna, glowing visor eyes, floppy ears) on a brand-green tile.
function PawAiLogo({ size = 40 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" role="img" aria-label="Paw AI" style={{ flex: "none", display: "block" }}>
      <defs>
        <linearGradient id="pawai-bg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#1f6a52"></stop>
          <stop offset=".55" stopColor="#114f3c"></stop>
          <stop offset="1" stopColor="#0a4431"></stop>
        </linearGradient>
        <linearGradient id="pawai-head" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffffff"></stop>
          <stop offset="1" stopColor="#efe7d6"></stop>
        </linearGradient>
        <radialGradient id="pawai-glow" cx=".5" cy=".5" r=".5">
          <stop offset="0" stopColor="#f6e0ae"></stop>
          <stop offset="1" stopColor="#d4b044"></stop>
        </radialGradient>
      </defs>
      <rect width="48" height="48" rx="15" fill="url(#pawai-bg)"></rect>
      <rect x=".75" y=".75" width="46.5" height="46.5" rx="14.25" fill="none" stroke="rgba(255,255,255,.18)" strokeWidth="1.5"></rect>
      {/* antenna */}
      <path d="M24 13.5V9.6" stroke="#f6e0ae" strokeWidth="1.8" strokeLinecap="round"></path>
      <circle cx="24" cy="8.2" r="3.2" fill="#d4b044" opacity=".35"></circle>
      <circle cx="24" cy="8.2" r="2" fill="url(#pawai-glow)"></circle>
      {/* floppy ears */}
      <path d="M14.6 16.4c-3.2-.4-5.6 2.2-5.6 6.4 0 3.5 1.6 6.6 3.6 7.6 1.3.6 2.4-.3 2.5-1.8l.6-9.6c.1-1.4-.1-2.4-1.1-2.6z" fill="#c4602f"></path>
      <path d="M33.4 16.4c3.2-.4 5.6 2.2 5.6 6.4 0 3.5-1.6 6.6-3.6 7.6-1.3.6-2.4-.3-2.5-1.8l-.6-9.6c-.1-1.4.1-2.4 1.1-2.6z" fill="#d4b044"></path>
      {/* head */}
      <rect x="13.5" y="13.5" width="21" height="20" rx="8" fill="url(#pawai-head)"></rect>
      {/* visor + glowing eyes */}
      <rect x="16" y="18.2" width="16" height="7.6" rx="3.8" fill="#0a4431"></rect>
      <rect x="18.6" y="20.3" width="3.4" height="3.4" rx="1.7" fill="#f6e0ae"></rect>
      <rect x="26" y="20.3" width="3.4" height="3.4" rx="1.7" fill="#f6e0ae"></rect>
      <circle cx="19.6" cy="21.2" r=".6" fill="#fff"></circle>
      <circle cx="27" cy="21.2" r=".6" fill="#fff"></circle>
      {/* muzzle + nose + smile */}
      <ellipse cx="24" cy="29.4" rx="4.2" ry="2.7" fill="#e8dcc3"></ellipse>
      <ellipse cx="24" cy="28.4" rx="1.5" ry="1.05" fill="#343b37"></ellipse>
      <path d="M22.4 30.3c.9.8 2.3.8 3.2 0" stroke="#343b37" strokeWidth=".9" strokeLinecap="round" fill="none"></path>
      {/* collar + tag */}
      <rect x="17.5" y="33.6" width="13" height="2.8" rx="1.4" fill="#c4602f"></rect>
      <circle cx="24" cy="38" r="1.9" fill="#d4b044"></circle>
      {/* AI sparkle */}
      <path d="M38.6 6.4l.9 2.1 2.1.9-2.1.9-.9 2.1-.9-2.1-2.1-.9 2.1-.9z" fill="#f6e0ae"></path>
    </svg>
  );
}

// Care Box banner art: a 3D deck of real pet photos (the HD Unsplash shots used in the hero). Every few seconds the
// front photo swipes away and tucks in at the back, the next one slowly zooms in, and the "Picked for" label follows.
// Tilts with the pointer; click or the dots to move on. Pauses on hover, off screen and with reduced motion.
const CARE_DECK = [
  { name: "Max", kind: "Beagle", src: "/assets/pet-beagle-hd.jpg", pos: "62% 45%", alt: "Tri-colour beagle sitting in front of a wooden door" },
  { name: "Luna", kind: "Persian cat", src: "/assets/pet-cat-hd.jpg", pos: "50% 38%", alt: "Fluffy white Persian cat with green eyes" },
  { name: "Coco", kind: "Mini lop rabbit", src: "/assets/pet-rabbit-hd.jpg", pos: "50% 55%", alt: "White and brown mini lop rabbit on grass" },
  { name: "Kiwi", kind: "Rainbow lorikeet", src: "/assets/pet-parrot-hd.jpg", pos: "35% 40%", alt: "Close-up of a rainbow lorikeet" },
  { name: "Nibbles", kind: "Dwarf hamster", src: "/assets/pet-hamster-hd.jpg", pos: "50% 50%", alt: "Dwarf hamster peeking out of a clear tube" },
];
const CARE_DECK_MS = 3400;
// Where a card sits by its place in the deck (0 = front). Cards past the third wait hidden at the back.
const deckSlot = (k: number) =>
  k === 0 ? "translate3d(0,0,0) rotate(0deg)" :
  k === 1 ? "translate3d(40px,-18px,-70px) rotate(8deg) scale(.95)" :
  k === 2 ? "translate3d(-40px,-30px,-140px) rotate(-9deg) scale(.9)" :
  "translate3d(0,-40px,-200px) scale(.86)";

function CareBoxPet() {
  const [active, setActive] = useState(0);
  const [leaving, setLeaving] = useState(-1);
  const [paused, setPaused] = useState(false);
  const [onScreen, setOnScreen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const tiltRef = useRef<HTMLDivElement>(null);
  const activeRef = useRef(0);
  const n = CARE_DECK.length;
  const go = useCallback((to: number) => {
    const cur = activeRef.current;
    if (to === cur) return;
    activeRef.current = to;
    setLeaving(cur);
    setActive(to);
  }, []);
  const next = useCallback(() => go((activeRef.current + 1) % n), [go, n]);
  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setOnScreen(e.isIntersecting));
    io.observe(el);
    return () => io.disconnect();
  }, []);
  useEffect(() => {
    if (paused || !onScreen || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = window.setInterval(next, CARE_DECK_MS);
    return () => clearInterval(t);
  }, [paused, onScreen, next]);
  const tilt = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = tiltRef.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    el.style.setProperty("--rx", `${(-y * 14).toFixed(2)}deg`);
    el.style.setProperty("--ry", `${(x * 18).toFixed(2)}deg`);
    el.style.setProperty("--gx", `${(x + 0.5) * 100}%`);
    el.style.setProperty("--gy", `${(y + 0.5) * 100}%`);
  };
  const reset = () => {
    setPaused(false);
    const el = tiltRef.current;
    if (!el) return;
    el.style.setProperty("--rx", "0deg");
    el.style.setProperty("--ry", "0deg");
  };
  const pet = CARE_DECK[active];
  return (
    <div className="deck" ref={rootRef} onMouseEnter={() => setPaused(true)} onMouseMove={tilt} onMouseLeave={reset}>
      <div className="deck-float">
        <div className="deck-tilt" ref={tiltRef}>
          <span className="deck-glow" aria-hidden="true"></span>
          {CARE_DECK.map((p, i) => {
            const k = (i - active + n) % n;
            const out = i === leaving;
            return (
              <figure
                key={p.src}
                className={`deck-card${k === 0 ? " is-front" : ""}${out ? " is-leaving" : ""}`}
                style={{ transform: deckSlot(k), zIndex: out ? n + 1 : n - k, opacity: k > 2 && !out ? 0 : 1 }}
                onAnimationEnd={() => out && setLeaving(-1)}
                onClick={next}
                aria-hidden={k !== 0}
              >
                <img src={p.src} alt={p.alt} style={{ objectPosition: p.pos }} loading="lazy" decoding="async" />
                <span className="deck-shine" aria-hidden="true"></span>
                <figcaption><strong>{p.name}</strong><span>{p.kind}</span></figcaption>
              </figure>
            );
          })}
          <span key={pet.name} className="deck-chip" aria-live="polite"><svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2l2.2 5.8L20 10l-5.8 2.2L12 18l-2.2-5.8L4 10l5.8-2.2z"></path></svg>Picked for {pet.name}</span>
        </div>
      </div>
      <span className="deck-shadow" aria-hidden="true"></span>
      <div className="deck-dots" role="group" aria-label="Choose a pet">
        {CARE_DECK.map((p, i) => (
          <button key={p.name} type="button" className={i === active ? "is-on" : ""} aria-label={`Show ${p.name}, ${p.kind}`} aria-pressed={i === active} onClick={() => go(i)}></button>
        ))}
      </div>
    </div>
  );
}

const petData = [
  // Free HD photos from Unsplash (Unsplash License): Artem Beliaikin, Daniel Gomez, Sandy Millar, David Clode.
  { name: "Max, tri-colour beagle", thumb: "/assets/pet-beagle-thumb.jpg", big: "/assets/pet-beagle-hd.jpg", alt: "Tri-colour beagle sitting in front of a wooden door", photo: true, pos: "62% 45%", weight: "11.2 kg", act: "84%", score: 93 },
  { name: "Luna, Persian cat", thumb: "/assets/pet-cat-thumb.jpg", big: "/assets/pet-cat-hd.jpg", alt: "Fluffy white Persian cat with green eyes", photo: true, pos: "50% 38%", weight: "4.6 kg", act: "72%", score: 92 },
  { name: "Coco, mini lop rabbit", thumb: "/assets/pet-rabbit-thumb.jpg", big: "/assets/pet-rabbit-hd.jpg", alt: "White and brown mini lop rabbit on grass", photo: true, pos: "50% 55%", weight: "2.1 kg", act: "68%", score: 88 },
  { name: "Kiwi, rainbow lorikeet", thumb: "/assets/pet-parrot-thumb.jpg", big: "/assets/pet-parrot-hd.jpg", alt: "Close-up of a rainbow lorikeet", photo: true, pos: "35% 40%", weight: "130 g", act: "90%", score: 95 },
  { name: "Nibbles, dwarf hamster", thumb: "/assets/pet-hamster-thumb.jpg", big: "/assets/pet-hamster-hd.jpg", alt: "Dwarf hamster peeking out of a clear tube", photo: true, pos: "50% 50%", weight: "45 g", act: "85%", score: 90 },
];

// Sample daily routine per pet (same order as petData). done = ticked when the page loads.
const careData = [
  [{ t: "Morning walk · 30 min", at: "7:30 AM", done: true }, { t: "Breakfast · measured portion", at: "8:00 AM", done: true }, { t: "Fresh water refill", at: "1:00 PM", done: false }, { t: "Evening grooming & brushing", at: "6:30 PM", done: false }],
  [{ t: "Breakfast · wet food portion", at: "7:00 AM", done: true }, { t: "Daily coat brushing", at: "9:00 AM", done: false }, { t: "Play session · 15 min", at: "5:00 PM", done: false }, { t: "Litter box clean", at: "8:00 PM", done: false }],
  [{ t: "Fresh hay & greens", at: "7:30 AM", done: true }, { t: "Run-around time · 1 hr", at: "11:00 AM", done: true }, { t: "Water bottle check", at: "2:00 PM", done: false }, { t: "Nail & teeth check", at: "6:00 PM", done: false }],
  [{ t: "Fresh nectar & fruit", at: "7:00 AM", done: true }, { t: "Out-of-cage flight time", at: "10:00 AM", done: false }, { t: "Bath spray", at: "3:00 PM", done: false }, { t: "Cage clean & cover", at: "7:30 PM", done: false }],
  [{ t: "Food & water top-up", at: "8:00 AM", done: true }, { t: "Spot-clean bedding", at: "12:00 PM", done: false }, { t: "Wheel & toy check", at: "6:00 PM", done: false }, { t: "Evening handling · 10 min", at: "9:00 PM", done: false }],
];

const T = [
  ["#114f3c", "#dfe7db"],
  ["#114f3c", "#e2ecea"],
  ["#4f6b4a", "#e8ede4"],
  ["#a85f3f", "#f7e6dc"],
  ["#9a5a50", "#f4e4e0"],
];

const svcData = [
  ["Pet Consultation", "Online & In-Clinic Veterinary Care", "Connect with veterinary professionals for consultations and appointments. Find suitable care options and prepare important information before your visit.", "M6 3v5a5 5 0 0 0 10 0V3M11 13v2a5 5 0 0 0 10 0v-2M19 11a2 2 0 1 0 4 0a2 2 0 1 0-4 0"],
  ["Pet Grooming", "Spa, Styling & Everyday Care", "Discover grooming professionals offering bathing, trimming, styling and other essential grooming services for your pet.", "M6 9a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM6 21a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM20 4 8.1 15.9M14.5 14.5 20 20M8.1 8.1 12 12"],
  ["Pet Training", "Behaviour, Learning & Obedience", "Explore training professionals who can support your pet's learning, socialisation, behaviour and everyday development.", "M22 10 12 5 2 10l10 5 10-5zM6 12v5c3 3 9 3 12 0v-5"],
  ["Pet Sitting", "Care When You're Away", "Find pet sitters and care providers who can help look after your companion while you're travelling, working or away from home.", "M3 10l9-7 9 7v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1zM12 17s-3-1.8-3-3.6a1.6 1.6 0 0 1 3-.9 1.6 1.6 0 0 1 3 .9c0 1.8-3 3.6-3 3.6z"],
  ["Pet Profile", "Your Pet's Connected Care Record", "Keep important pet information organised, including profile details, medical history, vaccinations, prescriptions and appointment records.", "M3 5h18v14H3zM7 10a2 2 0 1 0 4 0 2 2 0 0 0-4 0M6 16c.5-1.5 2-2.5 3-2.5s2.5 1 3 2.5M14 9h4M14 13h4"],
  ["Pet Boarding", "Comfortable Stays & Trusted Care", "Discover participating boarding facilities offering accommodation and care options when your pet needs a place to stay.", "M3 18V8M3 13h18v5M21 13a3 3 0 0 0-3-3h-7v3M5 10a2 2 0 1 0 4 0 2 2 0 0 0-4 0"],
  ["Pet Travel", "Journeys Made More Pet-Friendly", "Explore pet-friendly travel information, services and resources to help you prepare for journeys with your companion.", "M10.5 13.5 3 21M17.8 19.2 16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-.5-.1-.9.1-1.1.5l-.3.5c-.2.5-.1 1 .3 1.3L9 12l-2 3H4l-1 1 3 2 2 3 1-1v-3l3-2 3.5 5.3c.3.4.8.5 1.3.3l.5-.2c.4-.3.6-.7.5-1.2z"],
  ["Pet Memorial", "Honouring Every Memory", "Discover memorial and remembrance services that help you celebrate the life and special memories you shared with your pet.", "M12 21s-8-5.2-8-11a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 10c0 5.8-8 11-8 11z"],
  ["Pet Cab", "Pet-Friendly Transportation", "Find pet-friendly transport for veterinary visits, grooming appointments and other pet-related journeys.", "M5 17h14M5 17a2 2 0 1 0 4 0 2 2 0 0 0-4 0M15 17a2 2 0 1 0 4 0 2 2 0 0 0-4 0M3 17v-5l2-5h14l2 5v5M3 12h18"],
  ["Pet Photography", "Capture Their Special Moments", "Discover professional pet photographers and create lasting memories of the moments you share with your companion.", "M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2zM8 13a4 4 0 1 0 8 0 4 4 0 0 0-8 0"],
  ["Pet Wellness", "Preventive & Everyday Well-being", "Explore wellness services, routine check-ups and preventive care options that support your pet's overall well-being.", "M22 12h-4l-3 9L9 3l-3 9H2"],
  ["Pet Walking", "Exercise, Exploration & Outdoor Care", "Connect with pet walkers offering regular walks, exercise and outdoor activities to keep your companion active.", "M11 4a2 2 0 1 0 4 0 2 2 0 0 0-4 0M8 21l3-6 3 2v4M7 12l3-4 4 1 3 3M17 12l3 9"],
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
  const [scrolled, setScrolled] = useState(false);
  const [activeHref, setActiveHref] = useState("#home");
  const [showTop, setShowTop] = useState(false);
  // While a nav click is smooth-scrolling, keep the clicked link active instead of flicking through every section passed.
  const navLock = useRef<string | null>(null);
  const navLockTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const closeCookies = useCallback(() => setCookieOpen(false), []);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [chat, setChat] = useState<{ user: boolean; text: string }[]>([]);
  const [typing, setTyping] = useState(false);
  const [chatInput, setChatInput] = useState("");
  const chatRef = useRef<HTMLDivElement>(null);

  const pets = petData.map((p, i) => ({
    ...p,
    on: i === sel,
    border: i === sel ? "3px solid #1f6a52" : "2px solid #fff",
    shadow: i === sel ? "0 10px 24px -10px rgba(17,79,60,.6)" : "0 8px 20px -12px rgba(52,59,55,.4)",
    scale: i === sel ? "scale(1.06)" : "scale(1)",
    pick: () => setSel(i),
  }));
  const cur = petData[sel];

  const svcShown = svcOpen ? svcAll : svcAll.slice(0, 8);
  const svcLabel = svcOpen ? "Show Less" : "Explore All Services";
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
  const [careDone, setCareDone] = useState(() => careData.map((list) => list.map((c) => c.done)));
  const toggleCare = (pi: number, ci: number) => setCareDone((all) => all.map((list, i) => (i === pi ? list.map((d, j) => (j === ci ? !d : d)) : list)));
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

  // Header: add a shadow and tighten it once the page has scrolled.
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const toast = (msg: string) => {
    setToastMsg(msg);
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToastMsg(""), 4000);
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
    toast("Subscribed! Welcome to the Zuno PetCare community.");
  };

  // Nav click: close the mobile menu first, then scroll ourselves (the default jump is lost when the menu collapses on mobile).
  const goTo = (e: { preventDefault: () => void }, href: string) => {
    const target = document.getElementById(href.slice(1));
    if (!target) return;
    e.preventDefault();
    setMenuOpen(false);
    setActiveHref(href);
    navLock.current = href;
    if (navLockTimer.current) clearTimeout(navLockTimer.current);
    navLockTimer.current = setTimeout(() => { navLock.current = null; }, 1200);
    // Wait one tick so the collapsed mobile menu no longer affects layout before scrolling.
    setTimeout(() => {
      target.scrollIntoView({ behavior: "smooth", block: "start" });
      history.replaceState(null, "", href);
    }, 0);
  };

  // Scroll spy: highlight the nav link of the section in view, and show the back-to-top button.
  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      setShowTop(window.scrollY > 600);
      if (navLock.current) return;
      const line = window.scrollY + 140;
      let cur = NAV[0][0];
      let best = -Infinity;
      for (const [href] of NAV) {
        const el = document.getElementById(href.slice(1));
        if (!el) continue;
        const top = el.getBoundingClientRect().top + window.scrollY;
        if (top <= line && top > best) { best = top; cur = href; }
      }
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) cur = NAV[NAV.length - 1][0];
      setActiveHref(cur);
    };
    const onScroll = () => {
      if (navLock.current) {
        // Release the lock once scrolling has been idle for a moment.
        if (navLockTimer.current) clearTimeout(navLockTimer.current);
        navLockTimer.current = setTimeout(() => { navLock.current = null; update(); }, 180);
      }
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => { window.removeEventListener("scroll", onScroll); window.removeEventListener("resize", onScroll); if (frame) cancelAnimationFrame(frame); if (navLockTimer.current) clearTimeout(navLockTimer.current); };
  }, []);

  useEffect(() => {
    const el = chatRef.current;
    if (el && (chat.length || typing)) el.scrollTop = el.scrollHeight;
  }, [chat, typing]);

  return (
<div style={{ fontFamily: "var(--font-inter), system-ui, sans-serif", color: "#3f4742", background: "#f6f2e9", position: "relative", overflowX: "clip" }}>

{/* Header: stays pinned to the top while the page scrolls underneath */}
<div className={scrolled ? "site-header-bar is-scrolled" : "site-header-bar"}>
<div className="site-header-inner">
<header className="site-header">
<a href="#home" aria-label="Zuno PetCare home" className="site-logo"><ZunoLogo tone="light" size={34} /></a>
<nav aria-label="Main" id="main-nav" className={menuOpen ? "main-nav is-open" : "main-nav"}>
{NAV.map(([href, label]) => (
<a key={href} href={href} data-label={label} onClick={(e) => goTo(e, href)} aria-current={href === activeHref ? "location" : undefined} className={href === activeHref ? "nav-link is-active" : "nav-link"}>{label}</a>
))}
<button type="button" className="btn nav-cta" onClick={() => { setMenuOpen(false); openEarly(); }}>Get Early Access</button>
</nav>
<div className="site-actions">
<button className="btn early-btn" onClick={openEarly}><svg width="18" height="18" viewBox="0 0 24 24" fill="#d99a78" aria-hidden="true"><ellipse cx="12" cy="16" rx="5" ry="4.2"></ellipse><circle cx="5.5" cy="10" r="2.2"></circle><circle cx="9.5" cy="5.8" r="2.2"></circle><circle cx="14.5" cy="5.8" r="2.2"></circle><circle cx="18.5" cy="10" r="2.2"></circle></svg>Get Early Access</button>
<button type="button" className="menu-btn" aria-label={menuOpen ? "Close menu" : "Open menu"} aria-expanded={menuOpen} aria-controls="main-nav" onClick={() => setMenuOpen((o) => !o)}><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">{menuOpen ? <path d="M6 6l12 12M18 6 6 18"></path> : <path d="M4 7h16M4 12h16M4 17h16"></path>}</svg></button>
</div>
</header>
</div>
</div>

{/* Header + Hero (dashboard style) */}
<section id="home" style={{ position: "relative", background: "#fff", padding: "0 20px 40px", overflow: "hidden" }}>
<svg width="46" height="46" viewBox="0 0 24 24" aria-hidden="true" style={{ position: "absolute", left: "8%", top: "120px", animation: "leaf 9s linear infinite" }}><path d="M4 20C4 10 10 4 20 4c0 10-6 16-16 16z" fill="#a8b9a1"></path><path d="M4 20 14 10" stroke="#114f3c" strokeWidth="1.5"></path></svg>
<svg width="34" height="34" viewBox="0 0 24 24" aria-hidden="true" style={{ position: "absolute", left: "46%", top: "40px", animation: "leaf 11s 2s linear infinite" }}><path d="M4 20C4 10 10 4 20 4c0 10-6 16-16 16z" fill="#a8b9a1"></path><path d="M4 20 14 10" stroke="#114f3c" strokeWidth="1.5"></path></svg>
<svg width="40" height="40" viewBox="0 0 24 24" aria-hidden="true" style={{ position: "absolute", right: "6%", top: "60px", animation: "leaf 10s 4s linear infinite" }}><path d="M4 20C4 10 10 4 20 4c0 10-6 16-16 16z" fill="#1f6a52"></path><path d="M4 20 14 10" stroke="#114f3c" strokeWidth="1.5"></path></svg>
<div style={{ position: "relative", maxWidth: "1320px", margin: "0 auto", padding: "0 8px" }}>

<div style={{ display: "flex", flexWrap: "wrap", gap: "28px 48px", marginTop: "30px" }}>
{/* Left: headline + dashboard cards */}
<div className="hero-left" style={{ flex: "1 1 520px", minWidth: "0", position: "relative", display: "flex", flexDirection: "column" }}>
<h1 style={{ fontFamily: "var(--font-inter), sans-serif", fontWeight: "800", fontSize: "clamp(42px, 5vw, 70px)", lineHeight: "1", letterSpacing: "-.03em", color: "#343b37", margin: "8px 0 18px", animation: "fadeUp .8s .15s ease both" }}>Your Pet&apos;s Health,<br /><span className="paw-duo-inline" style={{ color: "#b5704f", whiteSpace: "nowrap" }}>Smarter with AI.</span></h1>
<p style={{ fontSize: "19px", lineHeight: "1.5", color: "#4a524d", margin: "0 0 16px", maxWidth: "600px", animation: "fadeUp .8s .3s ease both" }}>A smarter way to care for your pet, all in one connected platform.</p>
<p style={{ fontSize: "17px", lineHeight: "1.7", color: "#5f6862", margin: "0", maxWidth: "600px", animation: "fadeUp .8s .38s ease both" }}>Zuno PetCare brings pet information, AI-powered assistance and everyday care services together in one convenient place. Manage your pet&apos;s profile, keep important information organised, explore helpful guidance and discover pet-care services for every stage of their life.</p>
<div style={{ display: "flex", flexWrap: "wrap", gap: "12px", margin: "28px 0 0", animation: "fadeUp .8s .45s ease both" }}>
<a href="#services" className="btn" style={{ display: "inline-flex", alignItems: "center", gap: "8px", background: "#114f3c", color: "#fff", fontWeight: "600", fontSize: "15px", padding: "14px 24px", borderRadius: "999px" }}>Explore Zuno PetCare <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"></path></svg></a>
<button className="btn" onClick={openEarly} style={{ display: "inline-flex", alignItems: "center", gap: "8px", background: "#fff", color: "#114f3c", font: "inherit", fontWeight: "600", fontSize: "15px", padding: "13px 24px", borderRadius: "999px", border: "1.5px solid #c5d3bf", cursor: "pointer" }}>Get Early Access</button>
</div>

<div className="hero-quick" style={{ marginTop: "auto", paddingTop: "28px", display: "grid", gridTemplateColumns: "repeat(4, minmax(0, 1fr))", gap: "12px" }}>

<div className="lift q-box" style={{ background: "#fff", borderRadius: "18px", padding: "16px", display: "flex", flexDirection: "column", gap: "10px", border: "1px solid #ebe6da", animation: "fadeUp .8s .3s ease both" }}>
<div style={{ display: "flex", alignItems: "center", gap: "8px" }}><span style={{ flex: "none", width: "26px", height: "26px", borderRadius: "8px", background: "#e2ecea", color: "#114f3c", display: "grid", placeItems: "center" }}><svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 21s-7-4.4-9.3-9A5.5 5.5 0 0 1 12 6a5.5 5.5 0 0 1 9.3 6c-2.3 4.6-9.3 9-9.3 9z"></path></svg></span><h2 style={{ fontSize: "13px", fontWeight: "600", color: "#4a524d", margin: "0", lineHeight: "1.2", minWidth: "0" }}>Wellness Overview</h2></div>
<div style={{ fontFamily: "var(--font-inter), sans-serif", fontSize: "20px", fontWeight: "800", lineHeight: "1.1", color: "#114f3c" }}>Looking Good</div>
<span style={{ fontSize: "11px", color: "#5f6862" }}>Sample data</span>
</div>

<div className="lift q-box" style={{ background: "#fff", borderRadius: "18px", padding: "16px", display: "flex", flexDirection: "column", gap: "10px", border: "1px solid #ebe6da", animation: "fadeUp .8s .38s ease both" }}>
<div style={{ display: "flex", alignItems: "center", gap: "8px" }}><span style={{ flex: "none", width: "26px", height: "26px", borderRadius: "8px", background: "#eef2ec", color: "#114f3c", display: "grid", placeItems: "center" }}><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true"><circle cx="14" cy="4" r="2"></circle><path d="M8 21l3-6 3 2v4M7 12l3-4 4 1 3 3"></path></svg></span><h2 style={{ fontSize: "13px", fontWeight: "600", color: "#4a524d", margin: "0" }}>Activity</h2></div>
<div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
<span style={{ fontFamily: "var(--font-inter), sans-serif", fontSize: "20px", fontWeight: "800", lineHeight: "1.1", color: "#114f3c" }}>This Week</span>
<span role="img" aria-label="Activity over the last 7 days" style={{ display: "flex", alignItems: "flex-end", gap: "3px", height: "24px", maxWidth: "110px" }}>
{week.map((w, wi) => (<span key={wi} title={w.day} style={{ flex: "1", height: w.h, background: w.c, borderRadius: "2px", transformOrigin: "bottom", animation: `grow 1s ${w.d} ease-out both` }}></span>))}
</span>
</div>
<span style={{ fontSize: "11px", color: "#5f6862" }}>Sample data</span>
</div>

<div className="lift q-box" style={{ background: "#fff", borderRadius: "18px", padding: "16px", display: "flex", flexDirection: "column", gap: "10px", border: "1px solid #ebe6da", animation: "fadeUp .8s .46s ease both" }}>
<div style={{ display: "flex", alignItems: "center", gap: "8px" }}><span style={{ flex: "none", width: "26px", height: "26px", borderRadius: "8px", background: "#114f3c", color: "#fff", display: "grid", placeItems: "center" }}><svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2l2.2 6.6L21 11l-6.8 2.4L12 20l-2.2-6.6L3 11l6.8-2.4z"></path></svg></span><h2 style={{ fontSize: "13px", fontWeight: "600", color: "#4a524d", margin: "0", lineHeight: "1.2", minWidth: "0", whiteSpace: "nowrap" }}>Paw AI Care</h2></div>
<div style={{ display: "flex", alignItems: "center", gap: "8px" }}><span style={{ position: "relative", width: "8px", height: "8px", borderRadius: "50%", background: "#1f6a52", animation: "pulse 1.8s infinite" }}></span><span style={{ fontFamily: "var(--font-inter), sans-serif", fontSize: "20px", fontWeight: "800", lineHeight: "1.1", color: "#114f3c" }}>Available</span></div>
<span style={{ fontSize: "11px", color: "#5f6862" }}>Sample data</span>
</div>

<div className="lift q-box" style={{ background: "#fff", borderRadius: "18px", padding: "16px", display: "flex", flexDirection: "column", gap: "10px", border: "1px solid #ebe6da", animation: "fadeUp .8s .54s ease both" }}>
<div style={{ display: "flex", alignItems: "center", gap: "8px" }}><span style={{ flex: "none", width: "26px", height: "26px", borderRadius: "8px", background: "#fbf1ea", color: "#b5704f", display: "grid", placeItems: "center" }}><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true"><path d="M6 3v6a4 4 0 0 0 8 0V3M10 13v3a5 5 0 0 0 10 0v-2"></path><circle cx="20" cy="12" r="2"></circle></svg></span><h2 style={{ fontSize: "13px", fontWeight: "600", color: "#4a524d", margin: "0", lineHeight: "1.2", minWidth: "0", whiteSpace: "nowrap" }}>Vet Care</h2></div>
<div style={{ fontFamily: "var(--font-inter), sans-serif", fontSize: "20px", fontWeight: "800", lineHeight: "1.1", color: "#114f3c" }}>Explore Services</div>
</div>
</div>


</div>

{/* Right: pet scanner + recent updates */}
<div className="hero-right" style={{ flex: "1 1 560px", minWidth: "0", display: "flex", flexDirection: "column", gap: "16px", alignSelf: "stretch" }}>
<div className="pet-stage pet-bento" style={{ display: "flex", flexDirection: "column", gap: "14px", animation: "fadeUp .8s .2s ease both" }}>

<div className="pet-card" style={{ position: "relative", borderRadius: "30px", overflow: "hidden", background: "#fff", border: "1px solid #e6e0d3", boxShadow: "0 30px 50px -34px rgba(17,79,60,.6)" }}>
<div className="bento-photo" style={{ position: "relative", height: "400px", background: "#dfe7db" }}>
{pets.map((p, pi) => (<Fragment key={pi}>
{p.on && <img src={p.big} alt={p.alt} style={{ position: "absolute", inset: "0", width: "100%", height: "100%", objectFit: "cover", objectPosition: p.pos, animation: "fadeUp .6s ease both" }} />}
</Fragment>))}
<div aria-hidden="true" style={{ position: "absolute", left: "0", right: "0", height: "2px", background: "linear-gradient(90deg, transparent, rgba(246,242,233,.9) 20%, rgba(246,242,233,.9) 80%, transparent)", boxShadow: "0 0 18px 4px rgba(217,154,120,.45)", animation: "bentoScan 3.6s ease-in-out infinite alternate" }}></div>
<span style={{ position: "absolute", left: "18px", top: "18px", display: "inline-flex", alignItems: "center", gap: "8px", padding: "7px 12px", borderRadius: "999px", background: "rgba(255,255,255,.9)", backdropFilter: "blur(8px)", fontSize: "12px", fontWeight: "700", color: "#114f3c" }}><span style={{ position: "relative", width: "8px", height: "8px", borderRadius: "50%", background: "#d99a78" }}><span style={{ position: "absolute", inset: "-4px", borderRadius: "50%", border: "2px solid rgba(217,154,120,.55)", animation: "ring 1.6s ease-out infinite" }}></span></span>Paw AI · Sample Data</span>
<div style={{ position: "absolute", left: "24px", right: "24px", bottom: "46px", color: "#fff", textShadow: "0 2px 12px rgba(0,0,0,.45)" }}>
<div style={{ fontFamily: "var(--font-inter), sans-serif", fontWeight: "800", fontSize: "32px", lineHeight: "1.05" }}>{cur.name.split(", ")[0]}</div>
<div style={{ marginTop: "4px", fontSize: "14px", color: "#fff", textTransform: "capitalize" }}>{cur.name.split(", ")[1]}</div>
</div>
</div>

<div className="pet-stats" style={{ position: "relative", zIndex: 1, marginTop: "-26px", background: "#fff", borderRadius: "26px 26px 0 0", padding: "22px 18px 18px", display: "grid", gridTemplateColumns: "1.15fr 1fr 1fr", gap: "12px" }}>
<span aria-hidden="true" style={{ position: "absolute", left: "50%", top: "9px", width: "40px", height: "4px", marginLeft: "-20px", borderRadius: "999px", background: "#e6e0d3" }}></span>

<div className="bento-score paw-art paw-art--sm" style={{ position: "relative", borderRadius: "20px", padding: "14px", background: "#114f3c", color: "#fff", display: "flex", alignItems: "center", gap: "12px", overflow: "hidden" }}>
<svg width="62" height="62" viewBox="0 0 104 104" aria-hidden="true" style={{ flex: "none" }}><circle cx="52" cy="52" r="42" fill="none" stroke="rgba(246,242,233,.14)" strokeWidth="10"></circle><circle cx="52" cy="52" r="42" fill="none" stroke="#d99a78" strokeWidth="10" strokeLinecap="round" strokeDasharray={`${(cur.score / 100) * 263.9} 263.9`} transform="rotate(-90 52 52)" style={{ transition: "stroke-dasharray .8s ease" }}></circle><text x="52" y="62" textAnchor="middle" fill="#fff" style={{ fontFamily: "var(--font-inter), sans-serif", fontWeight: 800, fontSize: "30px" }}>{cur.score}</text></svg>
<span><span style={{ display: "block", fontFamily: "var(--font-inter), sans-serif", fontWeight: "700", fontSize: "15px", lineHeight: "1.2" }}>Wellness Score</span><span style={{ fontSize: "12px", color: "#a8b9a1" }}>This week</span></span>
</div>

<div className="bento-weight" style={{ borderRadius: "20px", padding: "14px", background: "#f6f2e9", display: "flex", flexDirection: "column", justifyContent: "space-between", gap: "6px" }}>
<div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}><span style={{ fontSize: "13px", fontWeight: "600", color: "#5f6862" }}>Weight</span><span style={{ width: "28px", height: "28px", borderRadius: "9px", background: "#fff", color: "#114f3c", display: "grid", placeItems: "center" }}><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="4" y="4" width="16" height="16" rx="4"></rect><path d="M9 10a3 3 0 0 1 6 0M12 10l1.5-2"></path></svg></span></div>
<div style={{ fontFamily: "var(--font-inter), sans-serif", fontWeight: "800", fontSize: "22px", lineHeight: "1", color: "#343b37" }}>{cur.weight}</div>
<svg width="100%" height="22" viewBox="0 0 120 34" preserveAspectRatio="none" aria-hidden="true"><path d="M2 28 L22 22 L40 25 L62 13 L82 16 L100 8 L118 4" fill="none" stroke="#b5704f" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke"></path><path d="M2 28 L22 22 L40 25 L62 13 L82 16 L100 8 L118 4 L118 34 L2 34 Z" fill="rgba(217,154,120,.16)"></path></svg>
</div>

<div className="bento-act" style={{ borderRadius: "20px", padding: "14px", background: "#f7e6dc", display: "flex", flexDirection: "column", justifyContent: "space-between", gap: "6px" }}>
<span style={{ fontSize: "13px", fontWeight: "600", color: "#8f4f2f" }}>Activity</span>
<span style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between", gap: "8px" }}>
<span style={{ fontFamily: "var(--font-inter), sans-serif", fontWeight: "800", fontSize: "22px", lineHeight: "1", color: "#343b37" }}>{cur.act}</span>
<span aria-hidden="true" style={{ display: "flex", alignItems: "flex-end", gap: "4px", height: "28px" }}><span style={{ width: "6px", height: "45%", borderRadius: "3px", background: "#efcbb6", transformOrigin: "bottom", animation: "eq 1.1s ease-in-out infinite" }}></span><span style={{ width: "6px", height: "70%", borderRadius: "3px", background: "#d99a78", transformOrigin: "bottom", animation: "eq 1.1s .2s ease-in-out infinite" }}></span><span style={{ width: "6px", height: "100%", borderRadius: "3px", background: "#b5704f", transformOrigin: "bottom", animation: "eq 1.1s .4s ease-in-out infinite" }}></span></span>
</span>
<span aria-hidden="true" style={{ height: "5px", borderRadius: "999px", background: "rgba(181,112,79,.18)", overflow: "hidden" }}><span style={{ display: "block", width: cur.act, height: "100%", borderRadius: "999px", background: "#b5704f", transition: "width .6s ease" }}></span></span>
</div>
</div>
</div>

<div className="bento-pets" role="group" aria-label="Choose a pet" style={{ display: "grid", gridTemplateColumns: "repeat(5, minmax(0, 1fr))", gap: "6px", padding: "6px", borderRadius: "22px", background: "#f6f2e9", border: "1px solid #e6e0d3" }}>
{pets.map((p, pi) => (<Fragment key={pi}>
<button aria-label={p.name} title={p.name} aria-pressed={p.on} onClick={p.pick} className={p.on ? "bento-pet is-on" : "bento-pet"}><span className="bento-pet-av"><img src={p.thumb} alt="" /></span><span className="bento-pet-name">{p.name.split(", ")[0]}</span></button>
</Fragment>))}
</div>
</div>
{/* Recent Updates + Today's Care Plan: hidden for now, uncomment to restore.
<div className="lift" style={{ background: "#fff", borderRadius: "24px", padding: "20px", boxShadow: "0 12px 30px -20px rgba(52,59,55,.25)", animation: "fadeUp .8s .7s ease both" }}>
<div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "8px" }}><h2 style={{ fontFamily: "var(--font-inter), sans-serif", fontSize: "20px", fontWeight: "700", color: "#343b37", margin: "0" }}>Recent Updates</h2></div>
<div style={{ display: "flex", alignItems: "center", gap: "14px", padding: "12px 0", borderBottom: "1px solid #efeadf" }}><span style={{ flex: "none", width: "42px", height: "42px", borderRadius: "12px", background: "#fbf1ea", display: "grid", placeItems: "center" }}><PawBadge color="#c4602f" size={36} /></span><span style={{ flex: "1", minWidth: "0" }}><span style={{ display: "block", fontWeight: "600", color: "#343b37", fontSize: "15px" }}>Daily Walk Completed</span><span style={{ fontSize: "13px", color: "#5f6862" }}>30 minutes · 2.4 km</span></span><span style={{ fontSize: "12px", fontWeight: "600", color: "#114f3c", background: "#dfe7db", padding: "5px 12px", borderRadius: "999px" }}>Completed</span></div>
<div style={{ display: "flex", alignItems: "center", gap: "14px", padding: "12px 0", borderBottom: "1px solid #efeadf" }}><span style={{ flex: "none", width: "42px", height: "42px", borderRadius: "12px", background: "#fbf1ea", color: "#b5704f", display: "grid", placeItems: "center" }}><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="m18 2 4 4M17 7l3-3M19 9 8.7 19.3a1 1 0 0 1-1.4 0L4.7 16.7a1 1 0 0 1 0-1.4L15 5M9 11l4 4M5 19l-3 3"></path></svg></span><span style={{ flex: "1", minWidth: "0" }}><span style={{ display: "block", fontWeight: "600", color: "#343b37", fontSize: "15px" }}>Vaccination Reminder</span><span style={{ fontSize: "13px", color: "#5f6862" }}>Rabies booster · 5 days left</span></span><span style={{ fontSize: "12px", fontWeight: "600", color: "#8f4f2f", background: "#f7e6dc", padding: "5px 12px", borderRadius: "999px" }}>Due Soon</span></div>
<div style={{ display: "flex", alignItems: "center", gap: "14px", padding: "12px 0 0" }}><span style={{ flex: "none", width: "42px", height: "42px", borderRadius: "12px", background: "#e2ecea", color: "#114f3c", display: "grid", placeItems: "center" }}><svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2s7 8 7 13a7 7 0 0 1-14 0c0-5 7-13 7-13z"></path></svg></span><span style={{ flex: "1", minWidth: "0" }}><span style={{ display: "block", fontWeight: "600", color: "#343b37", fontSize: "15px" }}>Water Intake</span><span style={{ fontSize: "13px", color: "#5f6862" }}>1.2 L · Sample Entry</span></span><span style={{ fontSize: "12px", fontWeight: "600", color: "#114f3c", background: "#dfe7db", padding: "5px 12px", borderRadius: "999px" }}>Sample</span></div>
</div>
<div className="lift care-plan paw-art" style={{ flex: "1 1 auto", display: "flex", flexDirection: "column", gap: "16px", background: "#114f3c", color: "#f6f2e9", borderRadius: "24px", padding: "22px", boxShadow: "0 22px 40px -28px rgba(17,79,60,.7)", animation: "fadeUp .8s .8s ease both" }}>
{(() => {
const tasks = careData[sel];
const done = careDone[sel];
const n = done.filter(Boolean).length;
const all = n === tasks.length;
return (<>
<div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: "12px" }}><span><h2 style={{ fontFamily: "var(--font-inter), sans-serif", fontSize: "20px", fontWeight: "700", margin: "0" }}>Today&apos;s Care Plan</h2><span style={{ fontSize: "13px", color: "rgba(246,242,233,.7)" }}>{cur.name.split(", ")[0]}&apos;s daily routine · Sample</span></span><span aria-live="polite" style={{ fontSize: "12px", fontWeight: "700", color: "#114f3c", background: all ? "#a8b9a1" : "#d99a78", padding: "5px 12px", borderRadius: "999px", whiteSpace: "nowrap", transition: "background .3s" }}>{all ? "All done ✓" : `${n} of ${tasks.length} done`}</span></div>
<div role="progressbar" aria-label="Care plan progress" aria-valuemin={0} aria-valuemax={tasks.length} aria-valuenow={n} style={{ height: "6px", borderRadius: "999px", background: "rgba(246,242,233,.15)", overflow: "hidden" }}><div style={{ width: `${(n / tasks.length) * 100}%`, height: "100%", borderRadius: "999px", background: "linear-gradient(90deg,#a8b9a1,#d99a78)", transition: "width .45s ease" }}></div></div>
<ul style={{ listStyle: "none", margin: "0", padding: "0", display: "flex", flexDirection: "column", gap: "8px", flex: "1", justifyContent: "space-evenly" }}>
{tasks.map((c, ci) => (<li key={`${sel}-${ci}`}>
<button type="button" className="care-task" aria-pressed={done[ci]} onClick={() => toggleCare(sel, ci)} style={{ width: "100%", display: "flex", alignItems: "center", gap: "12px", padding: "11px 14px", borderRadius: "14px", border: "0", background: "rgba(255,255,255,.06)", font: "inherit", textAlign: "left", cursor: "pointer", transition: "background .2s" }}>
<span aria-hidden="true" style={{ flex: "none", boxSizing: "border-box", width: "22px", height: "22px", borderRadius: "50%", display: "grid", placeItems: "center", background: done[ci] ? "#a8b9a1" : "transparent", border: done[ci] ? "2px solid #a8b9a1" : "2px solid rgba(246,242,233,.35)", color: "#114f3c", transition: "background .2s, border-color .2s" }}>{done[ci] && <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12l5 5L19 7"></path></svg>}</span>
<span style={{ flex: "1", minWidth: "0", fontSize: "14px", fontWeight: "500", color: done[ci] ? "rgba(246,242,233,.55)" : "#f6f2e9", textDecoration: done[ci] ? "line-through" : "none", transition: "color .2s" }}>{c.t}</span>
<span style={{ fontSize: "12px", color: "rgba(246,242,233,.6)" }}>{c.at}</span>
</button>
</li>))}
</ul>
</>);
})()}
</div>
*/}
</div>
</div>
<p className="hero-note" style={{ margin: "24px 0 0", fontSize: "12px", lineHeight: "1.5", color: "#5f6862", textAlign: "center" }}>Illustrative product preview. Sample values are for demonstration only and do not represent live health measurements or veterinary assessments.</p>
</div>
</section>

{/* Services */}
<section id="services" style={{ position: "relative", maxWidth: "1200px", margin: "0 auto", padding: "28px 20px 56px" }}>
<div aria-hidden="true" style={{ position: "absolute", inset: 0, pointerEvents: "none", zIndex: 0, overflow: "visible" }}>
<PawBadge color="#d4b044" size={130} style={{ position: "absolute", right: "-20px", top: "20px", animation: "drift 8s ease-in-out infinite", opacity: .32 }} />
<PawBadge color="#c4602f" size={130} rotate={-25} style={{ position: "absolute", left: "-10px", top: "36px", animation: "drift 9s ease-in-out infinite", opacity: .32 }} />
<PawBadge color="#d4b044" size={78} rotate={15} style={{ position: "absolute", left: "11%", top: "18px", opacity: .5 }} />
<PawBadge className="svc-paw-x" color="#c4602f" size={58} rotate={30} style={{ position: "absolute", left: "15%", top: "92px", opacity: .5 }} />
<PawBadge className="svc-paw-x" color="#d4b044" size={48} rotate={45} style={{ position: "absolute", left: "8%", top: "168px", opacity: .5 }} />
<PawBadge className="svc-paw-x" color="#c4602f" size={102} rotate={-20} style={{ position: "absolute", right: "13%", top: "150px", animation: "drift 11s 1s ease-in-out infinite", opacity: .32 }} />
<PawBadge className="svc-paw-x" color="#d4b044" size={61} rotate={20} style={{ position: "absolute", right: "10%", top: "60px", opacity: .5 }} />
<PawBadge color="#c4602f" size={119} rotate={-10} style={{ position: "absolute", left: "2%", bottom: "8px", animation: "drift 10s 2s ease-in-out infinite", opacity: .32 }} />
<PawBadge color="#d4b044" size={130} rotate={25} style={{ position: "absolute", right: "-10px", bottom: "-6px", animation: "drift 12s ease-in-out infinite", opacity: .32 }} />
</div>
<div style={{ position: "relative", zIndex: 1, textAlign: "center", maxWidth: "880px", margin: "0 auto 32px" }}>
<div style={{ fontSize: "13px", fontWeight: "700", letterSpacing: ".14em", color: "#114f3c" }}>OUR SERVICES</div>
<h2 className="one-line" style={{ fontFamily: "var(--font-inter), sans-serif", fontWeight: "800", fontSize: "clamp(30px, 3.6vw, 44px)", lineHeight: "1.1", color: "#343b37", margin: "10px 0 12px" }}>Every Part of Your Pet&apos;s Care, <span style={{ color: "#b5704f" }}>Connected.</span></h2>
<p style={{ fontSize: "17px", lineHeight: "1.7", color: "#5f6862", margin: "0 auto", maxWidth: "860px" }}>From everyday essentials to professional care, Zuno PetCare helps you explore useful services, organise your pet&apos;s information and discover participating providers in one connected experience.</p>
</div>
<div className="svc" style={{ position: "relative", zIndex: 1, display: "grid", gridTemplateColumns: "repeat(8, minmax(0, 1fr))", gridAutoRows: "1fr", gap: "20px" }}>
{svcShown.map((v, vi) => (<Fragment key={vi}>
<div className="svc-card"
  style={{ position: "relative", background: "#fff", border: "1px solid #e6e0d3", borderRadius: "24px", padding: "24px 22px 22px", height: "100%", boxSizing: "border-box", display: "flex", flexDirection: "column", overflow: "hidden", transition: "background .35s, border-color .35s, transform .35s, box-shadow .35s", animation: `fadeUp .5s ${v.delay} ease both` }}>
<span className="svc-num" style={{ position: "absolute", right: "18px", top: "10px", fontFamily: "var(--font-inter), sans-serif", fontWeight: "800", fontSize: "46px", lineHeight: "1", color: "#efeadf", transition: "color .35s" }}>{v.num}</span>
<span className="svc-ic" style={{ position: "relative", width: "58px", height: "58px", borderRadius: "18px", background: v.color, color: "#fff", display: "grid", placeItems: "center", boxShadow: `0 12px 22px -12px ${v.color}`, transition: "transform .35s, background .35s, color .35s" }}><svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={v.icon}></path></svg></span>
<h3 style={{ position: "relative", fontFamily: "var(--font-inter), sans-serif", fontSize: "19px", fontWeight: "700", lineHeight: "1.3", color: "#343b37", margin: "20px 0 6px", transition: "color .35s" }}>{v.name}</h3>
<div className="svc-sub" style={{ position: "relative", fontSize: "13px", fontWeight: "700", lineHeight: "1.4", minHeight: "2.8em", color: v.color, transition: "color .35s" }}>{v.sub}</div>
<p className="svc-desc" style={{ position: "relative", margin: "10px 0 0", fontSize: "14px", lineHeight: "1.6", minHeight: "6.4em", color: "#5f6862", transition: "color .35s" }}>{v.desc}</p>
</div>
</Fragment>))}
</div>
<div style={{ textAlign: "center", marginTop: "32px" }}><button className="btn" onClick={toggleSvc} aria-expanded={svcOpen} style={{ display: "inline-flex", alignItems: "center", gap: "8px", background: "#114f3c", color: "#fff", font: "inherit", fontWeight: "600", fontSize: "15px", padding: "14px 26px", border: "0", borderRadius: "999px", cursor: "pointer" }}>{svcLabel} <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true" style={{ transform: svcRot, transition: "transform .3s" }}><path d="m6 9 6 6 6-6"></path></svg></button></div>
<p style={{ margin: "16px 0 0", fontSize: "13px", lineHeight: "1.5", color: "#5f6862", textAlign: "center" }}>Services are provided by participating third-party professionals and providers. Availability, credentials, terms and service quality should be checked with the relevant provider.</p>
</section>

{/* Paw AI */}
<section className="paw-art paw-art--lg" id="pawai" style={{ position: "relative", background: "#114f3c", overflow: "hidden" }}>
<svg width="220" height="220" viewBox="0 0 24 24" fill="#114f3c" aria-hidden="true" style={{ position: "absolute", left: "-40px", bottom: "-30px", animation: "drift 10s ease-in-out infinite" }}><ellipse cx="12" cy="16" rx="5" ry="4.2"></ellipse><circle cx="5.5" cy="10" r="2.2"></circle><circle cx="9.5" cy="5.8" r="2.2"></circle><circle cx="14.5" cy="5.8" r="2.2"></circle><circle cx="18.5" cy="10" r="2.2"></circle></svg>
<svg width="160" height="160" viewBox="0 0 24 24" fill="#114f3c" aria-hidden="true" style={{ position: "absolute", right: "-30px", top: "40px", animation: "drift 12s 2s ease-in-out infinite" }}><ellipse cx="12" cy="16" rx="5" ry="4.2"></ellipse><circle cx="5.5" cy="10" r="2.2"></circle><circle cx="9.5" cy="5.8" r="2.2"></circle><circle cx="14.5" cy="5.8" r="2.2"></circle><circle cx="18.5" cy="10" r="2.2"></circle></svg>
<div style={{ position: "relative", maxWidth: "1200px", margin: "0 auto", padding: "56px 20px 72px" }}>
<div style={{ textAlign: "center", maxWidth: "880px", margin: "0 auto 56px" }}>
<div style={{ display: "inline-flex", alignItems: "center", gap: "8px", fontSize: "13px", fontWeight: "700", letterSpacing: ".14em", color: "#a8b9a1", border: "1px solid rgba(168,185,161,.35)", padding: "8px 16px", borderRadius: "999px" }}><svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2l2.2 5.8L20 10l-5.8 2.2L12 18l-2.2-5.8L4 10l5.8-2.2z"></path></svg>MEET PAW AI</div>
<h2 className="pa-title" style={{ fontFamily: "var(--font-inter), sans-serif", fontWeight: "800", fontSize: "clamp(32px, 4vw, 52px)", lineHeight: "1.08", color: "#fff", margin: "18px 0 16px" }}>Meet Paw AI. <span style={{ color: "#d99a78" }}>A Smarter Companion for Pet Care.</span></h2>
<p style={{ fontSize: "17px", lineHeight: "1.7", color: "#dfe7db", margin: "0" }}>Paw AI is the intelligent assistance layer of Zuno PetCare, designed to make everyday pet care simpler and more organised. Using information you choose to provide about your pet, Paw AI can offer general guidance, help organise care routines, explain common pet-care topics and help you prepare for conversations with veterinary professionals.</p>
</div>

<div className="pa-layout" style={{ display: "grid", gridTemplateColumns: "minmax(0, 1fr) 340px minmax(0, 1fr)", gap: "40px", alignItems: "stretch" }}>
<div className="pa-col" style={{ display: "flex", flexDirection: "column", gap: "16px", minWidth: "0" }}>
<div className="lift pa-card" style={{ flex: "1 1 auto", display: "flex", flexDirection: "column", justifyContent: "center", gap: "12px", background: "rgba(255,255,255,.06)", border: "1px solid rgba(255,255,255,.12)", borderRadius: "22px", padding: "24px", boxSizing: "border-box" }}><span style={{ display: "flex", alignItems: "center", gap: "14px" }}><span style={{ flex: "none", width: "48px", height: "48px", borderRadius: "15px", background: "#1f6a52", color: "#f6e0ae", display: "grid", placeItems: "center", boxShadow: "inset 0 0 0 1px rgba(255,255,255,.08)" }}><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M19 14c1.5-1.5 3-3.2 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.8 0-3 .5-4.5 2-1.5-1.5-2.7-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4 3 5.5l7 7z"></path><path d="M3.5 12h4l1.5-3 3 6 1.5-3h7"></path></svg></span><h3 style={{ fontFamily: "var(--font-inter), sans-serif", fontWeight: "700", fontSize: "20px", lineHeight: "1.3", color: "#fff", margin: "0" }}>Smart Health Insights</h3></span><p style={{ margin: "0", fontSize: "16px", lineHeight: "1.6", color: "#dfe7db" }}>Keep relevant pet information, activity and wellness observations organised. Use these insights as helpful context when discussing your pet&apos;s care with a veterinary professional.</p></div>
<div className="lift pa-card" style={{ flex: "1 1 auto", display: "flex", flexDirection: "column", justifyContent: "center", gap: "12px", background: "rgba(255,255,255,.06)", border: "1px solid rgba(255,255,255,.12)", borderRadius: "22px", padding: "24px", boxSizing: "border-box" }}><span style={{ display: "flex", alignItems: "center", gap: "14px" }}><span style={{ flex: "none", width: "48px", height: "48px", borderRadius: "15px", background: "#1f6a52", color: "#f6e0ae", display: "grid", placeItems: "center", boxShadow: "inset 0 0 0 1px rgba(255,255,255,.08)" }}><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 3H4a2 2 0 0 0-2 2v4a6 6 0 0 0 12 0V5a2 2 0 0 0-2-2h-1"></path><path d="M8 15v1a6 6 0 0 0 12 0v-3"></path><circle cx="20" cy="11" r="2"></circle></svg></span><h3 style={{ fontFamily: "var(--font-inter), sans-serif", fontWeight: "700", fontSize: "20px", lineHeight: "1.3", color: "#fff", margin: "0" }}>Connect with a Vet</h3></span><p style={{ margin: "0", fontSize: "16px", lineHeight: "1.6", color: "#dfe7db" }}>Explore veterinary services and prepare for consultations with organised pet information and questions to discuss with a professional.</p></div>
<div className="lift pa-card" style={{ flex: "1 1 auto", display: "flex", flexDirection: "column", justifyContent: "center", gap: "12px", background: "rgba(255,255,255,.06)", border: "1px solid rgba(255,255,255,.12)", borderRadius: "22px", padding: "24px", boxSizing: "border-box" }}><span style={{ display: "flex", alignItems: "center", gap: "14px" }}><span style={{ flex: "none", width: "48px", height: "48px", borderRadius: "15px", background: "#1f6a52", color: "#f6e0ae", display: "grid", placeItems: "center", boxShadow: "inset 0 0 0 1px rgba(255,255,255,.08)" }}><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M21 12a8 8 0 0 1-11.6 7.1L4 20.5l1.4-4.9A8 8 0 1 1 21 12z"></path><path d="M8.5 11h.01M12 11h.01M15.5 11h.01"></path></svg></span><h3 style={{ fontFamily: "var(--font-inter), sans-serif", fontWeight: "700", fontSize: "20px", lineHeight: "1.3", color: "#fff", margin: "0" }}>Ask Paw AI Anytime</h3></span><p style={{ margin: "0", fontSize: "16px", lineHeight: "1.6", color: "#dfe7db" }}>Ask everyday questions about pet care, behaviour, feeding, grooming and routines, and receive helpful informational guidance.</p></div>
</div>
{/* Phone */}
<div style={{ flex: "0 0 auto", position: "relative", width: "340px", height: "660px" }}>
<span style={{ position: "absolute", left: "50%", top: "50%", width: "420px", height: "420px", margin: "-210px 0 0 -210px", borderRadius: "50%", border: "2px solid rgba(168,185,161,.5)", animation: "ring 3.6s ease-out infinite" }}></span>
<span style={{ position: "absolute", left: "50%", top: "50%", width: "420px", height: "420px", margin: "-210px 0 0 -210px", borderRadius: "50%", border: "2px solid rgba(168,185,161,.5)", animation: "ring 3.6s 1.8s ease-out infinite" }}></span>
<span style={{ position: "absolute", left: "50%", top: "50%", width: "400px", height: "400px", margin: "-200px 0 0 -200px", borderRadius: "50%", background: "#114f3c", opacity: ".6" }}></span>
<div style={{ position: "relative", width: "340px", height: "660px", borderRadius: "46px", background: "#0d241e", padding: "10px", boxSizing: "border-box", boxShadow: "0 40px 80px -30px rgba(0,0,0,.6)", animation: "float 7s ease-in-out infinite" }}>
<div style={{ position: "relative", height: "100%", borderRadius: "37px", background: "#f6f2e9", overflow: "hidden", display: "flex", flexDirection: "column" }}>
<div style={{ position: "absolute", left: "50%", top: "10px", width: "90px", height: "24px", marginLeft: "-45px", borderRadius: "14px", background: "#0d241e" }}></div>
<div style={{ display: "flex", alignItems: "center", gap: "10px", padding: "46px 16px 14px", background: "#fff", borderBottom: "1px solid #e6e0d3" }}>
<PawAiLogo size={40} />
<span style={{ display: "flex", flexDirection: "column" }}><span style={{ fontWeight: "700", fontSize: "14px", color: "#343b37" }}>Paw AI · Bruno</span><span style={{ display: "flex", alignItems: "center", gap: "5px", fontSize: "11px", color: "#114f3c" }}><span style={{ width: "6px", height: "6px", borderRadius: "50%", background: "#1f6a52" }}></span>Sample conversation</span></span>
</div>
<div ref={chatRef} className="chat-scroll" style={{ flex: "1", minHeight: "0", overflowY: "auto", padding: "16px 14px", display: "flex", flexDirection: "column", gap: "12px" }}>
<div style={{ alignSelf: "flex-end", maxWidth: "82%", background: "#114f3c", color: "#fff", fontSize: "13px", lineHeight: "1.45", padding: "10px 13px", borderRadius: "16px 16px 4px 16px", animation: "fadeUp .6s .4s ease both" }}>Bruno keeps scratching his left ear. Should I worry?</div>
<div style={{ alignSelf: "flex-start", maxWidth: "88%", background: "#fff", border: "1px solid #e6e0d3", color: "#3f4742", fontSize: "13px", lineHeight: "1.45", padding: "10px 13px", borderRadius: "16px 16px 16px 4px", animation: "fadeUp .6s 1.2s ease both" }}>Frequent ear scratching can have several possible causes, including irritation, allergies or an ear infection.<br /><br />A veterinary examination can help identify the cause. If Bruno seems uncomfortable or the scratching continues, contact a veterinary professional for advice.</div>
<div style={{ flex: "none", alignSelf: "flex-start", width: "88%", boxSizing: "border-box", background: "#fff", border: "1px solid #c5d3bf", borderRadius: "16px", padding: "12px", animation: "fadeUp .6s 1.9s ease both" }}>
<div style={{ display: "flex", alignItems: "center", gap: "8px", fontSize: "12px", fontWeight: "700", color: "#114f3c" }}><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="3"></rect><path d="M8 3v4M16 3v4M3 10h18"></path></svg>Suggested Next Step</div>
<div style={{ fontSize: "13px", color: "#343b37", fontWeight: "600", margin: "6px 0 10px" }}>Find a Veterinary Professional</div>
<button onClick={() => openModal("Pet Consultation")} style={{ width: "100%", border: "0", font: "inherit", cursor: "pointer", textAlign: "center", background: "#114f3c", color: "#fff", fontSize: "12px", fontWeight: "600", padding: "8px 0", borderRadius: "999px" }}>View Available Consultations</button>
</div>
{chat.map((m, mi) => (
<div key={mi} style={m.user
  ? { flex: "none", alignSelf: "flex-end", maxWidth: "82%", background: "#114f3c", color: "#fff", fontSize: "13px", lineHeight: "1.45", padding: "10px 13px", borderRadius: "16px 16px 4px 16px", animation: "fadeUp .4s ease both" }
  : { flex: "none", alignSelf: "flex-start", maxWidth: "88%", background: "#fff", border: "1px solid #e6e0d3", color: "#3f4742", fontSize: "13px", lineHeight: "1.45", padding: "10px 13px", borderRadius: "16px 16px 16px 4px", animation: "fadeUp .4s ease both" }}>{m.text}</div>
))}
{typing && (
<div aria-label="Paw AI is typing" style={{ flex: "none", alignSelf: "flex-start", display: "flex", gap: "5px", background: "#fff", border: "1px solid #e6e0d3", padding: "12px 14px", borderRadius: "16px 16px 16px 4px" }}><span style={{ width: "7px", height: "7px", borderRadius: "50%", background: "#1f6a52", animation: "dot 1.2s infinite" }}></span><span style={{ width: "7px", height: "7px", borderRadius: "50%", background: "#1f6a52", animation: "dot 1.2s .2s infinite" }}></span><span style={{ width: "7px", height: "7px", borderRadius: "50%", background: "#1f6a52", animation: "dot 1.2s .4s infinite" }}></span></div>
)}
</div>
<div className="chat-chips" style={{ display: "flex", gap: "5px", overflowX: "auto", padding: "8px 10px" }}>
{[["🍗 Diet plan", "What should Bruno eat today?"], ["💉 Vaccine check", "When is Bruno’s next vaccine?"], ["💧 Hydration", "Is 1.2L water enough for Bruno?"]].map(([label, q]) => (
<button key={label} type="button" onClick={() => ask(q)} style={{ flex: "none", border: "1px solid #c5d3bf", background: "#eef2ec", color: "#114f3c", font: "inherit", fontSize: "10.5px", fontWeight: "600", padding: "5px 8px", borderRadius: "999px", cursor: "pointer" }}>{label}</button>
))}
</div>
<form onSubmit={sendChat} style={{ margin: "0 12px 16px", display: "flex", alignItems: "center", gap: "8px", background: "#fff", border: "1px solid #e6e0d3", borderRadius: "999px", padding: "6px 6px 6px 14px" }}><label htmlFor="paw-chat-input" style={{ position: "absolute", width: "1px", height: "1px", overflow: "hidden", clip: "rect(0 0 0 0)" }}>Ask Paw AI</label><input id="paw-chat-input" value={chatInput} onChange={(e) => setChatInput(e.target.value)} placeholder="Ask Paw AI Anything..." style={{ flex: "1", minWidth: "0", border: "0", outline: "none", background: "transparent", font: "inherit", fontSize: "12px", color: "#343b37" }} /><button type="submit" aria-label="Send message" style={{ flex: "none", width: "32px", height: "32px", border: "0", borderRadius: "50%", background: "#114f3c", color: "#fff", display: "grid", placeItems: "center", cursor: "pointer" }}><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"></path></svg></button></form>
</div>
</div>
</div>

<div className="pa-col" style={{ display: "flex", flexDirection: "column", gap: "16px", minWidth: "0" }}>
<div className="lift pa-card" style={{ flex: "1 1 auto", display: "flex", flexDirection: "column", justifyContent: "center", gap: "12px", background: "rgba(255,255,255,.06)", border: "1px solid rgba(255,255,255,.12)", borderRadius: "22px", padding: "24px", boxSizing: "border-box" }}><span style={{ display: "flex", alignItems: "center", gap: "14px" }}><span style={{ flex: "none", width: "48px", height: "48px", borderRadius: "15px", background: "#1f6a52", color: "#f6e0ae", display: "grid", placeItems: "center", boxShadow: "inset 0 0 0 1px rgba(255,255,255,.08)" }}><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="8" y="2" width="8" height="4" rx="1"></rect><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"></path><path d="M9 11h6M9 15h6M9 19h3"></path></svg></span><h3 style={{ fontFamily: "var(--font-inter), sans-serif", fontWeight: "700", fontSize: "20px", lineHeight: "1.3", color: "#fff", margin: "0" }}>Connected Pet Information</h3></span><p style={{ margin: "0", fontSize: "16px", lineHeight: "1.6", color: "#dfe7db" }}>Keep your pet&apos;s profile, care history, vaccination information, appointments and other important records organised in one place.</p></div>
<div className="lift pa-card" style={{ flex: "1 1 auto", display: "flex", flexDirection: "column", justifyContent: "center", gap: "12px", background: "rgba(255,255,255,.06)", border: "1px solid rgba(255,255,255,.12)", borderRadius: "22px", padding: "24px", boxSizing: "border-box" }}><span style={{ display: "flex", alignItems: "center", gap: "14px" }}><span style={{ flex: "none", width: "48px", height: "48px", borderRadius: "15px", background: "#1f6a52", color: "#f6e0ae", display: "grid", placeItems: "center", boxShadow: "inset 0 0 0 1px rgba(255,255,255,.08)" }}><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"></circle><path d="m16.2 7.8-2.1 6.3-6.3 2.1 2.1-6.3z"></path></svg></span><h3 style={{ fontFamily: "var(--font-inter), sans-serif", fontWeight: "700", fontSize: "20px", lineHeight: "1.3", color: "#fff", margin: "0" }}>Personalised Care Guidance</h3></span><p style={{ margin: "0", fontSize: "16px", lineHeight: "1.6", color: "#dfe7db" }}>Explore general suggestions for feeding routines, grooming, exercise and everyday well-being based on the information you provide.</p></div>
<div className="lift pa-card" style={{ flex: "1 1 auto", display: "flex", flexDirection: "column", justifyContent: "center", gap: "12px", background: "rgba(255,255,255,.06)", border: "1px solid rgba(255,255,255,.12)", borderRadius: "22px", padding: "24px", boxSizing: "border-box" }}><span style={{ display: "flex", alignItems: "center", gap: "14px" }}><span style={{ flex: "none", width: "48px", height: "48px", borderRadius: "15px", background: "#1f6a52", color: "#f6e0ae", display: "grid", placeItems: "center", boxShadow: "inset 0 0 0 1px rgba(255,255,255,.08)" }}><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"></path><path d="M10.3 21a1.9 1.9 0 0 0 3.4 0"></path><path d="M12 6v3l1.5 1"></path></svg></span><h3 style={{ fontFamily: "var(--font-inter), sans-serif", fontWeight: "700", fontSize: "20px", lineHeight: "1.3", color: "#fff", margin: "0" }}>Smart Reminders &amp; Organisation</h3></span><p style={{ margin: "0", fontSize: "16px", lineHeight: "1.6", color: "#dfe7db" }}>Keep track of important care activities and set reminders for vaccinations, grooming, medication schedules and veterinary appointments.</p></div>
</div>
</div>
<div style={{ textAlign: "center", marginTop: "52px" }}><button className="btn" onClick={() => openModal("Discover Paw AI")} style={{ display: "inline-flex", alignItems: "center", gap: "8px", background: "#fff", color: "#114f3c", border: "0", font: "inherit", cursor: "pointer", fontWeight: "700", fontSize: "15px", padding: "15px 26px", borderRadius: "999px" }}>Discover Paw AI <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"></path></svg></button></div>
<p style={{ maxWidth: "640px", margin: "18px auto 0", fontSize: "13px", lineHeight: "1.5", color: "#c5d3bf", textAlign: "center" }}>Paw AI provides informational assistance only. It does not diagnose medical conditions, prescribe medication or replace veterinary advice, examination or treatment. Always consult a qualified veterinary professional about health concerns. For urgent or emergency situations, contact a veterinary clinic or emergency veterinary service directly.</p>
</div>
</section>

{/* How it works */}
<section id="how" style={{ position: "relative", maxWidth: "1200px", margin: "0 auto", padding: "72px 20px 24px" }}>
<PawBadge className="svc-paw-x" color="#c4602f" size={110} rotate={-18} style={{ position: "absolute", left: "1%", top: "40px", animation: "drift 10s ease-in-out infinite", opacity: .32, pointerEvents: "none" }} />
<PawBadge className="svc-paw-x" color="#d4b044" size={58} rotate={24} style={{ position: "absolute", left: "12%", top: "150px", opacity: .5, pointerEvents: "none" }} />
<PawBadge className="svc-paw-x" color="#d4b044" size={96} rotate={16} style={{ position: "absolute", right: "2%", top: "56px", animation: "drift 11s 1s ease-in-out infinite", opacity: .32, pointerEvents: "none" }} />
<PawBadge className="svc-paw-x" color="#c4602f" size={52} rotate={-30} style={{ position: "absolute", right: "13%", top: "24px", opacity: .5, pointerEvents: "none" }} />
<div style={{ textAlign: "center", maxWidth: "680px", margin: "0 auto 36px" }}><div style={{ fontSize: "13px", fontWeight: "700", letterSpacing: ".14em", color: "#114f3c" }}>HOW IT WORKS</div><h2 className="one-line" style={{ fontFamily: "var(--font-inter), sans-serif", fontWeight: "800", fontSize: "clamp(28px, 3.2vw, 40px)", color: "#343b37", margin: "12px 0 12px" }}>Better Connected Care <span className="nowrap">in <span style={{ color: "#b5704f" }}>Three Simple Steps.</span></span></h2><p style={{ margin: "0", fontSize: "16px", lineHeight: "1.6", color: "#5f6862" }}>Bring your pet&apos;s information, AI-powered assistance and pet-care services together in one simple experience.</p></div>
<div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gridAutoRows: "1fr", gap: "20px" }}>
<div className="lift" style={{ background: "#fff", border: "1px solid #e6e0d3", borderRadius: "22px", padding: "24px", display: "flex", gap: "16px", alignItems: "flex-start" }}><span style={{ flex: "none", width: "46px", height: "46px", borderRadius: "14px", background: "#114f3c", color: "#fff", fontFamily: "var(--font-inter), sans-serif", fontWeight: "800", fontSize: "20px", display: "grid", placeItems: "center" }}>1</span><div><h3 style={{ fontFamily: "var(--font-inter), sans-serif", fontSize: "19px", fontWeight: "700", lineHeight: "1.3", color: "#343b37", margin: "10px 0 8px" }}>Create Your Pet&apos;s Profile</h3><p style={{ margin: "0", fontSize: "15px", lineHeight: "1.6", color: "#5f6862" }}>Create a digital profile for your companion. Add details such as name, breed, age, dietary preferences and relevant care information.</p></div></div>
<div className="lift" style={{ background: "#fff", border: "1px solid #e6e0d3", borderRadius: "22px", padding: "24px", display: "flex", gap: "16px", alignItems: "flex-start" }}><span style={{ flex: "none", width: "46px", height: "46px", borderRadius: "14px", background: "#114f3c", color: "#fff", fontFamily: "var(--font-inter), sans-serif", fontWeight: "800", fontSize: "20px", display: "grid", placeItems: "center" }}>2</span><div><h3 style={{ fontFamily: "var(--font-inter), sans-serif", fontSize: "19px", fontWeight: "700", lineHeight: "1.3", color: "#343b37", margin: "10px 0 8px" }}>Get AI-Powered Assistance</h3><p style={{ margin: "0", fontSize: "15px", lineHeight: "1.6", color: "#5f6862" }}>Let Paw AI use the information you provide to offer general guidance, help organise routines and make everyday pet-care information easier to understand.</p></div></div>
<div className="lift" style={{ background: "#fff", border: "1px solid #e6e0d3", borderRadius: "22px", padding: "24px", display: "flex", gap: "16px", alignItems: "flex-start" }}><span style={{ flex: "none", width: "46px", height: "46px", borderRadius: "14px", background: "#114f3c", color: "#fff", fontFamily: "var(--font-inter), sans-serif", fontWeight: "800", fontSize: "20px", display: "grid", placeItems: "center" }}>3</span><div><h3 style={{ fontFamily: "var(--font-inter), sans-serif", fontSize: "19px", fontWeight: "700", lineHeight: "1.3", color: "#343b37", margin: "10px 0 8px" }}>Discover &amp; Connect</h3><p style={{ margin: "0", fontSize: "15px", lineHeight: "1.6", color: "#5f6862" }}>Explore veterinary professionals, groomers, trainers and other participating pet-care providers. Find relevant services and connect with providers directly.</p></div></div>
</div>
<p style={{ margin: "28px 0 0", textAlign: "center", fontFamily: "var(--font-inter), sans-serif", fontWeight: "700", fontSize: "18px", color: "#114f3c" }}>One connected experience. More organised care. Better-informed pet parents.</p>
</section>

{/* Shop */}
<section id="shop" style={{ position: "relative", maxWidth: "1200px", margin: "0 auto", padding: "72px 20px" }}>
<PawBadge className="svc-paw-x" color="#d4b044" size={104} rotate={20} style={{ position: "absolute", left: "2%", top: "40px", animation: "drift 9s ease-in-out infinite", opacity: .32, pointerEvents: "none" }} />
<PawBadge className="svc-paw-x" color="#c4602f" size={54} rotate={-22} style={{ position: "absolute", left: "13%", top: "150px", opacity: .5, pointerEvents: "none" }} />
<PawBadge className="svc-paw-x" color="#c4602f" size={112} rotate={-14} style={{ position: "absolute", right: "1%", top: "70px", animation: "drift 12s 2s ease-in-out infinite", opacity: .32, pointerEvents: "none" }} />
<PawBadge className="svc-paw-x" color="#d4b044" size={50} rotate={30} style={{ position: "absolute", right: "14%", top: "30px", opacity: .5, pointerEvents: "none" }} />
<div style={{ display: "flex", justifyContent: "center", marginBottom: "30px" }}>
<div style={{ maxWidth: "880px", textAlign: "center" }}><div style={{ fontSize: "13px", fontWeight: "700", letterSpacing: ".14em", color: "#b5704f" }}>ZUNO PETCARE PET SHOP</div><h2 style={{ fontFamily: "var(--font-inter), sans-serif", fontWeight: "800", fontSize: "clamp(30px, 3.6vw, 44px)", color: "#343b37", margin: "10px 0 8px" }}>Everything Your Pet Loves,<br /><span className="nowrap" style={{ color: "#b5704f" }}>All in One Place.</span></h2><p style={{ margin: "0", fontSize: "17px", lineHeight: "1.7", color: "#5f6862" }}>Explore products for your pet&apos;s everyday needs, from food and treats to toys, grooming essentials and accessories. Discover products from participating sellers and explore a more convenient way to shop for your companion.</p></div>

</div>

<div className="shop-banner paw-art" style={{ display: "grid", gridTemplateColumns: "minmax(0, 1.3fr) minmax(0, 1fr)", gap: "28px", alignItems: "center", background: "#114f3c", borderRadius: "26px", padding: "28px 40px", color: "#fff", overflow: "hidden" }}>
<div>
<span style={{ display: "inline-flex", alignItems: "center", gap: "6px", background: "rgba(246,224,174,.14)", color: "#f6e0ae", fontSize: "12px", fontWeight: "700", letterSpacing: ".08em", padding: "6px 12px", borderRadius: "999px" }}><svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2l2.2 5.8L20 10l-5.8 2.2L12 18l-2.2-5.8L4 10l5.8-2.2z"></path></svg>PAW AI PICKS</span>
<h3 style={{ fontFamily: "var(--font-inter), sans-serif", fontWeight: "800", fontSize: "clamp(28px, 3vw, 36px)", lineHeight: "1.1", margin: "14px 0 10px" }}>The Monthly Care Box</h3>
<p style={{ fontSize: "15px", lineHeight: "1.6", color: "#dfe7db", margin: "0 0 8px", maxWidth: "460px" }}>Explore curated selections of pet-care essentials, treats, toys and everyday favourites.</p>
<p style={{ fontSize: "14px", lineHeight: "1.6", color: "#c5d3bf", margin: "0 0 20px", maxWidth: "460px" }}>Discover products that may suit your pet&apos;s profile, preferences and care needs.</p>
<button className="btn" onClick={() => openModal("The Monthly Care Box")} style={{ display: "inline-flex", alignItems: "center", gap: "8px", background: "#f6e0ae", color: "#114f3c", border: "0", font: "inherit", cursor: "pointer", fontWeight: "700", fontSize: "15px", padding: "14px 24px", borderRadius: "999px" }}>Explore the Care Box <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"></path></svg></button>
</div>
<div className="care-scene">
<CareBoxPet />
</div>
</div>

<div className="shop-cats" style={{ marginTop: "20px", display: "grid", gridTemplateColumns: "repeat(3, minmax(0, 1fr))", gridAutoRows: "1fr", gap: "16px" }}>
{shopCats.map((c) => (
<div key={c.t} className="shop-cat lift" style={{ display: "flex", flexDirection: "row", alignItems: "flex-start", gap: "16px", textAlign: "left", background: "#fff", border: "1px solid #e6e0d3", borderRadius: "22px", padding: "22px" }}>
<span className="shop-cat-ic" style={{ flex: "none", width: "72px", height: "72px", borderRadius: "20px", background: c.bg, display: "grid", placeItems: "center" }}><img src={c.img} alt="" width={54} height={54} loading="lazy" decoding="async" /></span>
<span style={{ display: "block", flex: "1", minWidth: "0" }}><span style={{ display: "block", fontFamily: "var(--font-inter), sans-serif", fontWeight: "700", fontSize: "18px", lineHeight: "1.3", color: "#343b37", marginBottom: "6px" }}>{c.t}</span><span style={{ display: "block", fontSize: "14px", lineHeight: "1.55", color: "#5f6862" }}>{c.d}</span></span>
</div>
))}
</div>

<div className="shop-perks" style={{ marginTop: "20px", background: "#fff", border: "1px solid #e6e0d3", borderRadius: "22px", padding: "22px 24px" }}>
<div style={{ fontSize: "13px", fontWeight: "700", letterSpacing: ".14em", color: "#114f3c", marginBottom: "18px" }}>A SMARTER SHOPPING EXPERIENCE</div>
<div className="shop-perks-row" style={{ display: "grid", gridTemplateColumns: "repeat(4, minmax(0, 1fr))", gap: "20px" }}>
{shopPerks.map((k) => (<div key={k.t} style={{ display: "flex", alignItems: "flex-start", gap: "12px" }}><span style={{ flex: "none", width: "44px", height: "44px", borderRadius: "13px", background: "#eef2ec", color: "#114f3c", display: "grid", placeItems: "center" }}><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{k.icon}</svg></span><span><span style={{ display: "block", fontWeight: "700", color: "#343b37", fontSize: "17px", lineHeight: "1.3", margin: "1px 0 5px" }}>{k.t}</span><span style={{ display: "block", fontSize: "15px", lineHeight: "1.55", color: "#5f6862" }}>{k.d}</span></span></div>))}
</div>
</div>
<p style={{ margin: "14px 0 0", fontSize: "14px", lineHeight: "1.5", color: "#5f6862", textAlign: "center" }}>Products, prices, availability, delivery, returns and purchasing terms are managed by the relevant seller or shopping partner.</p>
</section>

{/* CTA band */}
<section style={{ maxWidth: "1200px", margin: "0 auto", padding: "8px 20px 64px" }}>
<div className="cta-band paw-art paw-art--lg" style={{ position: "relative", overflow: "hidden", background: "#114f3c", borderRadius: "32px", padding: "52px 48px", display: "flex", flexWrap: "wrap", alignItems: "center", gap: "32px" }}>
<svg width="160" height="160" viewBox="0 0 24 24" fill="#114f3c" aria-hidden="true" style={{ position: "absolute", right: "30%", bottom: "-40px", animation: "drift 9s ease-in-out infinite" }}><ellipse cx="12" cy="16" rx="5" ry="4.2"></ellipse><circle cx="5.5" cy="10" r="2.2"></circle><circle cx="9.5" cy="5.8" r="2.2"></circle><circle cx="14.5" cy="5.8" r="2.2"></circle><circle cx="18.5" cy="10" r="2.2"></circle></svg>
<div style={{ flex: "1 1 420px", minWidth: "0", position: "relative" }}>
<h2 style={{ fontFamily: "var(--font-inter), sans-serif", fontWeight: "800", fontSize: "clamp(30px, 3.6vw, 46px)", lineHeight: "1.1", color: "#fff", margin: "0 0 14px" }}>A Happier, Healthier Life for<br />Your <span className="nowrap" style={{ color: "#a8b9a1" }}>Best Friend.</span></h2>
<p style={{ fontSize: "16px", lineHeight: "1.65", color: "#dfe7db", margin: "0 0 10px", maxWidth: "520px" }}>Every pet deserves thoughtful care, attention and a little extra love.</p>
<p style={{ fontSize: "16px", lineHeight: "1.65", color: "#dfe7db", margin: "0 0 10px", maxWidth: "520px" }}>With Zuno PetCare, bring AI-powered assistance, organised pet information and access to pet-care services together in one convenient experience.</p>
<p style={{ fontSize: "16px", lineHeight: "1.65", color: "#dfe7db", margin: "0 0 28px", maxWidth: "520px" }}>Start discovering a smarter way to care for your companion.</p>
<div style={{ display: "flex", flexWrap: "wrap", gap: "14px" }}><a href="#services" className="btn" style={{ display: "inline-flex", alignItems: "center", gap: "8px", background: "#fff", color: "#114f3c", fontWeight: "700", fontSize: "15px", padding: "15px 26px", borderRadius: "999px" }}>Explore Zuno PetCare <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"></path></svg></a><button className="btn" onClick={openEarly} style={{ display: "inline-flex", alignItems: "center", gap: "8px", background: "transparent", color: "#fff", font: "inherit", cursor: "pointer", fontWeight: "600", fontSize: "15px", padding: "14px 24px", borderRadius: "999px", border: "1.5px solid #a8b9a1" }}>Get Early Access</button></div>
</div>
<div className="cta-pets" style={{ flex: "1 1 360px", maxWidth: "440px", position: "relative", minWidth: "260px", margin: "0 auto", padding: "10px 0" }}>
<div style={{ position: "relative", height: "330px", borderRadius: "220px 220px 30px 30px", overflow: "hidden", background: "radial-gradient(circle at 50% 28%, #fdf6e6 0%, #f4e9d2 60%, #eedfc2 100%)", border: "6px solid rgba(246,242,233,.18)", boxShadow: "0 34px 60px -30px rgba(0,0,0,.65)", animation: "float 6s ease-in-out infinite" }}>
<span aria-hidden="true" style={{ position: "absolute", left: "50%", top: "38px", width: "150px", height: "150px", marginLeft: "-75px", borderRadius: "50%", background: "radial-gradient(circle, rgba(217,154,120,.35), rgba(217,154,120,0) 70%)" }}></span>
<svg width="22" height="22" viewBox="0 0 24 24" fill="#d99a78" aria-hidden="true" style={{ position: "absolute", left: "22%", top: "70px", opacity: ".55", transform: "rotate(-18deg)" }}><ellipse cx="12" cy="16" rx="5" ry="4.2"></ellipse><circle cx="5.5" cy="10" r="2.2"></circle><circle cx="9.5" cy="5.8" r="2.2"></circle><circle cx="14.5" cy="5.8" r="2.2"></circle><circle cx="18.5" cy="10" r="2.2"></circle></svg>
<svg width="16" height="16" viewBox="0 0 24 24" fill="#a8b9a1" aria-hidden="true" style={{ position: "absolute", right: "24%", top: "56px", opacity: ".8", transform: "rotate(16deg)" }}><ellipse cx="12" cy="16" rx="5" ry="4.2"></ellipse><circle cx="5.5" cy="10" r="2.2"></circle><circle cx="9.5" cy="5.8" r="2.2"></circle><circle cx="14.5" cy="5.8" r="2.2"></circle><circle cx="18.5" cy="10" r="2.2"></circle></svg>
<div style={{ position: "absolute", left: "0", right: "0", top: "92px", textAlign: "center", fontFamily: "var(--font-inter), sans-serif", fontWeight: "800", fontSize: "20px", lineHeight: "1.15", color: "#114f3c" }}>Every companion,<br /><span style={{ color: "#b5704f" }}>cared for.</span></div>
<img src="/assets/32a0f0813b8ab4877402b8bfe08a9f70.jpg" alt="A ginger cat, three dogs and a black cat peeking over a white ledge" width={500} height={192} style={{ position: "absolute", left: "0", bottom: "0", display: "block", width: "100%", height: "auto", WebkitMaskImage: "linear-gradient(to bottom, transparent 0%, #000 38%)", maskImage: "linear-gradient(to bottom, transparent 0%, #000 38%)" }} />
</div>
<span style={{ position: "absolute", left: "-14px", bottom: "4px", display: "inline-flex", alignItems: "center", gap: "7px", padding: "8px 13px", borderRadius: "999px", background: "#fff", color: "#114f3c", fontSize: "12px", fontWeight: "700", boxShadow: "0 14px 26px -14px rgba(0,0,0,.55)", animation: "float 5s .6s ease-in-out infinite" }}><svg width="13" height="13" viewBox="0 0 24 24" fill="#b5704f" aria-hidden="true"><path d="M12 21s-7-4.4-9.3-9A5.5 5.5 0 0 1 12 6a5.5 5.5 0 0 1 9.3 6c-2.3 4.6-9.3 9-9.3 9z"></path></svg>Happy &amp; healthy</span>
<span style={{ position: "absolute", right: "-12px", top: "40px", display: "inline-flex", alignItems: "center", gap: "7px", padding: "8px 13px", borderRadius: "999px", background: "#f6e0ae", color: "#114f3c", fontSize: "12px", fontWeight: "700", boxShadow: "0 14px 26px -14px rgba(0,0,0,.55)", animation: "float 5.5s 1.2s ease-in-out infinite" }}><svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2l2.2 5.8L20 10l-5.8 2.2L12 18l-2.2-5.8L4 10l5.8-2.2z"></path></svg>AI-powered care</span>
</div>
</div>
</section>

{/* Testimonials */}
<section id="contact" style={{ position: "relative", maxWidth: "1200px", margin: "0 auto", padding: "80px 20px 32px" }}>
<div aria-hidden="true" style={{ position: "absolute", inset: 0, pointerEvents: "none", zIndex: 0 }}>
<PawBadge color="#c4602f" size={130} rotate={20} style={{ position: "absolute", right: "6%", top: "40px", animation: "drift 10s ease-in-out infinite", opacity: .32 }} />
<PawBadge className="cm-paw-x" color="#d4b044" size={92} rotate={-15} style={{ position: "absolute", right: "26%", top: "70px", opacity: .5 }} />
<PawBadge className="cm-paw-x" color="#c4602f" size={68} rotate={-30} style={{ position: "absolute", right: "34%", top: "170px", opacity: .5 }} />
<PawBadge className="cm-paw-x" color="#d4b044" size={78} rotate={-10} style={{ position: "absolute", right: "20%", top: "250px", opacity: .5 }} />
<PawBadge className="cm-paw-x" color="#c4602f" size={122} rotate={15} style={{ position: "absolute", right: "38%", top: "330px", animation: "drift 12s 1s ease-in-out infinite", opacity: .32 }} />
<PawBadge className="cm-paw-x" color="#d4b044" size={61} rotate={35} style={{ position: "absolute", right: "8%", top: "300px", opacity: .5 }} />
<PawBadge color="#c4602f" size={130} rotate={-20} style={{ position: "absolute", left: "-24px", top: "20px", animation: "drift 9s 2s ease-in-out infinite", opacity: .32 }} />
<PawBadge className="cm-paw-x" color="#d4b044" size={58} rotate={25} style={{ position: "absolute", left: "36%", top: "50px", opacity: .5 }} />
</div>
<div className="commit-grid" style={{ position: "relative", zIndex: 1 }}>
<div className="commit-intro">
<div className="paw-duo-pill" style={{ display: "inline-flex", alignItems: "center", gap: "8px", background: "#fbf1ea", border: "1px solid #efcbb6", color: "#8f4f2f", fontSize: "12px", fontWeight: "700", letterSpacing: ".08em", padding: "7px 14px", borderRadius: "999px" }}><span style={{ width: "8px", height: "8px", borderRadius: "50%", background: "#d99a78", animation: "pulse 1.6s infinite" }}></span>OUR COMMITMENT</div>
<h2 style={{ fontFamily: "var(--font-inter), sans-serif", fontWeight: "800", fontSize: "clamp(30px, 3.6vw, 46px)", lineHeight: "1.1", color: "#343b37", margin: "16px 0 14px" }}>Built Around Their <span className="nowrap">Well-being.</span><br /><span style={{ color: "#b5704f" }}>Designed Around Your Trust.</span></h2>
<p style={{ fontSize: "17px", lineHeight: "1.7", color: "#5f6862", margin: "0", maxWidth: "940px" }}>Your pet is more than a companion. They are part of your family.</p>
<p style={{ fontSize: "17px", lineHeight: "1.7", color: "#5f6862", margin: "0 0 30px", maxWidth: "940px" }}>Zuno PetCare is designed to help pet parents stay organised, access useful information and discover relevant pet-care services through a connected digital experience.</p>
</div>
<div className="commit-cards" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gridAutoRows: "1fr", gap: "16px" }}>
<div className="lift" style={{ background: "#fff", border: "1px solid #e6e0d3", borderRadius: "22px", padding: "24px 20px", display: "flex", flexDirection: "column", animation: "fadeUp .7s .1s ease both" }}><div style={{ display: "flex", alignItems: "center", gap: "14px", paddingBottom: "16px", marginBottom: "16px", borderBottom: "1px solid #eee8dc" }}><span style={{ flex: "0 0 48px", width: "48px", height: "48px", borderRadius: "14px", background: "#eef2ec", color: "#114f3c", display: "grid", placeItems: "center" }}><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 2 4 5v6c0 5 3.4 9.4 8 11 4.6-1.6 8-6 8-11V5z"></path><path d="m9 12 2 2 4-4"></path></svg></span><h3 style={{ fontFamily: "var(--font-inter), sans-serif", fontSize: "17px", fontWeight: "700", lineHeight: "1.3", color: "#343b37", margin: "0" }}>Trusted Pet-Care Connections</h3></div><p style={{ margin: "0", fontSize: "14px", lineHeight: "1.6", color: "#5f6862" }}>Discover veterinary professionals, groomers, trainers and other pet-care providers through our participating provider network. Review relevant provider information and confirm credentials and services directly before booking.</p></div>
<div className="lift" style={{ background: "#fff", border: "1px solid #e6e0d3", borderRadius: "22px", padding: "24px 20px", display: "flex", flexDirection: "column", animation: "fadeUp .7s .2s ease both" }}><div style={{ display: "flex", alignItems: "center", gap: "14px", paddingBottom: "16px", marginBottom: "16px", borderBottom: "1px solid #eee8dc" }}><span style={{ flex: "0 0 48px", width: "48px", height: "48px", borderRadius: "14px", background: "#eef2ec", color: "#114f3c", display: "grid", placeItems: "center" }}><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="4" y="11" width="16" height="10" rx="3"></rect><path d="M8 11V7a4 4 0 0 1 8 0v4"></path></svg></span><h3 style={{ fontFamily: "var(--font-inter), sans-serif", fontSize: "17px", fontWeight: "700", lineHeight: "1.3", color: "#343b37", margin: "0" }}>Your Information<br />Matters</h3></div><p style={{ margin: "0", fontSize: "14px", lineHeight: "1.6", color: "#5f6862" }}>Your pet&apos;s information matters. We aim to handle personal information responsibly and transparently. Our <Link href="/privacy-policy" style={{ color: "inherit", textDecoration: "underline" }}>Privacy Policy</Link> explains what information is collected, how it is used, how it is stored and the choices available to you.</p></div>
<div className="lift" style={{ background: "#fff", border: "1px solid #e6e0d3", borderRadius: "22px", padding: "24px 20px", display: "flex", flexDirection: "column", animation: "fadeUp .7s .3s ease both" }}><div style={{ display: "flex", alignItems: "center", gap: "14px", paddingBottom: "16px", marginBottom: "16px", borderBottom: "1px solid #eee8dc" }}><span style={{ flex: "0 0 48px", width: "48px", height: "48px", borderRadius: "14px", background: "#eef2ec", color: "#114f3c", display: "grid", placeItems: "center" }}><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 3l1.8 4.7L18.5 9.5l-4.7 1.8L12 16l-1.8-4.7L5.5 9.5l4.7-1.8zM19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8z"></path></svg></span><h3 style={{ fontFamily: "var(--font-inter), sans-serif", fontSize: "17px", fontWeight: "700", lineHeight: "1.3", color: "#343b37", margin: "0" }}>Responsible AI, Better-Informed Care</h3></div><p style={{ margin: "0", fontSize: "14px", lineHeight: "1.6", color: "#5f6862" }}>Paw AI is designed to provide general pet-care information and assistance. It does not replace veterinary professionals or make medical decisions. Veterinary professionals remain responsible for clinical assessments, diagnoses and treatment.</p></div>
<div className="lift" style={{ background: "#fff", border: "1px solid #e6e0d3", borderRadius: "22px", padding: "24px 20px", display: "flex", flexDirection: "column", animation: "fadeUp .7s .4s ease both" }}><div style={{ display: "flex", alignItems: "center", gap: "14px", paddingBottom: "16px", marginBottom: "16px", borderBottom: "1px solid #eee8dc" }}><span style={{ flex: "0 0 48px", width: "48px", height: "48px", borderRadius: "14px", background: "#eef2ec", color: "#114f3c", display: "grid", placeItems: "center" }}><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7"></path><path d="M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7"></path></svg></span><h3 style={{ fontFamily: "var(--font-inter), sans-serif", fontSize: "17px", fontWeight: "700", lineHeight: "1.3", color: "#343b37", margin: "0" }}>Connected Care, One Platform</h3></div><p style={{ margin: "0", fontSize: "14px", lineHeight: "1.6", color: "#5f6862" }}>Bring pet profiles, everyday care information, helpful AI assistance and access to participating services together in one connected experience designed around your pet.</p></div>
</div>

<div className="commit-contact" style={{ minWidth: "0", position: "relative" }}>
<div style={{ position: "absolute", inset: "24px -12px -18px 24px", background: "#c5d3bf", borderRadius: "34px", animation: "morph 14s ease-in-out infinite" }}></div>
<div className="paw-art" style={{ position: "relative", background: "#114f3c", borderRadius: "30px", padding: "32px", color: "#fff", overflow: "hidden" }}>
<svg width="140" height="140" viewBox="0 0 24 24" fill="#114f3c" aria-hidden="true" style={{ position: "absolute", right: "-24px", top: "-20px", animation: "drift 8s ease-in-out infinite" }}><ellipse cx="12" cy="16" rx="5" ry="4.2"></ellipse><circle cx="5.5" cy="10" r="2.2"></circle><circle cx="9.5" cy="5.8" r="2.2"></circle><circle cx="14.5" cy="5.8" r="2.2"></circle><circle cx="18.5" cy="10" r="2.2"></circle></svg>
<div className="commit-contact-body" style={{ position: "relative" }}>
<div style={{ display: "inline-flex", alignItems: "center", gap: "8px", fontSize: "13px", fontWeight: "600", color: "#c5d3bf" }}><span style={{ width: "8px", height: "8px", borderRadius: "50%", background: "#a8b9a1", animation: "pulse 1.6s infinite" }}></span>GET IN TOUCH</div>
<h3 style={{ fontFamily: "var(--font-inter), sans-serif", fontWeight: "800", fontSize: "30px", lineHeight: "1.15", margin: "12px 0 8px" }}>We&apos;re Here to Help.</h3>
<p style={{ fontSize: "15px", lineHeight: "1.55", color: "#dfe7db", margin: "0 0 10px" }}>Have a question about Zuno PetCare, Paw AI, our services or partnership opportunities? We&apos;d love to hear from you.</p>
{CONTACT_ROWS.map((row, i) => (
<div key={row.label} style={{ display: "flex", alignItems: "center", gap: "14px", padding: "14px 0", borderBottom: i < CONTACT_ROWS.length - 1 ? "1px solid rgba(255,255,255,.12)" : "0" }}><span style={{ flex: "none", width: "46px", height: "46px", borderRadius: "14px", background: "rgba(168,185,161,.15)", color: "#a8b9a1", display: "grid", placeItems: "center" }}><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={row.icon}></path></svg></span><span style={{ display: "flex", flexDirection: "column", minWidth: "0" }}><span style={{ fontSize: "12px", fontWeight: "600", letterSpacing: ".04em", color: "#c5d3bf" }}>{row.label}</span>{!row.value ? <span style={{ fontSize: "15px", fontWeight: "500", fontStyle: "italic", color: "#a8b9a1" }}>{row.pending ?? "Coming soon"}</span> : row.href ? <a href={row.href} target={row.href.startsWith("http") ? "_blank" : undefined} rel={row.href.startsWith("http") ? "noopener noreferrer" : undefined} style={{ fontSize: "16px", fontWeight: "600", color: "#fff", overflowWrap: "anywhere" }}>{row.value}</a> : <span style={{ fontSize: "16px", fontWeight: "600", color: "#fff", overflowWrap: "anywhere" }}>{row.value}</span>}</span></div>
))}
<div aria-hidden="true" style={{ flex: "1 0 24px" }}></div>
<button type="button" className="btn" onClick={() => openModal("Contact Our Team")} style={{ marginTop: "0", width: "100%", height: "54px", border: "0", borderRadius: "999px", background: "#fff", color: "#114f3c", font: "inherit", fontSize: "16px", fontWeight: "700", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: "8px" }}>Contact Our Team <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"></path></svg></button>
</div>
</div>
</div>
</div>
</section>

{/* Happy tails */}
<section style={{ maxWidth: "1200px", margin: "0 auto", padding: "48px 20px 80px" }}>
<div style={{ position: "relative", background: "#eef2ec", borderRadius: "36px", padding: "44px 28px 56px", overflow: "hidden" }}>
<PawBadge color="#c4602f" size={130} style={{ position: "absolute", left: "20px", bottom: "10px", animation: "drift 8s ease-in-out infinite", opacity: .32 }} />
<PawBadge color="#d4b044" size={130} style={{ position: "absolute", right: "30px", top: "30px", animation: "drift 9s 1s ease-in-out infinite", opacity: .32 }} />
<div style={{ position: "relative", textAlign: "center", maxWidth: "700px", margin: "0 auto" }}>
<div style={{ fontSize: "13px", fontWeight: "700", letterSpacing: ".14em", color: "#114f3c" }}>OUR HAPPY TAILS</div>
<h2 style={{ fontFamily: "var(--font-inter), sans-serif", fontWeight: "800", fontSize: "clamp(28px, 3.4vw, 44px)", color: "#343b37", margin: "10px 0 10px" }}>Every Pet Has a Story.<br /><span style={{ color: "#b5704f" }}><span className="nowrap">Every Moment</span> Matters.</span></h2>
<p style={{ margin: "0 0 10px", fontSize: "16px", lineHeight: "1.65", color: "#4a524d" }}>From first steps and playful adventures to special milestones and everyday cuddles, every moment with your companion is worth celebrating.</p>
<p style={{ margin: "0", fontSize: "16px", lineHeight: "1.65", color: "#4a524d" }}>We believe every pet has a story worth sharing. Join our growing community of pet parents and celebrate the little moments that make life with pets special.</p>
</div>

<div style={{ position: "relative", marginTop: "36px" }}>
<svg viewBox="0 0 1000 80" preserveAspectRatio="none" aria-hidden="true" style={{ position: "absolute", left: "-28px", right: "-28px", top: "0", width: "calc(100% + 56px)", height: "80px" }}><path d="M0 8 Q500 90 1000 8" fill="none" stroke="#5f6862" strokeWidth="2"></path></svg>
<div style={{ position: "relative", display: "flex", flexWrap: "wrap", justifyContent: "center", gap: "28px 26px" }}>

<div style={{ marginTop: "18px", transformOrigin: "50% 0", animation: "swing 4.2s ease-in-out infinite" }}>
<span style={{ display: "block", width: "14px", height: "30px", margin: "0 auto -14px", borderRadius: "4px", background: "#114f3c", position: "relative", zIndex: "2" }}></span>
<div className="lift" style={{ background: "#fff", padding: "12px 12px 14px", borderRadius: "6px", boxShadow: "0 18px 30px -16px rgba(17,79,60,.45)", transform: "rotate(-4deg)" }}><div className="zoom" style={{ width: "228px", height: "200px", overflow: "hidden", borderRadius: "3px" }}><img src="/assets/355eeead311484d0daf5c19d2ad5584f.jpg" alt="A black, a ginger and a grey tabby kitten sitting together" style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} /></div><div style={{ fontFamily: "var(--font-inter), sans-serif", fontSize: "17px", fontWeight: "700", letterSpacing: "-.01em", color: "#343b37", textAlign: "center", marginTop: "8px" }}>The Kitten Crew</div><div style={{ fontSize: "13px", lineHeight: "1.4", color: "#5f6862", textAlign: "center", maxWidth: "228px", marginTop: "2px" }}>Little paws. Big personalities. Endless memories.</div></div>
</div>

<div style={{ marginTop: "52px", transformOrigin: "50% 0", animation: "swing 4.8s .6s ease-in-out infinite" }}>
<span style={{ display: "block", width: "14px", height: "30px", margin: "0 auto -14px", borderRadius: "4px", background: "#d99a78", position: "relative", zIndex: "2" }}></span>
<div className="lift" style={{ background: "#fff", padding: "12px 12px 14px", borderRadius: "6px", boxShadow: "0 18px 30px -16px rgba(17,79,60,.45)", transform: "rotate(3deg)" }}><div className="zoom" style={{ width: "228px", height: "200px", overflow: "hidden", borderRadius: "3px" }}><img src="/assets/pet-family.png" alt="A puppy, kitten, parrot, rabbit and ferret together" style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "45% 60%", background: "#fff", display: "block" }} /></div><div style={{ fontFamily: "var(--font-inter), sans-serif", fontSize: "17px", fontWeight: "700", letterSpacing: "-.01em", color: "#343b37", textAlign: "center", marginTop: "8px" }}>High Five, Hooman!</div><div style={{ fontSize: "13px", lineHeight: "1.4", color: "#5f6862", textAlign: "center", maxWidth: "228px", marginTop: "2px" }}>A little play, a lot of love and one happy companion.</div></div>
</div>

<div style={{ marginTop: "52px", transformOrigin: "50% 0", animation: "swing 4.5s 1.2s ease-in-out infinite" }}>
<span style={{ display: "block", width: "14px", height: "30px", margin: "0 auto -14px", borderRadius: "4px", background: "#114f3c", position: "relative", zIndex: "2" }}></span>
<div className="lift" style={{ background: "#fff", padding: "12px 12px 14px", borderRadius: "6px", boxShadow: "0 18px 30px -16px rgba(17,79,60,.45)", transform: "rotate(-2deg)" }}><div className="zoom" style={{ width: "228px", height: "200px", overflow: "hidden", borderRadius: "3px" }}><img src="/assets/18aa2ee06de9d8b1ab60541f4bfc34fe.jpg" alt="A smiling groomer brushing a relaxed ginger cat" style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} /></div><div style={{ fontFamily: "var(--font-inter), sans-serif", fontSize: "17px", fontWeight: "700", letterSpacing: "-.01em", color: "#343b37", textAlign: "center", marginTop: "8px" }}>Spa Day Vibes</div><div style={{ fontSize: "13px", lineHeight: "1.4", color: "#5f6862", textAlign: "center", maxWidth: "228px", marginTop: "2px" }}>Because every good pet deserves a little pampering.</div></div>
</div>

<div style={{ marginTop: "18px", transformOrigin: "50% 0", animation: "swing 5s .3s ease-in-out infinite" }}>
<span style={{ display: "block", width: "14px", height: "30px", margin: "0 auto -14px", borderRadius: "4px", background: "#d99a78", position: "relative", zIndex: "2" }}></span>
<div className="lift" style={{ display: "block", background: "#fff", padding: "12px 12px 14px", borderRadius: "6px", boxShadow: "0 18px 30px -16px rgba(17,79,60,.45)", transform: "rotate(5deg)" }}><div style={{ width: "228px", height: "200px", borderRadius: "3px", background: "#114f3c", color: "#fff", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: "6px", textAlign: "center", padding: "12px", boxSizing: "border-box" }}><span style={{ flex: "none", width: "44px", height: "44px", borderRadius: "50%", border: "2px dashed #a8b9a1", color: "#a8b9a1", display: "grid", placeItems: "center" }}><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"></path><circle cx="12" cy="13" r="4"></circle></svg></span><span style={{ fontFamily: "var(--font-inter), sans-serif", fontWeight: "700", fontSize: "19px", lineHeight: "1.2" }}>Your Pet Could Be Here!</span><span style={{ fontSize: "12px", lineHeight: "1.4", color: "#c5d3bf" }}>Share a favourite photo, a memorable moment or a story with the Zuno PetCare community.</span><span style={{ fontSize: "13px", fontWeight: "700", color: "#a8b9a1" }}>#ZunoPetCare</span></div><div style={{ fontFamily: "var(--font-inter), sans-serif", fontSize: "17px", fontWeight: "700", letterSpacing: "-.01em", color: "#114f3c", textAlign: "center", marginTop: "8px" }}>Share Your Moment</div></div>
</div>

</div>
</div>

<div style={{ position: "relative", textAlign: "center", marginTop: "40px" }}>
<button className="btn" onClick={() => openModal("Share Your Happy Tail (#ZunoPetCare)")} style={{ display: "inline-flex", alignItems: "center", gap: "8px", background: "#114f3c", color: "#fff", border: "0", font: "inherit", cursor: "pointer", fontWeight: "600", fontSize: "15px", padding: "14px 26px", borderRadius: "999px" }}>Share Your Moment <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"></path></svg></button>
<p style={{ margin: "14px 0 0", fontSize: "13px", lineHeight: "1.5", color: "#5f6862" }}>Photos and stories are shared only with the appropriate permission of the pet owner or contributor. Submitted content may be reviewed before publication.</p>
</div>
</div>
</section>

{/* Footer */}
<footer className="site-footer">
<div className="ft-wrap">

<div className="ft-top">
<div className="ft-top-text">
<h2>Better Care for Every Paw.</h2>
<p>Pet-care tips, platform updates and launch news, straight to your inbox.</p>
</div>
<form onSubmit={subscribe} className="ft-news-form">
<label htmlFor="ft-email" style={{ position: "absolute", width: "1px", height: "1px", overflow: "hidden", clip: "rect(0 0 0 0)" }}>Email address</label>
<input id="ft-email" type="email" required placeholder="Your email address" />
<button type="submit">Subscribe</button>
</form>
</div>

<div className="ft-grid">
<div className="ft-brand">
<ZunoLogo tone="light" size={34} />
<p>An AI-powered connected pet-care platform bringing pet parents, veterinary professionals and pet-care providers together.</p>
<div className="ft-social" aria-label="Zuno PetCare on social media">
<span title="LinkedIn" aria-label="LinkedIn" role="img"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-4 0v7h-4v-7a6 6 0 0 1 6-6zM2 9h4v12H2zM4 6a2 2 0 1 0 0-4 2 2 0 0 0 0 4z"></path></svg></span>
<span title="Instagram" aria-label="Instagram" role="img"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"></rect><circle cx="12" cy="12" r="4"></circle><circle cx="17.5" cy="6.5" r=".8" fill="currentColor"></circle></svg></span>
<span title="Facebook" aria-label="Facebook" role="img"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"></path></svg></span>
<span title="YouTube" aria-label="YouTube" role="img"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M22.5 6.4a2.8 2.8 0 0 0-2-2C18.8 4 12 4 12 4s-6.8 0-8.5.4a2.8 2.8 0 0 0-2 2A29 29 0 0 0 1 12a29 29 0 0 0 .5 5.6 2.8 2.8 0 0 0 2 2c1.7.4 8.5.4 8.5.4s6.8 0 8.5-.4a2.8 2.8 0 0 0 2-2A29 29 0 0 0 23 12a29 29 0 0 0-.5-5.6z"></path><path d="m10 15 5-3-5-3z"></path></svg></span>
</div>
</div>

<div className="ft-col">
<h3>Platform</h3>
<a href="#contact">Why Zuno PetCare</a><a href="#services">Services</a><a href="#pawai">Paw AI</a><a href="#how">How It Works</a><a href="#shop">Pet Shop</a>
</div>

<div className="ft-col">
<h3>Legal</h3>
{LEGAL.map(([href, label]) => (<Link key={href} href={href}>{label}</Link>))}<button type="button" onClick={() => setCookieOpen(true)}>Cookie Settings</button>
</div>

<div className="ft-col">
<h3>Support</h3>
<a href="#contact">Contact Us</a><button type="button" onClick={openEarly}>Get Early Access</button>{CONTACT.phone && <span>{CONTACT.phone}</span>}
</div>
</div>

<div className="ft-bottom">
<span>© 2026 Zuno PetCare. All rights reserved.</span>
<span className="ft-tag">AI-Powered Pet Care, Connected.</span>
</div>
</div>
</footer>

{bookOpen && (
<div className="bk-overlay" onClick={(e) => e.target === e.currentTarget && closeBook()}>
<div role="dialog" aria-modal="true" aria-labelledby="bk-title" className="bk-dialog">
{notBooked && (<form onSubmit={submitBook} className="bk-form">
<div className="bk-head">
<svg className="bk-head-paw" width="150" height="150" viewBox="0 0 24 24" fill="#0a4431" aria-hidden="true"><ellipse cx="12" cy="16" rx="5" ry="4.2"></ellipse><circle cx="5.5" cy="10" r="2.2"></circle><circle cx="9.5" cy="5.8" r="2.2"></circle><circle cx="14.5" cy="5.8" r="2.2"></circle><circle cx="18.5" cy="10" r="2.2"></circle></svg>
<span className="bk-head-icon">{isEarly
  ? <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 2l2.2 5.8L20 10l-5.8 2.2L12 18l-2.2-5.8L4 10l5.8-2.2z"></path></svg>
  : <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="3"></rect><path d="M8 3v4M16 3v4M3 10h18"></path></svg>}</span>
<div className="bk-head-text">
<h2 id="bk-title">{bookTitle}</h2>
<p>{isEarly ? "Join the waitlist and be first to try Zuno PetCare when we launch." : "Tell us a little about you and your pet. We’ll call to confirm."}</p>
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

<div className="bk-full" style={{ marginTop: "16px" }}><label htmlFor="bk-note" className="bk-label">Anything we should know? <span style={{ fontWeight: 500, color: "#8e968f" }}>(optional)</span></label><textarea id="bk-note" name="note" rows={3} placeholder={isEarly ? "What would you love Zuno PetCare to help with?" : "Symptoms, behaviour, special needs..."} className="bk-input bk-textarea"></textarea></div>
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
<p>{isEarly ? "Thank you for joining! We’ll let you know as soon as Zuno PetCare launches." : "Thank you! Your request has been received by the Zuno PetCare team. We’ll call you shortly to confirm."}</p>
<button type="button" onClick={closeBook} className="btn bk-submit" style={{ width: "auto", padding: "0 36px" }}>Done</button>
</div>
)}
</div>
</div>
)}

<CookieSettings open={cookieOpen} onClose={closeCookies} onSaved={toast} />

<button type="button" className={showTop ? "to-top is-visible" : "to-top"} aria-label="Back to top" tabIndex={showTop ? 0 : -1} onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 19V5M5 12l7-7 7 7"></path></svg></button>

{toastMsg && (
<div role="status" aria-live="polite" style={{ position: "fixed", right: "20px", bottom: "20px", left: "auto", zIndex: "110", maxWidth: "min(380px, calc(100vw - 40px))", display: "flex", alignItems: "center", gap: "12px", background: "#114f3c", color: "#fff", padding: "14px 18px", borderRadius: "18px", boxShadow: "0 24px 40px -20px rgba(0,0,0,.55)", border: "1px solid rgba(168,185,161,.3)", fontSize: "14px", fontWeight: "500", lineHeight: "1.45", animation: "popIn .4s ease both" }}><span style={{ flex: "none", width: "26px", height: "26px", borderRadius: "50%", background: "#1f6a52", display: "grid", placeItems: "center" }}><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m5 12 5 5L20 7"></path></svg></span>{toastMsg}</div>
)}
</div>
  );
}
