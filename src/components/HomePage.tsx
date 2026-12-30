"use client";
/* eslint-disable @next/next/no-img-element -- plain <img> for the small icons and thumbnails; photos use next/image */

import { Fragment, useCallback, useEffect, useRef, useState, type CSSProperties, type SubmitEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import ContactSection, { CONTACT } from "@/components/ContactSection";
import CookieSettings from "@/components/CookieSettings";
import LangPicker from "@/components/LangPicker";
import useDialog from "@/components/useDialog";
import useEqualLines from "@/components/useEqualLines";
import ZunoLogo from "@/components/ZunoLogo";
import { pickReply } from "@/lib/chat";
import type { Dict, Locale } from "@/lib/i18n";
import { mailtoUrl } from "@/lib/mailto";

// Sample pet used in the Paw AI phone and the booking form; replaces {pet} in the copy.
const PET_NAME = "Zuno";
const pet = (s: string) => s.replaceAll("{pet}", PET_NAME);

// Booking form: position of a service in t.book.services.
const EARLY = 0, CONSULT = 1, CARE_BOX = 5;

const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// Section links, in the order of t.nav.items.
const NAV = ["#home", "#services", "#pawai", "#shop", "#how", "#contact"];

// In the order of t.footer.legalLinks.
const LEGAL = ["/privacy-policy", "/terms-and-conditions", "/privacy-policy#cookies"];

const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

const week = [40, 52, 46, 70, 82, 60, 92].map((v, i) => ({
  day: days[i],
  h: v + "%",
  c: i === 4 ? "#114f3c" : "#a8b9a1",
  d: (0.3 + i * 0.1).toFixed(1) + "s",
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
  { bg: "#f7e6dc", img: "/assets/shop/food.png" },
  { bg: "#f4e4e0", img: "/assets/shop/toys.png" },
  { bg: "#eef2ec", img: "/assets/shop/beds.png" },
  { bg: "#e2ecea", img: "/assets/shop/grooming.png" },
  { bg: "#f4e4e0", img: "/assets/shop/health.png" },
  { bg: "#e8ede4", img: "/assets/shop/collars.png" },
];
const shopPerks = [
  { icon: <><path d="M3 7h11v9H3zM14 10h4l3 3v3h-7"></path><circle cx="7" cy="18" r="2"></circle><circle cx="17" cy="18" r="2"></circle></> },
  { icon: <><circle cx="11" cy="11" r="7"></circle><path d="m20 20-3.5-3.5"></path></> },
  { icon: <><path d="M12 3l1.8 4.7L18.5 9.5l-4.7 1.8L12 16l-1.8-4.7L5.5 9.5l4.7-1.8z"></path></> },
  { icon: <><path d="M6 7h12l1 14H5z"></path><path d="M9 7a3 3 0 0 1 6 0"></path></> },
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
  { name: "Max", src: "/assets/pet-beagle-hd.jpg", pos: "62% 45%" },
  { name: "Luna", src: "/assets/pet-cat-hd.jpg", pos: "50% 38%" },
  { name: "Coco", src: "/assets/pet-rabbit-hd.jpg", pos: "50% 55%" },
  { name: "Kiwi", src: "/assets/pet-parrot-hd.jpg", pos: "35% 40%" },
  { name: "Nibbles", src: "/assets/pet-hamster-hd.jpg", pos: "50% 50%" },
];
const CARE_DECK_MS = 3400;
// Where a card sits by its place in the deck (0 = front). Cards past the third wait hidden at the back.
const deckSlot = (k: number) =>
  k === 0 ? "translate3d(0,0,0) rotate(0deg)" :
  k === 1 ? "translate3d(40px,-18px,-70px) rotate(8deg) scale(.95)" :
  k === 2 ? "translate3d(-40px,-30px,-140px) rotate(-9deg) scale(.9)" :
  "translate3d(0,-40px,-200px) scale(.86)";

function CareBoxPet({ t }: { t: Dict }) {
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
    if (!reducedMotion()) setLeaving(cur); // cleared when the swipe animation ends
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
    if (paused || !onScreen || reducedMotion()) return;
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
  const front = CARE_DECK[active];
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
                <Image src={p.src} alt={t.breedAlts[i]} fill sizes="400px" quality={85} style={{ objectPosition: p.pos }} />
                <span className="deck-shine" aria-hidden="true"></span>
                <figcaption><strong>{p.name}</strong><span>{t.breeds[i]}</span></figcaption>
              </figure>
            );
          })}
          <span key={front.name} className="deck-chip" aria-live="polite"><svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2l2.2 5.8L20 10l-5.8 2.2L12 18l-2.2-5.8L4 10l5.8-2.2z"></path></svg>{t.shop.pickedFor} {front.name}</span>
        </div>
      </div>
      <span className="deck-shadow" aria-hidden="true"></span>
      <div className="deck-dots" role="group" aria-label={t.hero.choosePet}>
        {CARE_DECK.map((p, i) => (
          <button key={p.name} type="button" className={i === active ? "is-on" : ""} aria-label={`${t.shop.show} ${p.name}, ${t.breeds[i]}`} aria-pressed={i === active} onClick={() => go(i)}></button>
        ))}
      </div>
    </div>
  );
}

const petData = [
  // Free HD photos from Unsplash (Unsplash License): Artem Beliaikin, Daniel Gomez, Sandy Millar, David Clode.
  { name: "Max", thumb: "/assets/pet-beagle-thumb.jpg", big: "/assets/pet-beagle-hd.jpg", pos: "62% 45%", weight: "11.2 kg", act: "84%", score: 93 },
  { name: "Luna", thumb: "/assets/pet-cat-thumb.jpg", big: "/assets/pet-cat-hd.jpg", pos: "50% 38%", weight: "4.6 kg", act: "72%", score: 92 },
  { name: "Coco", thumb: "/assets/pet-rabbit-thumb.jpg", big: "/assets/pet-rabbit-hd.jpg", pos: "50% 55%", weight: "2.1 kg", act: "68%", score: 88 },
  { name: "Kiwi", thumb: "/assets/pet-parrot-thumb.jpg", big: "/assets/pet-parrot-hd.jpg", pos: "35% 40%", weight: "130 g", act: "90%", score: 95 },
  { name: "Nibbles", thumb: "/assets/pet-hamster-thumb.jpg", big: "/assets/pet-hamster-hd.jpg", pos: "50% 50%", weight: "45 g", act: "85%", score: 90 },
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

// Icon path per service, in the order of t.svc.items.
const svcIcons = [
  "M6 3v5a5 5 0 0 0 10 0V3M11 13v2a5 5 0 0 0 10 0v-2M19 11a2 2 0 1 0 4 0a2 2 0 1 0-4 0",
  "M6 9a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM6 21a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM20 4 8.1 15.9M14.5 14.5 20 20M8.1 8.1 12 12",
  "M22 10 12 5 2 10l10 5 10-5zM6 12v5c3 3 9 3 12 0v-5",
  "M3 10l9-7 9 7v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1zM12 17s-3-1.8-3-3.6a1.6 1.6 0 0 1 3-.9 1.6 1.6 0 0 1 3 .9c0 1.8-3 3.6-3 3.6z",
  "M3 5h18v14H3zM7 10a2 2 0 1 0 4 0 2 2 0 0 0-4 0M6 16c.5-1.5 2-2.5 3-2.5s2.5 1 3 2.5M14 9h4M14 13h4",
  "M3 18V8M3 13h18v5M21 13a3 3 0 0 0-3-3h-7v3M5 10a2 2 0 1 0 4 0 2 2 0 0 0-4 0",
  "M10.5 13.5 3 21M17.8 19.2 16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-.5-.1-.9.1-1.1.5l-.3.5c-.2.5-.1 1 .3 1.3L9 12l-2 3H4l-1 1 3 2 2 3 1-1v-3l3-2 3.5 5.3c.3.4.8.5 1.3.3l.5-.2c.4-.3.6-.7.5-1.2z",
  "M12 21s-8-5.2-8-11a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 10c0 5.8-8 11-8 11z",
  "M5 17h14M5 17a2 2 0 1 0 4 0 2 2 0 0 0-4 0M15 17a2 2 0 1 0 4 0 2 2 0 0 0-4 0M3 17v-5l2-5h14l2 5v5M3 12h18",
  "M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2zM8 13a4 4 0 1 0 8 0 4 4 0 0 0-8 0",
  "M22 12h-4l-3 9L9 3l-3 9H2",
  "M11 4a2 2 0 1 0 4 0 2 2 0 0 0-4 0M8 21l3-6 3 2v4M7 12l3-4 4 1 3 3M17 12l3 9",
];

const svcAll = svcIcons.map((icon, i) => ({
  icon,
  num: String(i + 1).padStart(2, "0"),
  color: T[i % 5][0],
  tint: T[i % 5][1],
  delay: ((i % 5) * 0.06).toFixed(2) + "s",
}));

export default function HomePage({ t, lang }: { t: Dict; lang: Locale }) {
  const [sel, setSel] = useState(0);
  const [svcOpen, setSvcOpen] = useState(false);
  const [bookOpen, setBookOpen] = useState(false);
  const [booked, setBooked] = useState(false);
  const [bookTitle, setBookTitle] = useState("");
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
  // Only the first photo loads with the page; the others follow once the page is ready.
  const [ready, setReady] = useState(false);
  const loaded = useRef(new Set<number>());
  const [lap, setLap] = useState(0);
  useEffect(() => {
    let timer = 0;
    const start = () => { timer = window.setTimeout(() => setReady(true), 200); };
    if (document.readyState === "complete") start();
    else window.addEventListener("load", start);
    return () => { clearTimeout(timer); window.removeEventListener("load", start); };
  }, []);
  // The scan line runs once from top to bottom, then the next pet comes in (or it scans again while that photo loads).
  const nextPet = () => {
    const next = (sel + 1) % petData.length;
    if (loaded.current.has(next)) setSel(next);
    else setLap((l) => l + 1);
  };

  const svcShown = svcOpen ? svcAll : svcAll.slice(0, 8);
  const svcLabel = svcOpen ? t.svc.less : t.svc.more;
  const svcRot = svcOpen ? "rotate(180deg)" : "none";
  const toggleSvc = () => setSvcOpen((o) => !o);
  useEqualLines(svcOpen);

  const notBooked = !booked;
  const [bkSvc, setBkSvc] = useState(CONSULT);
  const isEarly = bkSvc === EARLY;
  const openModal = (title: string, service = CONSULT) => {
    setBookTitle(title);
    setBkSvc(service);
    setBookOpen(true);
    setBooked(false);
  };
  const openEarly = () => openModal(t.nav.early, EARLY);
  const closeBook = useCallback(() => {
    setBookOpen(false);
    setBooked(false);
  }, []);
  const submitBook = (e: SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const get = (k: string) => String(data.get(k) ?? "");
    const b = t.book;
    // No mail service yet: like the contact form, this opens the visitor's email app with the request filled in.
    window.location.href = mailtoUrl(CONTACT.email, `${bookTitle} - ${get("name")}`, get("note"), [
      [b.service, b.services[bkSvc]], [b.name, get("name")], [b.phone, get("phone")], [b.petName, get("pet")],
      [b.petType, get("petType")], [b.date, get("date")], [b.time, get("time")],
    ]);
    setBooked(true);
  };
  const [careDone, setCareDone] = useState(() => careData.map((list) => list.map((c) => c.done)));
  const toggleCare = (pi: number, ci: number) => setCareDone((all) => all.map((list, i) => (i === pi ? list.map((d, j) => (j === ci ? !d : d)) : list)));
  const pendingReplies = useRef(0);

  const bookBox = useDialog(bookOpen, closeBook);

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

  const toast = (msg: string, ms = 4000) => {
    setToastMsg(msg);
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToastMsg(""), ms);
  };

  const ask = (q: string) => {
    const text = q.trim();
    if (!text) return;
    setChat((c) => [...c, { user: true, text }]);
    setTyping(true);
    pendingReplies.current += 1;
    setTimeout(() => {
      setChat((c) => [...c, { user: false, text: pet(pickReply(text, t.ai)) }]);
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
    const email = String(new FormData(e.currentTarget).get("email") ?? "");
    window.location.href = mailtoUrl(CONTACT.email, t.footer.subscribe, "", [[t.footer.email, email]]);
    e.currentTarget.reset();
    toast(`${t.contact.opened} ${CONTACT.email}`, 10000);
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
      target.scrollIntoView({ behavior: reducedMotion() ? "auto" : "smooth", block: "start" });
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
      let cur = NAV[0];
      let best = -Infinity;
      for (const href of NAV) {
        const el = document.getElementById(href.slice(1));
        if (!el) continue;
        const top = el.getBoundingClientRect().top + window.scrollY;
        if (top <= line && top > best) { best = top; cur = href; }
      }
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) cur = NAV[NAV.length - 1];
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
<a href="#home" aria-label={t.nav.home} className="site-logo"><ZunoLogo tone="light" size={34} /></a>
<nav aria-label="Main" id="main-nav" className={menuOpen ? "main-nav is-open" : "main-nav"}>
{NAV.map((href, i) => (
<a key={href} href={href} data-label={t.nav.items[i]} onClick={(e) => goTo(e, href)} aria-current={href === activeHref ? "location" : undefined} className={href === activeHref ? "nav-link is-active" : "nav-link"}>{t.nav.items[i]}</a>
))}
<button type="button" className="btn nav-cta" onClick={() => { setMenuOpen(false); openEarly(); }}>{t.nav.early}</button>
</nav>
<div className="site-actions">
<LangPicker lang={lang} label={t.nav.language} onOpen={() => setMenuOpen(false)} />
<button className="btn early-btn" onClick={openEarly}><svg width="18" height="18" viewBox="0 0 24 24" fill="#d99a78" aria-hidden="true"><ellipse cx="12" cy="16" rx="5" ry="4.2"></ellipse><circle cx="5.5" cy="10" r="2.2"></circle><circle cx="9.5" cy="5.8" r="2.2"></circle><circle cx="14.5" cy="5.8" r="2.2"></circle><circle cx="18.5" cy="10" r="2.2"></circle></svg>{t.nav.early}</button>
<button type="button" className="menu-btn" aria-label={menuOpen ? t.nav.close : t.nav.open} aria-expanded={menuOpen} aria-controls="main-nav" onClick={() => setMenuOpen((o) => !o)}><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">{menuOpen ? <path d="M6 6l12 12M18 6 6 18"></path> : <path d="M4 7h16M4 12h16M4 17h16"></path>}</svg></button>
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
<h1 style={{ fontFamily: "var(--font-inter), sans-serif", fontWeight: "800", fontSize: "clamp(38px, 4.4vw, 64px)", lineHeight: "1", letterSpacing: "-.03em", color: "#343b37", margin: "8px 0 18px", animation: "fadeUp .8s .15s ease both" }}>{t.hero.h[0]}<br /><span style={{ color: "#b5704f" }}>{t.hero.h[1].replace(/\S+$/, "")}<span className="paw-duo-inline" style={{ whiteSpace: "nowrap" }}>{t.hero.h[1].match(/\S+$/)?.[0]}</span></span></h1>
<p style={{ fontSize: "19px", lineHeight: "1.5", color: "#4a524d", margin: "0 0 16px", maxWidth: "600px", animation: "fadeUp .8s .3s ease both" }}>{t.hero.p1}</p>
<p style={{ fontSize: "17px", lineHeight: "1.7", color: "#5f6862", margin: "0", maxWidth: "600px", animation: "fadeUp .8s .38s ease both" }}>{t.hero.p2}</p>
<div style={{ display: "flex", flexWrap: "wrap", gap: "12px", margin: "28px 0 0", animation: "fadeUp .8s .45s ease both" }}>
<a href="#services" className="btn" style={{ display: "inline-flex", alignItems: "center", gap: "8px", background: "#114f3c", color: "#fff", fontWeight: "600", fontSize: "15px", padding: "14px 24px", borderRadius: "999px" }}>{t.hero.explore} <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"></path></svg></a>
<button className="btn" onClick={openEarly} style={{ display: "inline-flex", alignItems: "center", gap: "8px", background: "#fff", color: "#114f3c", font: "inherit", fontWeight: "600", fontSize: "15px", padding: "13px 24px", borderRadius: "999px", border: "1.5px solid #c5d3bf", cursor: "pointer" }}>{t.nav.early}</button>
</div>

<div className="hero-quick">
<div className="hq-grid">
<div className="lift hq-card">
<span className="hq-ic hq-mint"><svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 21s-7-4.4-9.3-9A5.5 5.5 0 0 1 12 6a5.5 5.5 0 0 1 9.3 6c-2.3 4.6-9.3 9-9.3 9z"></path></svg></span>
<div className="hq-text"><h2>{t.hero.score}</h2><p className="hq-desc">{t.hero.scoreDesc}</p></div>
</div>

<div className="lift hq-card">
<span className="hq-ic hq-sage"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true"><circle cx="14" cy="4" r="2"></circle><path d="M8 21l3-6 3 2v4M7 12l3-4 4 1 3 3"></path></svg></span>
<div className="hq-text"><h2>{t.hero.activity}</h2><p className="hq-value">{t.hero.week}</p></div>
<span className="hq-bars" role="img" aria-label={t.hero.activityAria}>
{week.map((w, wi) => (<span key={wi} style={{ height: w.h, background: w.c, animation: `grow 1s ${w.d} ease-out both` }}></span>))}
</span>
</div>

<div className="lift hq-card">
<span className="hq-ic hq-dark"><svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2l2.2 6.6L21 11l-6.8 2.4L12 20l-2.2-6.6L3 11l6.8-2.4z"></path></svg></span>
<div className="hq-text"><h2>{t.hero.aiCare}</h2><p className="hq-value">{t.hero.available}</p></div>
<span className="hq-dot" aria-hidden="true"></span>
</div>

<a href="#services" onClick={(e) => goTo(e, "#services")} className="lift hq-card">
<span className="hq-ic hq-peach"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true"><path d="M6 3v6a4 4 0 0 0 8 0V3M10 13v3a5 5 0 0 0 10 0v-2"></path><circle cx="20" cy="12" r="2"></circle></svg></span>
<div className="hq-text"><h2>{t.hero.vet}</h2><p className="hq-value">{t.hero.exploreServices}</p></div>
<svg className="hq-arrow" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"></path></svg>
</a>
</div>
</div>


</div>

{/* Right: pet scanner + recent updates */}
<div className="hero-right" style={{ flex: "1 1 560px", minWidth: "0", display: "flex", flexDirection: "column", gap: "16px", alignSelf: "stretch" }}>
<div className="pet-stage pet-bento" role="group" aria-label={t.hero.dashboard} style={{ flex: "1", display: "flex", flexDirection: "column", gap: "14px", animation: "fadeUp .8s .2s ease both" }}>

<div className="pet-card" style={{ flex: "1", display: "flex", flexDirection: "column", position: "relative", borderRadius: "30px", overflow: "hidden", background: "#fff", border: "1px solid #e6e0d3", boxShadow: "0 30px 50px -34px rgba(17,79,60,.6)" }}>
<div className="bento-photo" style={{ position: "relative", flex: "1 0 400px", background: "#dfe7db" }}>
{pets.map((p, pi) => (p.on || ready) && (<Image key={p.name} src={p.big} alt={p.on ? t.breedAlts[pi] : ""} aria-hidden={!p.on} fill sizes="(max-width: 560px) 480px, (max-width: 1000px) 100vw, 760px" quality={85} loading="eager" fetchPriority={pi === 0 ? "high" : "low"} onLoad={() => loaded.current.add(pi)} onError={() => loaded.current.add(pi)} className={p.on ? "bento-img is-on" : "bento-img"} style={{ objectPosition: p.pos }} />))}
<div key={`${sel}-${lap}`} aria-hidden="true" className="bento-scan" onAnimationEnd={nextPet}></div>
<span style={{ position: "absolute", left: "18px", top: "18px", display: "inline-flex", alignItems: "center", gap: "8px", padding: "7px 12px", borderRadius: "999px", background: "rgba(255,255,255,.9)", backdropFilter: "blur(8px)", fontSize: "12px", fontWeight: "700", color: "#114f3c" }}><span style={{ position: "relative", width: "8px", height: "8px", borderRadius: "50%", background: "#d99a78" }}><span style={{ position: "absolute", inset: "-4px", borderRadius: "50%", border: "2px solid rgba(217,154,120,.55)", animation: "ring 1.6s ease-out infinite" }}></span></span>Paw AI</span>
<div style={{ position: "absolute", left: "24px", right: "24px", bottom: "46px", color: "#fff", textShadow: "0 2px 12px rgba(0,0,0,.45)" }}>
<div style={{ fontFamily: "var(--font-inter), sans-serif", fontWeight: "800", fontSize: "32px", lineHeight: "1.05" }}>{cur.name}</div>
<div style={{ marginTop: "4px", fontSize: "14px", color: "#fff" }}>{t.breeds[sel]}</div>
</div>
</div>

<div className="pet-stats" style={{ position: "relative", zIndex: 1, marginTop: "-26px", background: "#fff", borderRadius: "26px 26px 0 0", padding: "22px 18px 18px", display: "grid", gridTemplateColumns: "1.15fr 1fr 1fr", gap: "12px" }}>
<span aria-hidden="true" style={{ position: "absolute", left: "50%", top: "9px", width: "40px", height: "4px", marginLeft: "-20px", borderRadius: "999px", background: "#e6e0d3" }}></span>

<div className="bento-score paw-art paw-art--sm" style={{ position: "relative", borderRadius: "20px", padding: "14px", background: "#114f3c", color: "#fff", display: "flex", alignItems: "center", gap: "12px", overflow: "hidden" }}>
<svg width="62" height="62" viewBox="0 0 104 104" aria-hidden="true" style={{ flex: "none" }}><circle cx="52" cy="52" r="42" fill="none" stroke="rgba(246,242,233,.14)" strokeWidth="10"></circle><circle cx="52" cy="52" r="42" fill="none" stroke="#d99a78" strokeWidth="10" strokeLinecap="round" strokeDasharray={`${(cur.score / 100) * 263.9} 263.9`} transform="rotate(-90 52 52)" style={{ transition: "stroke-dasharray .8s ease" }}></circle><text x="52" y="62" textAnchor="middle" fill="#fff" style={{ fontFamily: "var(--font-inter), sans-serif", fontWeight: 800, fontSize: "30px" }}>{cur.score}</text></svg>
<span><span style={{ display: "block", fontFamily: "var(--font-inter), sans-serif", fontWeight: "700", fontSize: "15px", lineHeight: "1.2" }}>{t.hero.score}</span><span style={{ fontSize: "12px", color: "#a8b9a1" }}>{t.hero.week}</span></span>
</div>

<div className="bento-weight" style={{ borderRadius: "20px", padding: "14px", background: "#f6f2e9", display: "flex", flexDirection: "column", justifyContent: "space-between", gap: "6px" }}>
<div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}><span style={{ fontSize: "13px", fontWeight: "600", color: "#5f6862" }}>{t.hero.weight}</span><span style={{ width: "28px", height: "28px", borderRadius: "9px", background: "#fff", color: "#114f3c", display: "grid", placeItems: "center" }}><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="4" y="4" width="16" height="16" rx="4"></rect><path d="M9 10a3 3 0 0 1 6 0M12 10l1.5-2"></path></svg></span></div>
<div style={{ fontFamily: "var(--font-inter), sans-serif", fontWeight: "800", fontSize: "22px", lineHeight: "1", color: "#343b37" }}>{cur.weight}</div>
<svg width="100%" height="22" viewBox="0 0 120 34" preserveAspectRatio="none" aria-hidden="true"><path d="M2 28 L22 22 L40 25 L62 13 L82 16 L100 8 L118 4" fill="none" stroke="#b5704f" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke"></path><path d="M2 28 L22 22 L40 25 L62 13 L82 16 L100 8 L118 4 L118 34 L2 34 Z" fill="rgba(217,154,120,.16)"></path></svg>
</div>

<div className="bento-act" style={{ borderRadius: "20px", padding: "14px", background: "#f7e6dc", display: "flex", flexDirection: "column", justifyContent: "space-between", gap: "6px" }}>
<span style={{ fontSize: "13px", fontWeight: "600", color: "#8f4f2f" }}>{t.hero.activity}</span>
<span style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between", gap: "8px" }}>
<span style={{ fontFamily: "var(--font-inter), sans-serif", fontWeight: "800", fontSize: "22px", lineHeight: "1", color: "#343b37" }}>{cur.act}</span>
<span aria-hidden="true" style={{ display: "flex", alignItems: "flex-end", gap: "4px", height: "28px" }}><span style={{ width: "6px", height: "45%", borderRadius: "3px", background: "#efcbb6", transformOrigin: "bottom", animation: "eq 1.1s ease-in-out infinite" }}></span><span style={{ width: "6px", height: "70%", borderRadius: "3px", background: "#d99a78", transformOrigin: "bottom", animation: "eq 1.1s .2s ease-in-out infinite" }}></span><span style={{ width: "6px", height: "100%", borderRadius: "3px", background: "#b5704f", transformOrigin: "bottom", animation: "eq 1.1s .4s ease-in-out infinite" }}></span></span>
</span>
<span aria-hidden="true" style={{ height: "5px", borderRadius: "999px", background: "rgba(181,112,79,.18)", overflow: "hidden" }}><span style={{ display: "block", width: cur.act, height: "100%", borderRadius: "999px", background: "#b5704f", transition: "width .6s ease" }}></span></span>
</div>
</div>
</div>

<div className="bento-pets" role="group" aria-label={t.hero.choosePet} style={{ display: "grid", gridTemplateColumns: "repeat(5, minmax(0, 1fr))", gap: "6px", padding: "6px", borderRadius: "22px", background: "#f6f2e9", border: "1px solid #e6e0d3" }}>
{pets.map((p, pi) => (<Fragment key={pi}>
<button aria-label={`${p.name}, ${t.breeds[pi]}`} aria-pressed={p.on} onClick={p.pick} className={p.on ? "bento-pet is-on" : "bento-pet"}><span className="bento-pet-av"><img src={p.thumb} alt="" /></span><span className="bento-pet-name">{p.name}</span></button>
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
<p className="hero-note" style={{ margin: "24px 0 0", fontSize: "12px", lineHeight: "1.5", color: "#5f6862", textAlign: "center" }}>{t.hero.note}</p>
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
<div style={{ fontSize: "13px", fontWeight: "700", letterSpacing: ".14em", color: "#114f3c" }}>{t.svc.eyebrow}</div>
<h2 className="one-line" style={{ fontFamily: "var(--font-inter), sans-serif", fontWeight: "800", fontSize: "clamp(30px, 3.6vw, 44px)", lineHeight: "1.1", color: "#343b37", margin: "10px 0 12px" }}>{t.svc.h[0]} <span style={{ color: "#b5704f" }}>{t.svc.h[1]}</span></h2>
<p style={{ fontSize: "17px", lineHeight: "1.7", color: "#5f6862", margin: "0 auto", maxWidth: "860px" }}>{t.svc.p}</p>
</div>
<div className="svc" style={{ position: "relative", zIndex: 1, display: "grid", gridTemplateColumns: "repeat(8, minmax(0, 1fr))", gridAutoRows: "1fr", gap: "20px" }}>
{svcShown.map((v, vi) => (<Fragment key={vi}>
<div className="svc-card"
  style={{ position: "relative", background: "#fff", border: "1px solid #e6e0d3", borderRadius: "24px", padding: "24px 22px 22px", height: "100%", boxSizing: "border-box", display: "flex", flexDirection: "column", overflow: "hidden", transition: "background .35s, border-color .35s, transform .35s, box-shadow .35s", animation: `fadeUp .5s ${v.delay} ease both` }}>
<span className="svc-num" style={{ position: "absolute", right: "18px", top: "10px", fontFamily: "var(--font-inter), sans-serif", fontWeight: "800", fontSize: "46px", lineHeight: "1", color: "#efeadf", transition: "color .35s" }}>{v.num}</span>
<span className="svc-ic" style={{ position: "relative", width: "58px", height: "58px", borderRadius: "18px", background: v.color, color: "#fff", display: "grid", placeItems: "center", boxShadow: `0 12px 22px -12px ${v.color}`, transition: "transform .35s, background .35s, color .35s" }}><svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={v.icon}></path></svg></span>
<h3 data-eq="svc-name" style={{ position: "relative", fontFamily: "var(--font-inter), sans-serif", fontSize: "19px", fontWeight: "700", lineHeight: "1.3", color: "#343b37", margin: "20px 0 6px", transition: "color .35s" }}>{t.svc.items[vi][0]}</h3>
<div className="svc-sub" data-eq="svc-sub" style={{ position: "relative", fontSize: "13px", fontWeight: "700", lineHeight: "1.4", color: v.color, transition: "color .35s" }}>{t.svc.items[vi][1]}</div>
<p className="svc-desc" data-eq="svc-desc" style={{ position: "relative", margin: "10px 0 0", fontSize: "14px", lineHeight: "1.6", color: "#5f6862", transition: "color .35s" }}>{t.svc.items[vi][2]}</p>
</div>
</Fragment>))}
</div>
<div style={{ textAlign: "center", marginTop: "32px" }}><button className="btn" onClick={toggleSvc} aria-expanded={svcOpen} style={{ display: "inline-flex", alignItems: "center", gap: "8px", background: "#114f3c", color: "#fff", font: "inherit", fontWeight: "600", fontSize: "15px", padding: "14px 26px", border: "0", borderRadius: "999px", cursor: "pointer" }}>{svcLabel} <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true" style={{ transform: svcRot, transition: "transform .3s" }}><path d="m6 9 6 6 6-6"></path></svg></button></div>
<p style={{ margin: "16px 0 0", fontSize: "13px", lineHeight: "1.5", color: "#5f6862", textAlign: "center" }}>{t.svc.note}</p>
</section>

{/* Paw AI */}
<section className="paw-art paw-art--lg" id="pawai" style={{ position: "relative", background: "#114f3c", overflow: "hidden" }}>
<svg width="220" height="220" viewBox="0 0 24 24" fill="#114f3c" aria-hidden="true" style={{ position: "absolute", left: "-40px", bottom: "-30px", animation: "drift 10s ease-in-out infinite" }}><ellipse cx="12" cy="16" rx="5" ry="4.2"></ellipse><circle cx="5.5" cy="10" r="2.2"></circle><circle cx="9.5" cy="5.8" r="2.2"></circle><circle cx="14.5" cy="5.8" r="2.2"></circle><circle cx="18.5" cy="10" r="2.2"></circle></svg>
<svg width="160" height="160" viewBox="0 0 24 24" fill="#114f3c" aria-hidden="true" style={{ position: "absolute", right: "-30px", top: "40px", animation: "drift 12s 2s ease-in-out infinite" }}><ellipse cx="12" cy="16" rx="5" ry="4.2"></ellipse><circle cx="5.5" cy="10" r="2.2"></circle><circle cx="9.5" cy="5.8" r="2.2"></circle><circle cx="14.5" cy="5.8" r="2.2"></circle><circle cx="18.5" cy="10" r="2.2"></circle></svg>
<div style={{ position: "relative", maxWidth: "1200px", margin: "0 auto", padding: "56px 20px 72px" }}>
<div style={{ textAlign: "center", maxWidth: "880px", margin: "0 auto 56px" }}>
<div style={{ display: "inline-flex", alignItems: "center", gap: "8px", fontSize: "13px", fontWeight: "700", letterSpacing: ".14em", color: "#a8b9a1", border: "1px solid rgba(168,185,161,.35)", padding: "8px 16px", borderRadius: "999px" }}><svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2l2.2 5.8L20 10l-5.8 2.2L12 18l-2.2-5.8L4 10l5.8-2.2z"></path></svg>{t.ai.eyebrow}</div>
<h2 className="pa-title" style={{ fontFamily: "var(--font-inter), sans-serif", fontWeight: "800", fontSize: "clamp(32px, 4vw, 52px)", lineHeight: "1.08", color: "#fff", margin: "18px 0 16px" }}>{t.ai.h[0]} <span style={{ color: "#d99a78" }}>{t.ai.h[1]}</span></h2>
<p style={{ fontSize: "17px", lineHeight: "1.7", color: "#dfe7db", margin: "0" }}>{t.ai.p}</p>
</div>

<div className="pa-layout" style={{ display: "grid", gridTemplateColumns: "minmax(0, 1fr) 340px minmax(0, 1fr)", gap: "40px", alignItems: "stretch" }}>
<div className="pa-col" style={{ display: "flex", flexDirection: "column", gap: "16px", minWidth: "0" }}>
<div className="lift pa-card" style={{ flex: "1 1 0", display: "flex", flexDirection: "column", justifyContent: "center", gap: "12px", background: "rgba(255,255,255,.06)", border: "1px solid rgba(255,255,255,.12)", borderRadius: "22px", padding: "24px", boxSizing: "border-box" }}><span style={{ display: "flex", alignItems: "center", gap: "14px" }}><span style={{ flex: "none", width: "48px", height: "48px", borderRadius: "15px", background: "#1f6a52", color: "#f6e0ae", display: "grid", placeItems: "center", boxShadow: "inset 0 0 0 1px rgba(255,255,255,.08)" }}><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M19 14c1.5-1.5 3-3.2 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.8 0-3 .5-4.5 2-1.5-1.5-2.7-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4 3 5.5l7 7z"></path><path d="M3.5 12h4l1.5-3 3 6 1.5-3h7"></path></svg></span><h3 style={{ fontFamily: "var(--font-inter), sans-serif", fontWeight: "700", fontSize: "20px", lineHeight: "1.3", color: "#fff", margin: "0" }}>{t.ai.cards[0][0]}</h3></span><p data-eq="pa-desc" style={{ margin: "0", fontSize: "15px", lineHeight: "1.6", color: "#dfe7db" }}>{t.ai.cards[0][1]}</p></div>
<div className="lift pa-card" style={{ flex: "1 1 0", display: "flex", flexDirection: "column", justifyContent: "center", gap: "12px", background: "rgba(255,255,255,.06)", border: "1px solid rgba(255,255,255,.12)", borderRadius: "22px", padding: "24px", boxSizing: "border-box" }}><span style={{ display: "flex", alignItems: "center", gap: "14px" }}><span style={{ flex: "none", width: "48px", height: "48px", borderRadius: "15px", background: "#1f6a52", color: "#f6e0ae", display: "grid", placeItems: "center", boxShadow: "inset 0 0 0 1px rgba(255,255,255,.08)" }}><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 3H4a2 2 0 0 0-2 2v4a6 6 0 0 0 12 0V5a2 2 0 0 0-2-2h-1"></path><path d="M8 15v1a6 6 0 0 0 12 0v-3"></path><circle cx="20" cy="11" r="2"></circle></svg></span><h3 style={{ fontFamily: "var(--font-inter), sans-serif", fontWeight: "700", fontSize: "20px", lineHeight: "1.3", color: "#fff", margin: "0" }}>{t.ai.cards[1][0]}</h3></span><p data-eq="pa-desc" style={{ margin: "0", fontSize: "15px", lineHeight: "1.6", color: "#dfe7db" }}>{t.ai.cards[1][1]}</p></div>
<div className="lift pa-card" style={{ flex: "1 1 0", display: "flex", flexDirection: "column", justifyContent: "center", gap: "12px", background: "rgba(255,255,255,.06)", border: "1px solid rgba(255,255,255,.12)", borderRadius: "22px", padding: "24px", boxSizing: "border-box" }}><span style={{ display: "flex", alignItems: "center", gap: "14px" }}><span style={{ flex: "none", width: "48px", height: "48px", borderRadius: "15px", background: "#1f6a52", color: "#f6e0ae", display: "grid", placeItems: "center", boxShadow: "inset 0 0 0 1px rgba(255,255,255,.08)" }}><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M21 12a8 8 0 0 1-11.6 7.1L4 20.5l1.4-4.9A8 8 0 1 1 21 12z"></path><path d="M8.5 11h.01M12 11h.01M15.5 11h.01"></path></svg></span><h3 style={{ fontFamily: "var(--font-inter), sans-serif", fontWeight: "700", fontSize: "20px", lineHeight: "1.3", color: "#fff", margin: "0" }}>{t.ai.cards[2][0]}</h3></span><p data-eq="pa-desc" style={{ margin: "0", fontSize: "15px", lineHeight: "1.6", color: "#dfe7db" }}>{t.ai.cards[2][1]}</p></div>
</div>
{/* Phone */}
<div role="group" aria-label={t.ai.phone} style={{ flex: "0 0 auto", alignSelf: "center", position: "relative", width: "340px", height: "660px" }}>
<span style={{ position: "absolute", left: "50%", top: "50%", width: "420px", height: "420px", margin: "-210px 0 0 -210px", borderRadius: "50%", border: "2px solid rgba(168,185,161,.5)", animation: "ring 3.6s ease-out infinite" }}></span>
<span style={{ position: "absolute", left: "50%", top: "50%", width: "420px", height: "420px", margin: "-210px 0 0 -210px", borderRadius: "50%", border: "2px solid rgba(168,185,161,.5)", animation: "ring 3.6s 1.8s ease-out infinite" }}></span>
<span style={{ position: "absolute", left: "50%", top: "50%", width: "400px", height: "400px", margin: "-200px 0 0 -200px", borderRadius: "50%", background: "#114f3c", opacity: ".6" }}></span>
<div style={{ position: "relative", width: "340px", height: "660px", borderRadius: "46px", background: "#0d241e", padding: "10px", boxSizing: "border-box", boxShadow: "0 40px 80px -30px rgba(0,0,0,.6)", animation: "float 7s ease-in-out infinite" }}>
<div style={{ position: "relative", height: "100%", borderRadius: "37px", background: "#f6f2e9", overflow: "hidden", display: "flex", flexDirection: "column" }}>
<div style={{ position: "absolute", left: "50%", top: "10px", width: "90px", height: "24px", marginLeft: "-45px", borderRadius: "14px", background: "#0d241e" }}></div>
<div style={{ display: "flex", alignItems: "center", gap: "10px", padding: "46px 16px 14px", background: "#fff", borderBottom: "1px solid #e6e0d3" }}>
<PawAiLogo size={40} />
<span style={{ fontWeight: "700", fontSize: "15px", color: "#343b37" }}>Paw AI · {PET_NAME}</span>
</div>
<div ref={chatRef} className="chat-scroll" style={{ flex: "1", minHeight: "0", overflowY: "auto", padding: "16px 14px", display: "flex", flexDirection: "column", gap: "12px" }}>
<div style={{ alignSelf: "flex-end", maxWidth: "82%", background: "#114f3c", color: "#fff", fontSize: "13px", lineHeight: "1.45", padding: "10px 13px", borderRadius: "16px 16px 4px 16px", animation: "fadeUp .6s .4s ease both" }}>{pet(t.ai.q)}</div>
<div style={{ alignSelf: "flex-start", maxWidth: "88%", background: "#fff", border: "1px solid #e6e0d3", color: "#3f4742", fontSize: "13px", lineHeight: "1.45", padding: "10px 13px", borderRadius: "16px 16px 16px 4px", animation: "fadeUp .6s 1.2s ease both" }}>{t.ai.a[0]}<br /><br />{pet(t.ai.a[1])}</div>
<div style={{ flex: "none", alignSelf: "flex-start", width: "88%", boxSizing: "border-box", background: "#fff", border: "1px solid #c5d3bf", borderRadius: "16px", padding: "12px", animation: "fadeUp .6s 1.9s ease both" }}>
<div style={{ display: "flex", alignItems: "center", gap: "8px", fontSize: "12px", fontWeight: "700", color: "#114f3c" }}><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="3"></rect><path d="M8 3v4M16 3v4M3 10h18"></path></svg>{t.ai.next}</div>
<div style={{ fontSize: "13px", color: "#343b37", fontWeight: "600", margin: "6px 0 10px" }}>{t.ai.find}</div>
<button onClick={() => openModal(t.svc.items[0][0])} style={{ width: "100%", border: "0", font: "inherit", cursor: "pointer", textAlign: "center", background: "#114f3c", color: "#fff", fontSize: "12px", fontWeight: "600", padding: "8px 0", borderRadius: "999px" }}>{t.ai.view}</button>
</div>
{chat.map((m, mi) => (
<div key={mi} style={m.user
  ? { flex: "none", alignSelf: "flex-end", maxWidth: "82%", background: "#114f3c", color: "#fff", fontSize: "13px", lineHeight: "1.45", padding: "10px 13px", borderRadius: "16px 16px 4px 16px", animation: "fadeUp .4s ease both" }
  : { flex: "none", alignSelf: "flex-start", maxWidth: "88%", background: "#fff", border: "1px solid #e6e0d3", color: "#3f4742", fontSize: "13px", lineHeight: "1.45", padding: "10px 13px", borderRadius: "16px 16px 16px 4px", animation: "fadeUp .4s ease both" }}>{m.text}</div>
))}
{typing && (
<div aria-label={t.ai.typing} style={{ flex: "none", alignSelf: "flex-start", display: "flex", gap: "5px", background: "#fff", border: "1px solid #e6e0d3", padding: "12px 14px", borderRadius: "16px 16px 16px 4px" }}><span style={{ width: "7px", height: "7px", borderRadius: "50%", background: "#1f6a52", animation: "dot 1.2s infinite" }}></span><span style={{ width: "7px", height: "7px", borderRadius: "50%", background: "#1f6a52", animation: "dot 1.2s .2s infinite" }}></span><span style={{ width: "7px", height: "7px", borderRadius: "50%", background: "#1f6a52", animation: "dot 1.2s .4s infinite" }}></span></div>
)}
</div>
<div className="chat-chips" style={{ display: "flex", gap: "5px", overflowX: "auto", padding: "8px 10px" }}>
{t.ai.chips.map(([label, q]) => (
<button key={label} type="button" onClick={() => ask(pet(q))} style={{ flex: "none", border: "1px solid #c5d3bf", background: "#eef2ec", color: "#114f3c", font: "inherit", fontSize: "10.5px", fontWeight: "600", padding: "5px 8px", borderRadius: "999px", cursor: "pointer" }}>{label}</button>
))}
</div>
<form onSubmit={sendChat} style={{ margin: "0 12px 16px", display: "flex", alignItems: "center", gap: "8px", background: "#fff", border: "1px solid #e6e0d3", borderRadius: "999px", padding: "6px 6px 6px 14px" }}><label htmlFor="paw-chat-input" style={{ position: "absolute", width: "1px", height: "1px", overflow: "hidden", clip: "rect(0 0 0 0)" }}>{t.ai.ask}</label><input id="paw-chat-input" value={chatInput} onChange={(e) => setChatInput(e.target.value)} placeholder={t.ai.askPh} style={{ flex: "1", minWidth: "0", border: "0", outline: "none", background: "transparent", font: "inherit", fontSize: "12px", color: "#343b37" }} /><button type="submit" aria-label={t.ai.send} style={{ flex: "none", width: "32px", height: "32px", border: "0", borderRadius: "50%", background: "#114f3c", color: "#fff", display: "grid", placeItems: "center", cursor: "pointer" }}><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"></path></svg></button></form>
</div>
</div>
</div>

<div className="pa-col" style={{ display: "flex", flexDirection: "column", gap: "16px", minWidth: "0" }}>
<div className="lift pa-card" style={{ flex: "1 1 0", display: "flex", flexDirection: "column", justifyContent: "center", gap: "12px", background: "rgba(255,255,255,.06)", border: "1px solid rgba(255,255,255,.12)", borderRadius: "22px", padding: "24px", boxSizing: "border-box" }}><span style={{ display: "flex", alignItems: "center", gap: "14px" }}><span style={{ flex: "none", width: "48px", height: "48px", borderRadius: "15px", background: "#1f6a52", color: "#f6e0ae", display: "grid", placeItems: "center", boxShadow: "inset 0 0 0 1px rgba(255,255,255,.08)" }}><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="8" y="2" width="8" height="4" rx="1"></rect><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"></path><path d="M9 11h6M9 15h6M9 19h3"></path></svg></span><h3 style={{ fontFamily: "var(--font-inter), sans-serif", fontWeight: "700", fontSize: "20px", lineHeight: "1.3", color: "#fff", margin: "0" }}>{t.ai.cards[3][0]}</h3></span><p data-eq="pa-desc" style={{ margin: "0", fontSize: "15px", lineHeight: "1.6", color: "#dfe7db" }}>{t.ai.cards[3][1]}</p></div>
<div className="lift pa-card" style={{ flex: "1 1 0", display: "flex", flexDirection: "column", justifyContent: "center", gap: "12px", background: "rgba(255,255,255,.06)", border: "1px solid rgba(255,255,255,.12)", borderRadius: "22px", padding: "24px", boxSizing: "border-box" }}><span style={{ display: "flex", alignItems: "center", gap: "14px" }}><span style={{ flex: "none", width: "48px", height: "48px", borderRadius: "15px", background: "#1f6a52", color: "#f6e0ae", display: "grid", placeItems: "center", boxShadow: "inset 0 0 0 1px rgba(255,255,255,.08)" }}><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"></circle><path d="m16.2 7.8-2.1 6.3-6.3 2.1 2.1-6.3z"></path></svg></span><h3 style={{ fontFamily: "var(--font-inter), sans-serif", fontWeight: "700", fontSize: "20px", lineHeight: "1.3", color: "#fff", margin: "0" }}>{t.ai.cards[4][0]}</h3></span><p data-eq="pa-desc" style={{ margin: "0", fontSize: "15px", lineHeight: "1.6", color: "#dfe7db" }}>{t.ai.cards[4][1]}</p></div>
<div className="lift pa-card" style={{ flex: "1 1 0", display: "flex", flexDirection: "column", justifyContent: "center", gap: "12px", background: "rgba(255,255,255,.06)", border: "1px solid rgba(255,255,255,.12)", borderRadius: "22px", padding: "24px", boxSizing: "border-box" }}><span style={{ display: "flex", alignItems: "center", gap: "14px" }}><span style={{ flex: "none", width: "48px", height: "48px", borderRadius: "15px", background: "#1f6a52", color: "#f6e0ae", display: "grid", placeItems: "center", boxShadow: "inset 0 0 0 1px rgba(255,255,255,.08)" }}><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"></path><path d="M10.3 21a1.9 1.9 0 0 0 3.4 0"></path><path d="M12 6v3l1.5 1"></path></svg></span><h3 style={{ fontFamily: "var(--font-inter), sans-serif", fontWeight: "700", fontSize: "20px", lineHeight: "1.3", color: "#fff", margin: "0" }}>{t.ai.cards[5][0]}</h3></span><p data-eq="pa-desc" style={{ margin: "0", fontSize: "15px", lineHeight: "1.6", color: "#dfe7db" }}>{t.ai.cards[5][1]}</p></div>
</div>
</div>
<div style={{ textAlign: "center", marginTop: "52px" }}><button className="btn" onClick={() => openModal(t.ai.cta, EARLY)} style={{ display: "inline-flex", alignItems: "center", gap: "8px", background: "#fff", color: "#114f3c", border: "0", font: "inherit", cursor: "pointer", fontWeight: "700", fontSize: "15px", padding: "15px 26px", borderRadius: "999px" }}>{t.ai.cta} <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"></path></svg></button></div>
<p style={{ maxWidth: "640px", margin: "18px auto 0", fontSize: "13px", lineHeight: "1.5", color: "#c5d3bf", textAlign: "center" }}>{t.ai.note}</p>
</div>
</section>

{/* How it works */}
<section id="how" style={{ position: "relative", maxWidth: "1200px", margin: "0 auto", padding: "72px 20px 24px" }}>
<PawBadge className="svc-paw-x" color="#c4602f" size={110} rotate={-18} style={{ position: "absolute", left: "1%", top: "40px", animation: "drift 10s ease-in-out infinite", opacity: .32, pointerEvents: "none" }} />
<PawBadge className="svc-paw-x" color="#d4b044" size={58} rotate={24} style={{ position: "absolute", left: "12%", top: "150px", opacity: .5, pointerEvents: "none" }} />
<PawBadge className="svc-paw-x" color="#d4b044" size={96} rotate={16} style={{ position: "absolute", right: "2%", top: "56px", animation: "drift 11s 1s ease-in-out infinite", opacity: .32, pointerEvents: "none" }} />
<PawBadge className="svc-paw-x" color="#c4602f" size={52} rotate={-30} style={{ position: "absolute", right: "13%", top: "24px", opacity: .5, pointerEvents: "none" }} />
<div style={{ textAlign: "center", maxWidth: "680px", margin: "0 auto 36px" }}><div style={{ fontSize: "13px", fontWeight: "700", letterSpacing: ".14em", color: "#114f3c" }}>{t.how.eyebrow}</div><h2 className="one-line" style={{ fontFamily: "var(--font-inter), sans-serif", fontWeight: "800", fontSize: "clamp(28px, 3.2vw, 40px)", color: "#343b37", margin: "12px 0 12px" }}>{t.how.h[0]} <span style={{ color: "#b5704f" }}>{t.how.h[1]}</span></h2><p style={{ margin: "0", fontSize: "16px", lineHeight: "1.6", color: "#5f6862" }}>{t.how.p}</p></div>
<div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gridAutoRows: "1fr", gap: "20px" }}>
{t.how.steps.map(([title, text], i) => (
<div key={i} className="lift" style={{ background: "#fff", border: "1px solid #e6e0d3", borderRadius: "22px", padding: "24px", display: "flex", gap: "16px", alignItems: "flex-start" }}><span style={{ flex: "none", width: "46px", height: "46px", borderRadius: "14px", background: "#114f3c", color: "#fff", fontFamily: "var(--font-inter), sans-serif", fontWeight: "800", fontSize: "20px", display: "grid", placeItems: "center" }}>{i + 1}</span><div><h3 data-eq="how-title" style={{ fontFamily: "var(--font-inter), sans-serif", fontSize: "19px", fontWeight: "700", lineHeight: "1.3", color: "#343b37", margin: "10px 0 8px" }}>{title}</h3><p data-eq="how-desc" style={{ margin: "0", fontSize: "15px", lineHeight: "1.6", color: "#5f6862" }}>{text}</p></div></div>
))}
</div>
<p style={{ margin: "28px 0 0", textAlign: "center", fontFamily: "var(--font-inter), sans-serif", fontWeight: "700", fontSize: "18px", color: "#114f3c" }}>{t.how.end}</p>
</section>

{/* Shop */}
<section id="shop" style={{ position: "relative", maxWidth: "1200px", margin: "0 auto", padding: "72px 20px" }}>
<PawBadge className="svc-paw-x" color="#d4b044" size={104} rotate={20} style={{ position: "absolute", left: "2%", top: "40px", animation: "drift 9s ease-in-out infinite", opacity: .32, pointerEvents: "none" }} />
<PawBadge className="svc-paw-x" color="#c4602f" size={54} rotate={-22} style={{ position: "absolute", left: "13%", top: "150px", opacity: .5, pointerEvents: "none" }} />
<PawBadge className="svc-paw-x" color="#c4602f" size={112} rotate={-14} style={{ position: "absolute", right: "1%", top: "70px", animation: "drift 12s 2s ease-in-out infinite", opacity: .32, pointerEvents: "none" }} />
<PawBadge className="svc-paw-x" color="#d4b044" size={50} rotate={30} style={{ position: "absolute", right: "14%", top: "30px", opacity: .5, pointerEvents: "none" }} />
<div style={{ display: "flex", justifyContent: "center", marginBottom: "30px" }}>
<div style={{ maxWidth: "880px", textAlign: "center" }}><div style={{ fontSize: "13px", fontWeight: "700", letterSpacing: ".14em", color: "#b5704f" }}>{t.shop.eyebrow}</div><h2 style={{ fontFamily: "var(--font-inter), sans-serif", fontWeight: "800", fontSize: "clamp(30px, 3.6vw, 44px)", color: "#343b37", margin: "10px 0 8px" }}>{t.shop.h[0]}<br /><span style={{ color: "#b5704f" }}>{t.shop.h[1]}</span></h2><p style={{ margin: "0", fontSize: "17px", lineHeight: "1.7", color: "#5f6862" }}>{t.shop.p}</p></div>

</div>

<div className="shop-banner paw-art" style={{ display: "grid", gridTemplateColumns: "minmax(0, 1.3fr) minmax(0, 1fr)", gap: "28px", alignItems: "center", background: "#114f3c", borderRadius: "26px", padding: "28px 40px", color: "#fff", overflow: "hidden" }}>
<div>
<span style={{ display: "inline-flex", alignItems: "center", gap: "6px", background: "rgba(246,224,174,.14)", color: "#f6e0ae", fontSize: "12px", fontWeight: "700", letterSpacing: ".08em", padding: "6px 12px", borderRadius: "999px" }}><svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2l2.2 5.8L20 10l-5.8 2.2L12 18l-2.2-5.8L4 10l5.8-2.2z"></path></svg>{t.shop.picks}</span>
<h3 style={{ fontFamily: "var(--font-inter), sans-serif", fontWeight: "800", fontSize: "clamp(28px, 3vw, 36px)", lineHeight: "1.1", margin: "14px 0 10px" }}>{t.shop.box}</h3>
<p style={{ fontSize: "15px", lineHeight: "1.6", color: "#dfe7db", margin: "0 0 8px", maxWidth: "460px" }}>{t.shop.boxP1}</p>
<p style={{ fontSize: "14px", lineHeight: "1.6", color: "#c5d3bf", margin: "0 0 20px", maxWidth: "460px" }}>{t.shop.boxP2}</p>
<button className="btn" onClick={() => openModal(t.shop.box, CARE_BOX)} style={{ display: "inline-flex", alignItems: "center", gap: "8px", background: "#f6e0ae", color: "#114f3c", border: "0", font: "inherit", cursor: "pointer", fontWeight: "700", fontSize: "15px", padding: "14px 24px", borderRadius: "999px" }}>{t.shop.boxCta} <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"></path></svg></button>
</div>
<div className="care-scene">
<CareBoxPet t={t} />
</div>
</div>

<div className="shop-cats" style={{ marginTop: "20px", display: "grid", gridTemplateColumns: "repeat(3, minmax(0, 1fr))", gridAutoRows: "1fr", gap: "16px" }}>
{shopCats.map((c, i) => (
<div key={i} className="shop-cat lift" style={{ display: "flex", flexDirection: "row", alignItems: "flex-start", gap: "16px", textAlign: "left", background: "#fff", border: "1px solid #e6e0d3", borderRadius: "22px", padding: "22px" }}>
<span className="shop-cat-ic" style={{ flex: "none", width: "72px", height: "72px", borderRadius: "20px", background: c.bg, display: "grid", placeItems: "center" }}><img src={c.img} alt="" width={54} height={54} loading="lazy" decoding="async" /></span>
<span style={{ display: "block", flex: "1", minWidth: "0" }}><span style={{ display: "block", fontFamily: "var(--font-inter), sans-serif", fontWeight: "700", fontSize: "18px", lineHeight: "1.3", color: "#343b37", marginBottom: "6px" }}>{t.shop.cats[i][0]}</span><span data-eq="shop-desc" style={{ display: "block", fontSize: "14px", lineHeight: "1.55", color: "#5f6862" }}>{t.shop.cats[i][1]}</span></span>
</div>
))}
</div>

<div className="shop-perks" style={{ marginTop: "20px", background: "#fff", border: "1px solid #e6e0d3", borderRadius: "22px", padding: "22px 24px" }}>
<div style={{ fontSize: "13px", fontWeight: "700", letterSpacing: ".14em", color: "#114f3c", marginBottom: "18px" }}>{t.shop.perksTitle}</div>
<div className="shop-perks-row" style={{ display: "grid", gridTemplateColumns: "repeat(4, minmax(0, 1fr))", gap: "20px" }}>
{shopPerks.map((k, i) => (<div key={i} style={{ display: "flex", alignItems: "flex-start", gap: "12px" }}><span style={{ flex: "none", width: "44px", height: "44px", borderRadius: "13px", background: "#eef2ec", color: "#114f3c", display: "grid", placeItems: "center" }}><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{k.icon}</svg></span><span><span data-eq="perk-title" style={{ display: "block", fontWeight: "700", color: "#343b37", fontSize: "17px", lineHeight: "1.3", margin: "1px 0 5px" }}>{t.shop.perks[i][0]}</span><span data-eq="perk-desc" style={{ display: "block", fontSize: "15px", lineHeight: "1.55", color: "#5f6862" }}>{t.shop.perks[i][1]}</span></span></div>))}
</div>
</div>
<p style={{ margin: "14px 0 0", fontSize: "14px", lineHeight: "1.5", color: "#5f6862", textAlign: "center" }}>{t.shop.note}</p>
</section>

{/* CTA band */}
<section style={{ maxWidth: "1200px", margin: "0 auto", padding: "8px 20px 64px" }}>
<div className="cta-band paw-art paw-art--lg" style={{ position: "relative", overflow: "hidden", background: "#114f3c", borderRadius: "32px", padding: "52px 48px", display: "flex", flexWrap: "wrap", alignItems: "center", gap: "32px" }}>
<svg width="160" height="160" viewBox="0 0 24 24" fill="#114f3c" aria-hidden="true" style={{ position: "absolute", right: "30%", bottom: "-40px", animation: "drift 9s ease-in-out infinite" }}><ellipse cx="12" cy="16" rx="5" ry="4.2"></ellipse><circle cx="5.5" cy="10" r="2.2"></circle><circle cx="9.5" cy="5.8" r="2.2"></circle><circle cx="14.5" cy="5.8" r="2.2"></circle><circle cx="18.5" cy="10" r="2.2"></circle></svg>
<div style={{ flex: "1 1 420px", minWidth: "0", position: "relative" }}>
<h2 style={{ fontFamily: "var(--font-inter), sans-serif", fontWeight: "800", fontSize: "clamp(30px, 3.6vw, 46px)", lineHeight: "1.1", color: "#fff", margin: "0 0 14px" }}>{t.cta.h[0]} <span style={{ color: "#a8b9a1" }}>{t.cta.h[1]}</span></h2>
<p style={{ fontSize: "16px", lineHeight: "1.65", color: "#dfe7db", margin: "0 0 10px", maxWidth: "520px" }}>{t.cta.p[0]}</p>
<p style={{ fontSize: "16px", lineHeight: "1.65", color: "#dfe7db", margin: "0 0 10px", maxWidth: "520px" }}>{t.cta.p[1]}</p>
<p style={{ fontSize: "16px", lineHeight: "1.65", color: "#dfe7db", margin: "0 0 28px", maxWidth: "520px" }}>{t.cta.p[2]}</p>
<div style={{ display: "flex", flexWrap: "wrap", gap: "14px" }}><a href="#services" className="btn" style={{ display: "inline-flex", alignItems: "center", gap: "8px", background: "#fff", color: "#114f3c", fontWeight: "700", fontSize: "15px", padding: "15px 26px", borderRadius: "999px" }}>{t.hero.explore} <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"></path></svg></a><button className="btn" onClick={openEarly} style={{ display: "inline-flex", alignItems: "center", gap: "8px", background: "transparent", color: "#fff", font: "inherit", cursor: "pointer", fontWeight: "600", fontSize: "15px", padding: "14px 24px", borderRadius: "999px", border: "1.5px solid #a8b9a1" }}>{t.nav.early}</button></div>
</div>
<div className="cta-pets" style={{ flex: "1 1 360px", maxWidth: "440px", position: "relative", minWidth: "260px", margin: "0 auto", padding: "10px 0" }}>
<div style={{ position: "relative", height: "330px", borderRadius: "220px 220px 30px 30px", overflow: "hidden", background: "radial-gradient(circle at 50% 28%, #fdf6e6 0%, #f4e9d2 60%, #eedfc2 100%)", border: "6px solid rgba(246,242,233,.18)", boxShadow: "0 34px 60px -30px rgba(0,0,0,.65)", animation: "float 6s ease-in-out infinite" }}>
<span aria-hidden="true" style={{ position: "absolute", left: "50%", top: "38px", width: "150px", height: "150px", marginLeft: "-75px", borderRadius: "50%", background: "radial-gradient(circle, rgba(217,154,120,.35), rgba(217,154,120,0) 70%)" }}></span>
<svg width="22" height="22" viewBox="0 0 24 24" fill="#d99a78" aria-hidden="true" style={{ position: "absolute", left: "22%", top: "70px", opacity: ".55", transform: "rotate(-18deg)" }}><ellipse cx="12" cy="16" rx="5" ry="4.2"></ellipse><circle cx="5.5" cy="10" r="2.2"></circle><circle cx="9.5" cy="5.8" r="2.2"></circle><circle cx="14.5" cy="5.8" r="2.2"></circle><circle cx="18.5" cy="10" r="2.2"></circle></svg>
<svg width="16" height="16" viewBox="0 0 24 24" fill="#a8b9a1" aria-hidden="true" style={{ position: "absolute", right: "24%", top: "56px", opacity: ".8", transform: "rotate(16deg)" }}><ellipse cx="12" cy="16" rx="5" ry="4.2"></ellipse><circle cx="5.5" cy="10" r="2.2"></circle><circle cx="9.5" cy="5.8" r="2.2"></circle><circle cx="14.5" cy="5.8" r="2.2"></circle><circle cx="18.5" cy="10" r="2.2"></circle></svg>
<div style={{ position: "absolute", left: "0", right: "0", top: "92px", textAlign: "center", fontFamily: "var(--font-inter), sans-serif", fontWeight: "800", fontSize: "20px", lineHeight: "1.15", color: "#114f3c" }}>{t.cta.art[0]}<br /><span style={{ color: "#b5704f" }}>{t.cta.art[1]}</span></div>
<Image src="/assets/32a0f0813b8ab4877402b8bfe08a9f70.jpg" alt={t.cta.alt} width={500} height={192} quality={85} style={{ position: "absolute", left: "0", bottom: "0", display: "block", width: "100%", height: "auto", WebkitMaskImage: "linear-gradient(to bottom, transparent 0%, #000 38%)", maskImage: "linear-gradient(to bottom, transparent 0%, #000 38%)" }} />
</div>
<span style={{ position: "absolute", left: "-14px", bottom: "4px", display: "inline-flex", alignItems: "center", gap: "7px", padding: "8px 13px", borderRadius: "999px", background: "#fff", color: "#114f3c", fontSize: "12px", fontWeight: "700", boxShadow: "0 14px 26px -14px rgba(0,0,0,.55)", animation: "float 5s .6s ease-in-out infinite" }}><svg width="13" height="13" viewBox="0 0 24 24" fill="#b5704f" aria-hidden="true"><path d="M12 21s-7-4.4-9.3-9A5.5 5.5 0 0 1 12 6a5.5 5.5 0 0 1 9.3 6c-2.3 4.6-9.3 9-9.3 9z"></path></svg>{t.cta.happy}</span>
<span style={{ position: "absolute", right: "-12px", top: "40px", display: "inline-flex", alignItems: "center", gap: "7px", padding: "8px 13px", borderRadius: "999px", background: "#f6e0ae", color: "#114f3c", fontSize: "12px", fontWeight: "700", boxShadow: "0 14px 26px -14px rgba(0,0,0,.55)", animation: "float 5.5s 1.2s ease-in-out infinite" }}><svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2l2.2 5.8L20 10l-5.8 2.2L12 18l-2.2-5.8L4 10l5.8-2.2z"></path></svg>{t.cta.powered}</span>
</div>
</div>
</section>

{/* Contact: company details + message form */}
<ContactSection t={t.contact} art={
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
} />

{/* Happy tails */}
<section style={{ maxWidth: "1200px", margin: "0 auto", padding: "48px 20px 80px" }}>
<div style={{ position: "relative", background: "#eef2ec", borderRadius: "36px", padding: "44px 28px 56px", overflow: "hidden" }}>
<PawBadge color="#c4602f" size={130} style={{ position: "absolute", left: "20px", bottom: "10px", animation: "drift 8s ease-in-out infinite", opacity: .32 }} />
<PawBadge color="#d4b044" size={130} style={{ position: "absolute", right: "30px", top: "30px", animation: "drift 9s 1s ease-in-out infinite", opacity: .32 }} />
<div style={{ position: "relative", textAlign: "center", maxWidth: "700px", margin: "0 auto" }}>
<div style={{ fontSize: "13px", fontWeight: "700", letterSpacing: ".14em", color: "#114f3c" }}>{t.tails.eyebrow}</div>
<h2 style={{ fontFamily: "var(--font-inter), sans-serif", fontWeight: "800", fontSize: "clamp(28px, 3.4vw, 44px)", color: "#343b37", margin: "10px 0 10px" }}>{t.tails.h[0]}<br /><span style={{ color: "#b5704f" }}>{t.tails.h[1]}</span></h2>
<p style={{ margin: "0 0 10px", fontSize: "16px", lineHeight: "1.65", color: "#4a524d" }}>{t.tails.p[0]}</p>
<p style={{ margin: "0", fontSize: "16px", lineHeight: "1.65", color: "#4a524d" }}>{t.tails.p[1]}</p>
</div>

<div style={{ position: "relative", marginTop: "36px" }}>
<svg viewBox="0 0 1000 80" preserveAspectRatio="none" aria-hidden="true" style={{ position: "absolute", left: "-28px", right: "-28px", top: "0", width: "calc(100% + 56px)", height: "80px" }}><path d="M0 8 Q500 90 1000 8" fill="none" stroke="#5f6862" strokeWidth="2"></path></svg>
<div style={{ position: "relative", display: "flex", flexWrap: "wrap", justifyContent: "center", gap: "28px 26px" }}>

<div style={{ marginTop: "18px", transformOrigin: "50% 0", animation: "swing 4.2s ease-in-out infinite" }}>
<span style={{ display: "block", width: "14px", height: "30px", margin: "0 auto -14px", borderRadius: "4px", background: "#114f3c", position: "relative", zIndex: "2" }}></span>
<div className="lift" style={{ background: "#fff", padding: "12px 12px 14px", borderRadius: "6px", boxShadow: "0 18px 30px -16px rgba(17,79,60,.45)", transform: "rotate(-4deg)" }}><div className="zoom" style={{ width: "228px", height: "200px", overflow: "hidden", borderRadius: "3px" }}><Image src="/assets/355eeead311484d0daf5c19d2ad5584f.jpg" width={456} height={400} quality={85} alt={t.tails.cards[0][2]} style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} /></div><div style={{ fontFamily: "var(--font-inter), sans-serif", fontSize: "17px", fontWeight: "700", letterSpacing: "-.01em", color: "#343b37", textAlign: "center", marginTop: "8px" }}>{t.tails.cards[0][0]}</div><div data-eq="tail-desc" className="tail-desc">{t.tails.cards[0][1]}</div></div>
</div>

<div style={{ marginTop: "52px", transformOrigin: "50% 0", animation: "swing 4.8s .6s ease-in-out infinite" }}>
<span style={{ display: "block", width: "14px", height: "30px", margin: "0 auto -14px", borderRadius: "4px", background: "#d99a78", position: "relative", zIndex: "2" }}></span>
<div className="lift" style={{ background: "#fff", padding: "12px 12px 14px", borderRadius: "6px", boxShadow: "0 18px 30px -16px rgba(17,79,60,.45)", transform: "rotate(3deg)" }}><div className="zoom" style={{ width: "228px", height: "200px", overflow: "hidden", borderRadius: "3px" }}><Image src="/assets/pet-family.png" width={456} height={400} quality={85} alt={t.tails.cards[1][2]} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "45% 60%", background: "#fff", display: "block" }} /></div><div style={{ fontFamily: "var(--font-inter), sans-serif", fontSize: "17px", fontWeight: "700", letterSpacing: "-.01em", color: "#343b37", textAlign: "center", marginTop: "8px" }}>{t.tails.cards[1][0]}</div><div data-eq="tail-desc" className="tail-desc">{t.tails.cards[1][1]}</div></div>
</div>

<div style={{ marginTop: "52px", transformOrigin: "50% 0", animation: "swing 4.5s 1.2s ease-in-out infinite" }}>
<span style={{ display: "block", width: "14px", height: "30px", margin: "0 auto -14px", borderRadius: "4px", background: "#114f3c", position: "relative", zIndex: "2" }}></span>
<div className="lift" style={{ background: "#fff", padding: "12px 12px 14px", borderRadius: "6px", boxShadow: "0 18px 30px -16px rgba(17,79,60,.45)", transform: "rotate(-2deg)" }}><div className="zoom" style={{ width: "228px", height: "200px", overflow: "hidden", borderRadius: "3px" }}><Image src="/assets/18aa2ee06de9d8b1ab60541f4bfc34fe.jpg" width={456} height={400} quality={85} alt={t.tails.cards[2][2]} style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} /></div><div style={{ fontFamily: "var(--font-inter), sans-serif", fontSize: "17px", fontWeight: "700", letterSpacing: "-.01em", color: "#343b37", textAlign: "center", marginTop: "8px" }}>{t.tails.cards[2][0]}</div><div data-eq="tail-desc" className="tail-desc">{t.tails.cards[2][1]}</div></div>
</div>

<div style={{ marginTop: "18px", transformOrigin: "50% 0", animation: "swing 5s .3s ease-in-out infinite" }}>
<span style={{ display: "block", width: "14px", height: "30px", margin: "0 auto -14px", borderRadius: "4px", background: "#d99a78", position: "relative", zIndex: "2" }}></span>
<div className="lift" style={{ display: "block", background: "#fff", padding: "12px 12px 14px", borderRadius: "6px", boxShadow: "0 18px 30px -16px rgba(17,79,60,.45)", transform: "rotate(5deg)" }}><div style={{ width: "228px", height: "200px", borderRadius: "3px", background: "#114f3c", color: "#fff", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: "6px", textAlign: "center", padding: "12px", boxSizing: "border-box" }}><span style={{ flex: "none", width: "44px", height: "44px", borderRadius: "50%", border: "2px dashed #a8b9a1", color: "#a8b9a1", display: "grid", placeItems: "center" }}><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"></path><circle cx="12" cy="13" r="4"></circle></svg></span><span style={{ fontFamily: "var(--font-inter), sans-serif", fontWeight: "700", fontSize: "19px", lineHeight: "1.2" }}>{t.tails.here}</span><span style={{ fontSize: "12px", lineHeight: "1.4", color: "#c5d3bf" }}>{t.tails.hereP}</span><span style={{ fontSize: "13px", fontWeight: "700", color: "#a8b9a1" }}>#ZunoPetCare</span></div><div style={{ fontFamily: "var(--font-inter), sans-serif", fontSize: "17px", fontWeight: "700", letterSpacing: "-.01em", color: "#114f3c", textAlign: "center", marginTop: "8px" }}>{t.tails.share}</div><div data-eq="tail-desc" className="tail-desc">{t.tails.shareP}</div></div>
</div>

</div>
</div>

<div style={{ position: "relative", textAlign: "center", marginTop: "40px" }}>
<button className="btn" onClick={() => openModal(t.tails.modal)} style={{ display: "inline-flex", alignItems: "center", gap: "8px", background: "#114f3c", color: "#fff", border: "0", font: "inherit", cursor: "pointer", fontWeight: "600", fontSize: "15px", padding: "14px 26px", borderRadius: "999px" }}>{t.tails.share} <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"></path></svg></button>
<p style={{ margin: "14px 0 0", fontSize: "13px", lineHeight: "1.5", color: "#5f6862" }}>{t.tails.note}</p>
</div>
</div>
</section>

{/* Footer */}
<footer className="site-footer">
<div className="ft-wrap">

<div className="ft-top">
<div className="ft-top-text">
<h2>{t.footer.h}</h2>
<p>{t.footer.p}</p>
</div>
<div className="ft-news">
<form onSubmit={subscribe} className="ft-news-form">
<label htmlFor="ft-email" style={{ position: "absolute", width: "1px", height: "1px", overflow: "hidden", clip: "rect(0 0 0 0)" }}>{t.footer.email}</label>
<input id="ft-email" name="email" type="email" autoComplete="email" maxLength={254} required placeholder={t.footer.emailPh} />
<button type="submit">{t.footer.subscribe}</button>
</form>
<p className="ft-consent">{t.footer.consent[0]} <Link href="/privacy-policy">{t.footer.consent[1]}</Link> {t.footer.consent[2]}</p>
</div>
</div>

<div className="ft-grid">
<div className="ft-brand">
<ZunoLogo tone="light" size={34} />
<p>{t.footer.about}</p>
<div className="ft-social" aria-label={t.footer.social}>
<span title="LinkedIn" aria-label="LinkedIn" role="img"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-4 0v7h-4v-7a6 6 0 0 1 6-6zM2 9h4v12H2zM4 6a2 2 0 1 0 0-4 2 2 0 0 0 0 4z"></path></svg></span>
<span title="Instagram" aria-label="Instagram" role="img"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"></rect><circle cx="12" cy="12" r="4"></circle><circle cx="17.5" cy="6.5" r=".8" fill="currentColor"></circle></svg></span>
<span title="Facebook" aria-label="Facebook" role="img"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"></path></svg></span>
<span title="YouTube" aria-label="YouTube" role="img"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M22.5 6.4a2.8 2.8 0 0 0-2-2C18.8 4 12 4 12 4s-6.8 0-8.5.4a2.8 2.8 0 0 0-2 2A29 29 0 0 0 1 12a29 29 0 0 0 .5 5.6 2.8 2.8 0 0 0 2 2c1.7.4 8.5.4 8.5.4s6.8 0 8.5-.4a2.8 2.8 0 0 0 2-2A29 29 0 0 0 23 12a29 29 0 0 0-.5-5.6z"></path><path d="m10 15 5-3-5-3z"></path></svg></span>
</div>
</div>

<div className="ft-col">
<h3>{t.footer.platform}</h3>
<a href="#home">{t.footer.why}</a><a href="#services">{t.nav.items[1]}</a><a href="#pawai">{t.nav.items[2]}</a><a href="#how">{t.nav.items[4]}</a><a href="#shop">{t.nav.items[3]}</a>
</div>

<div className="ft-col">
<h3>{t.footer.legal}</h3>
{LEGAL.map((href, i) => (<Link key={href} href={href}>{t.footer.legalLinks[i]}</Link>))}<button type="button" onClick={() => setCookieOpen(true)}>{t.footer.cookies}</button>
</div>

<div className="ft-col">
<h3>{t.footer.support}</h3>
<a href="#contact">{t.footer.contactUs}</a><button type="button" onClick={openEarly}>{t.nav.early}</button><a href={`tel:${CONTACT.phone.replace(/\s/g, "")}`}>{CONTACT.phone}</a>
</div>
</div>

<div className="ft-bottom">
<span>© 2026 Zuno PetCare. {t.footer.rights}</span>
<span className="ft-tag">{t.footer.tag}</span>
</div>
</div>
</footer>

{bookOpen && (
<div className="bk-overlay" onClick={(e) => e.target === e.currentTarget && closeBook()}>
<div ref={bookBox} tabIndex={-1} role="dialog" aria-modal="true" aria-labelledby="bk-title" className="bk-dialog">
{notBooked && (<form onSubmit={submitBook} className="bk-form">
<div className="bk-head">
<svg className="bk-head-paw" width="150" height="150" viewBox="0 0 24 24" fill="#0a4431" aria-hidden="true"><ellipse cx="12" cy="16" rx="5" ry="4.2"></ellipse><circle cx="5.5" cy="10" r="2.2"></circle><circle cx="9.5" cy="5.8" r="2.2"></circle><circle cx="14.5" cy="5.8" r="2.2"></circle><circle cx="18.5" cy="10" r="2.2"></circle></svg>
<span className="bk-head-icon">{isEarly
  ? <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 2l2.2 5.8L20 10l-5.8 2.2L12 18l-2.2-5.8L4 10l5.8-2.2z"></path></svg>
  : <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="3"></rect><path d="M8 3v4M16 3v4M3 10h18"></path></svg>}</span>
<div className="bk-head-text">
<h2 id="bk-title">{bookTitle}</h2>
<p>{isEarly ? t.book.introEarly : t.book.intro}</p>
</div>
<button type="button" aria-label={t.book.close} onClick={closeBook} className="bk-close"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"></path></svg></button>
</div>

<div className="bk-body">
<div className="bk-section">{t.book.you}</div>
<div className="bk-grid">
<div className="bk-full"><label htmlFor="bk-service" className="bk-label">{t.book.service}</label><select id="bk-service" name="service" value={bkSvc} onChange={(e) => setBkSvc(Number(e.target.value))} className="bk-input">{t.book.services.map((o, i) => (<option key={o} value={i}>{o}</option>))}</select></div>
<div><label htmlFor="bk-name" className="bk-label">{t.book.name} <span className="bk-req" aria-hidden="true">*</span></label><input id="bk-name" name="name" type="text" maxLength={120} required autoComplete="name" placeholder={t.book.namePh} className="bk-input" /></div>
<div><label htmlFor="bk-phone" className="bk-label">{t.book.phone} <span className="bk-req" aria-hidden="true">*</span></label><input id="bk-phone" name="phone" type="tel" required autoComplete="tel" inputMode="tel" pattern="(?=(?:\D*\d){10})\+?[\d\s.\(\)\/\-]+" maxLength={40} title={t.book.phoneTitle} placeholder="+91 98765 43210" className="bk-input" /></div>
</div>

<div className="bk-section">{t.book.pet}</div>
<div className="bk-grid">
<div><label htmlFor="bk-pet" className="bk-label">{t.book.petName}</label><input id="bk-pet" name="pet" type="text" maxLength={120} placeholder={pet(t.book.petPh)} className="bk-input" /></div>
<fieldset className="bk-chips"><legend className="bk-label">{t.book.petType}</legend>{t.book.types.map((o, oi) => (<label key={o} className="bk-chip"><input type="radio" name="petType" value={o} defaultChecked={oi === 0} /><span>{o}</span></label>))}</fieldset>
</div>

{!isEarly && (<>
<div className="bk-section">{t.book.slot}</div>
<div className="bk-grid">
<div><label htmlFor="bk-date" className="bk-label">{t.book.date}</label><input id="bk-date" name="date" type="date" min={new Date().toLocaleDateString("en-CA")} className="bk-input" /></div>
<fieldset className="bk-chips"><legend className="bk-label">{t.book.time}</legend>{t.book.times.map((o, oi) => (<label key={o} className="bk-chip"><input type="radio" name="time" value={o} defaultChecked={oi === 0} /><span>{o}</span></label>))}</fieldset>
</div>
</>)}

<div className="bk-full" style={{ marginTop: "16px" }}><label htmlFor="bk-note" className="bk-label">{t.book.note} <span style={{ fontWeight: 500, color: "#8e968f" }}>{t.book.optional}</span></label><textarea id="bk-note" name="note" rows={3} maxLength={1200} placeholder={isEarly ? t.book.notePhEarly : t.book.notePh} className="bk-input bk-textarea"></textarea></div>
</div>

<div className="bk-foot">
<button type="submit" className="btn bk-submit">{isEarly ? t.book.join : t.book.confirm} <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"></path></svg></button>
<p className="bk-privacy"><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="4" y="11" width="16" height="10" rx="3"></rect><path d="M8 11V7a4 4 0 0 1 8 0v4"></path></svg>{t.book.privacy}</p>
</div>
</form>)}
{booked && (
<div className="bk-done">
<button type="button" aria-label={t.book.close} onClick={closeBook} className="bk-close bk-close-light"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"></path></svg></button>
<span className="bk-done-icon"><svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m5 12 5 5L20 7"></path></svg></span>
<h2 id="bk-title">{t.book.done}</h2>
<p>{t.contact.opened} <a href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a></p>
<button type="button" autoFocus onClick={closeBook} className="btn bk-submit" style={{ width: "auto", padding: "0 36px" }}>{t.book.ok}</button>
</div>
)}
</div>
</div>
)}

<CookieSettings t={t.cookies} open={cookieOpen} onClose={closeCookies} onSaved={toast} />

<button type="button" className={showTop ? "to-top is-visible" : "to-top"} aria-label={t.nav.top} tabIndex={showTop ? 0 : -1} onClick={() => window.scrollTo({ top: 0, behavior: reducedMotion() ? "auto" : "smooth" })}><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 19V5M5 12l7-7 7 7"></path></svg></button>

{toastMsg && (
<div role="status" aria-live="polite" style={{ position: "fixed", right: "20px", bottom: "20px", left: "auto", zIndex: "110", maxWidth: "min(380px, calc(100vw - 40px))", display: "flex", alignItems: "center", gap: "12px", background: "#114f3c", color: "#fff", padding: "14px 18px", borderRadius: "18px", boxShadow: "0 24px 40px -20px rgba(0,0,0,.55)", border: "1px solid rgba(168,185,161,.3)", fontSize: "14px", fontWeight: "500", lineHeight: "1.45", animation: "popIn .4s ease both" }}><span style={{ flex: "none", width: "26px", height: "26px", borderRadius: "50%", background: "#1f6a52", display: "grid", placeItems: "center" }}><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m5 12 5 5L20 7"></path></svg></span>{toastMsg}</div>
)}
</div>
  );
}
