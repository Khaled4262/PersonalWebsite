/**
 * Personal website — Khaled Al Tamimi
 * ----------------------------------------------------------------
 * Single-page React component. Sections: Hero / Work / Projects / Contact.
 *
 * TO EDIT CONTENT:
 *   - WORK      -> object below, current and previous jobs
 *   - PROJECTS  -> array below, one entry per project
 *   - Hero name/tagline -> in the <Hero /> component
 *   - Contact email/links -> EMAIL, GITHUB_URL, LINKEDIN_URL, CHESS_URL, SITE_SOURCE_URL below
 *
 * TO ADD YOUR ASSETS:
 *   - Photo: drop a file at /public/profile.jpg (circle crop is automatic).
 *     If the image fails to load, it falls back to your initials.
 *   - Resume: drop a file at /public/resume.pdf — the "Resume" button
 *     downloads it directly.
 *
 * Colors, type, and spacing are all defined as CSS variables at the top
 * of PersonalWebsite.css — change a variable once, it updates everywhere.
 */

import { useState, useEffect, useRef } from "react";
import { Download, Check, Sun, Moon, CodeXml, Bot } from "lucide-react";
import "./PersonalWebsite.css";
import Signature from "./Signature.jsx";

function Github({ size = 20 }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" width={size} height={size} aria-hidden="true">
      <path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.809 1.304 3.495.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222 0 1.606-.015 2.898-.015 3.293 0 .321.216.694.825.576C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12" />
    </svg>
  );
}

function Linkedin({ size = 20 }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" width={size} height={size} aria-hidden="true">
      <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 1 1 0-4.125 2.062 2.062 0 0 1 0 4.125zM7.119 20.452H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
    </svg>
  );
}

function Gmail({ size = 20 }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" width={size} height={size} aria-hidden="true">
      <path d="M24 5.457v13.909c0 .904-.732 1.636-1.636 1.636h-3.819V11.73L12 16.64l-6.545-4.91v9.273H1.636A1.636 1.636 0 0 1 0 19.366V5.457c0-2.023 2.309-3.178 3.927-1.964L5.455 4.64 12 9.548l6.545-4.91 1.528-1.145C21.69 2.28 24 3.434 24 5.457z" />
    </svg>
  );
}

// A chess pawn, for the Chess.com profile link.
function ChessPawn({ size = 20 }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" width={size} height={size} aria-hidden="true">
      <path d="M12 1.5a4 4 0 0 0-2.4 7.2H8.2a1.2 1.2 0 0 0 0 2.4h1.5c-.1 2.9-.9 5.4-3 7.4h10.6c-2.1-2-2.9-4.5-3-7.4h1.5a1.2 1.2 0 0 0 0-2.4h-1.4A4 4 0 0 0 12 1.5zM5.5 20a1.2 1.2 0 0 0-1.2 1.2v.1c0 .7.5 1.2 1.2 1.2h13a1.2 1.2 0 0 0 1.2-1.2v-.1a1.2 1.2 0 0 0-1.2-1.2z" />
    </svg>
  );
}

// A little pixel heart (8x7 squares) for the pixel art button.
function PixelHeart({ size = 20 }) {
  return (
    <svg viewBox="0 0 8 7" fill="currentColor" width={size} height={size} shapeRendering="crispEdges" aria-hidden="true">
      <path d="M1 0h2v1h2V0h2v1h1v3H7v1H6v1H5v1H3V6H2V5H1V4H0V1h1z" />
    </svg>
  );
}

// ---- Content -------------------------------------------------------
// logo: an image in /public/logos, or null to show the initials instead.
// fill: the logo is a full square and should cover the whole tile.
// url: optional; clicking the logo opens the company's site in a new tab.
const WORK = {
  current: [
    { id: "chick-pick", company: "Chick Pick", initials: "CP", logo: "/logos/chick-pick.png", fill: true, url: "https://chickpick.co/", role: "Machine Learning Engineer" },
  ],
  previous: [
    { id: "german-service-center", company: "German Service Center", initials: "GSC", logo: "/logos/german-center.png", role: "Software Engineer" },
    { id: "unb", company: "University of New Brunswick", initials: "UNB", logo: "/logos/unb.svg", url: "https://www.unb.ca/academics/calendar/undergraduate/current/frederictoncourses/computer-science/cs-1303.html", role: "Discrete Structures Teaching Assistant" },
  ],
};

const PROJECTS = [
  {
    id: "nadtfe",
    name: "NADTFE",
    full: "Network Anomaly Detection & Threat Forecasting Engine",
    summary:
      "A machine learning system for detecting network intrusions and anomalous traffic patterns. Built with scikit-learn, FastAPI, React, Docker, and deployed on AWS EC2 with automated CI/CD pipelines.",
    tech: ["Machine Learing", "Python", "Docker", "AWS"],
    link: "https://github.com/Khaled4262/Network-Anomaly-Detection-and-Threat-Forecasting-Engine",
    shot: { file: "nadtfe", sizes: [640, 1280], w: 1280, h: 627, alt: "NADTFE flagging a connection as an attack, with its recent predictions" },
  },
  {
    id: "githealth",
    name: "githealth",
    full: "GitHub-style habit tracker with streaks and a browser extension",
    summary:
      "A GitHub-style contribution graph for daily health habits — click a square to lock in the day, build streaks, and watch a year of consistency take shape. Ships as a web app and a matching Chrome/Edge extension.",
    tech: ["React", "JavaScript", "Browser Extension"],
    link: "https://github.com/Khaled4262/githealth",
    shot: { file: "githealth", themed: true, sizes: [640, 1040], w: 1040, h: 848, alt: "githealth dashboard with a streak, weekly check-ins and a year of habit squares" },
  },
  {
    id: "gitwall",
    name: "gitwall",
    full: "Live wallpaper player for Windows",
    summary:
      "A free live wallpaper player for Windows 10 and 11 that plays shaders, animated scenes, web pages and videos behind the desktop icons, one per monitor. Shaders and scenes draw on the GPU, wallpapers react to music and system load, and it pauses itself behind full-screen apps or on battery, all in a 2 MB download.",
    tech: ["Rust", "wgpu", "WGSL shaders", "WebView2"],
    link: "https://github.com/Khaled4262/gitwall",
    shot: { file: "gitwall", sizes: [640, 840], w: 840, h: 700, alt: "gitwall's window, choosing a live wallpaper for each display" },
  },
  {
    id: "gradevault",
    name: "GradeVault",
    full: "Secure grading platform.",
    summary:
      "A React frontend built around CWE-mapped controls — brute-force lockout, role-based access, and session timeout.",
    tech: ["React", "RBAC", "Session security"],
    link: "https://github.com/Khaled4262/grade-management-app",
    shot: { file: "gradevault", sizes: [640, 1280], w: 1280, h: 592, alt: "GradeVault's admin panel listing users with their roles and status" },
  },
];

const EMAIL = "khaledtamimi1995.2@gmail.com";
const CHESS_URL = "https://www.chess.com/member/jblxtreme";
const CHESS_STATS_URL = "https://api.chess.com/pub/player/jblxtreme/stats"; // public, no key; allowed in the CSP (connect-src)
const HOME_TIME_ZONE = "America/Halifax"; // Atlantic time, Fredericton
const LINKEDIN_URL = "https://www.linkedin.com/in/khaled-al-tamimi-837416374/";
const GITHUB_URL = "https://github.com/Khaled4262";
const SITE_SOURCE_URL = "https://github.com/Khaled4262/PersonalWebsite"; // this site's code
const RESUME_URL = "/resume.pdf"; // replace with your actual file in /public

// ---- Small building blocks ------------------------------------------

// Odometer: each digit is a strip of 0-9 (twice) that rolls up to its value
// the first time the number scrolls into view (and rolls again when it changes,
// like the clock). Screen readers get the plain number. Every number on the
// page goes through num() below, so every zero gets its slash here (.zero).
const STRIP = "01234567890123456789".split("");

function Odometer({ value }) {
  const ref = useRef(null);
  const [rolled, setRolled] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || !("IntersectionObserver" in window)) return setRolled(true);
    const io = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setRolled(true);
        io.disconnect();
      }
    }, { threshold: 0.6 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <span className={`odometer${rolled ? " is-rolled" : ""}`} ref={ref}>
      <span className="visually-hidden">{value}</span>
      <span className="odo-digits" aria-hidden="true">
        {[...value].map((d, i) => (
          <span className="odo-digit" key={i} style={{ "--d": Number(d), "--i": i }}>
            <span className="odo-strip">
              {STRIP.map((n, k) => (n === "0"
                ? <span key={k} className="zero">0<span className="zero-slash" /></span>
                : <span key={k}>{n}</span>))}
            </span>
          </span>
        ))}
      </span>
    </span>
  );
}

// Splits text so every run of digits becomes an Odometer.
function num(text) {
  return text.split(/(\d+)/).map((part, i) => (i % 2 ? <Odometer key={i} value={part} /> : part));
}

function PhotoCircle() {
  const [errored, setErrored] = useState(false);
  return (
    <div className="photo-circle">
      {!errored ? (
        <img src="/profile.jpg" alt="Khaled Al Tamimi" onError={() => setErrored(true)} />
      ) : (
        <span className="photo-fallback">K</span>
      )}
    </div>
  );
}

// ---- Sections ---------------------------------------------------------

// ---- Theme toggle ---------------------------------------------------------
// One round button showing the current theme. Clicked, it stretches into a
// two-icon pill (one border), the highlight slides over to the other theme
// (which switches the site), and it shrinks back to one button. The pill
// grows to the left because the button is pinned on its right edge.
const TOGGLE_STEP_MS = 230;

function ThemeToggle({ theme, onToggle }) {
  const [phase, setPhase] = useState("idle"); // idle -> open -> slide -> shut -> idle
  const timers = useRef([]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);
  const other = theme === "dark" ? "light" : "dark";

  const onClick = () => {
    if (phase !== "idle") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return onToggle();
    const at = (ms, fn) => timers.current.push(setTimeout(fn, ms));
    setPhase("open");
    at(TOGGLE_STEP_MS, () => {
      setPhase("slide");
      onToggle();
    });
    at(TOGGLE_STEP_MS * 2, () => setPhase("shut"));
    at(TOGGLE_STEP_MS * 3, () => setPhase("idle"));
  };

  // Idle: [other, current] pinned right, so only the current theme shows.
  // From the slide on, the theme has switched and the order is [current, old]
  // pinned left, so the shrinking pill keeps the new theme in view.
  const turning = phase === "slide" || phase === "shut";
  const slots = turning ? [theme, other] : [other, theme];
  const icon = (t) => (t === "light" ? <Sun size={18} strokeWidth={2.25} /> : <Moon size={18} strokeWidth={2.25} />);

  return (
    <button
      type="button"
      className={`theme-toggle is-${phase}${turning ? " is-turned" : ""}`}
      onClick={onClick}
      aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
      style={{ "--step": `${TOGGLE_STEP_MS}ms` }}
    >
      <span className="toggle-row" aria-hidden="true">
        <span className="toggle-knob" />
        {slots.map((t) => (
          <span key={t} className={`toggle-slot${t === theme ? " is-on" : ""}`}>
            {icon(t)}
          </span>
        ))}
      </span>
    </button>
  );
}

// ---- Card back: local time and live chess rating ---------------------------

function useHomeTime() {
  const format = () =>
    new Intl.DateTimeFormat("en-US", { timeZone: HOME_TIME_ZONE, hour: "numeric", minute: "2-digit" }).format(new Date());
  const [time, setTime] = useState(format);
  useEffect(() => {
    let timer = 0;
    const tick = () => {
      setTime(format());
      timer = setTimeout(tick, 60000 - (Date.now() % 60000) + 50); // just after each new minute
    };
    timer = setTimeout(tick, 60000 - (Date.now() % 60000) + 50);
    return () => clearTimeout(timer);
  }, []);
  return time;
}

function LocalTime() {
  const time = useHomeTime();
  return (
    <div className="id-time">
      <span className="id-time-label">My local time</span>
      <span className="id-time-value">{num(time)}</span>
    </div>
  );
}

// ---- Capture sound ---------------------------------------------------------
// The Chess.com capture sound (public/sounds/capture.mp3), played with Web
// Audio when the Chess.com button is hovered. The file is self-hosted, so the
// CSP needs nothing new (connect-src 'self' covers the fetch). It is decoded
// once, the first time the audio is unlocked. Browsers only allow sound after
// the visitor has clicked, tapped or typed somewhere on the page, so until
// then hovering is silent. If the file can't be loaded, a synthesized wooden
// "clack" (captureSound below) plays instead.
const CAPTURE_URL = "/sounds/capture.mp3";
let audioCtx = null;
let captureBuffer = null; // decoded file, or null until it is ready
let captureLoad = null; // the pending fetch/decode, so it only happens once

function loadCapture() {
  if (captureLoad || !audioCtx) return captureLoad;
  captureLoad = fetch(CAPTURE_URL)
    .then((r) => (r.ok ? r.arrayBuffer() : Promise.reject(new Error(r.status))))
    .then((data) => audioCtx.decodeAudioData(data))
    .then((buf) => (captureBuffer = buf))
    .catch(() => null);
  return captureLoad;
}

function unlockAudio() {
  const Ctx = window.AudioContext || window.webkitAudioContext;
  if (!Ctx) return;
  if (!audioCtx) audioCtx = new Ctx();
  if (audioCtx.state === "suspended") audioCtx.resume().catch(() => {});
  loadCapture();
}

if (typeof window !== "undefined") {
  const once = () => {
    unlockAudio();
    ["pointerdown", "keydown"].forEach((t) => window.removeEventListener(t, once, true));
  };
  ["pointerdown", "keydown"].forEach((t) => window.addEventListener(t, once, true));
}

function playCaptureFile(ctx) {
  const src = ctx.createBufferSource();
  src.buffer = captureBuffer;
  src.connect(ctx.destination);
  src.start();
}

// Fallback: schedules a synthesized capture sound on any audio context.
function captureSound(ctx, at = ctx.currentTime) {
  const out = ctx.createGain();
  out.gain.value = 0.32;
  out.connect(ctx.destination);
  const noise = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * 0.06), ctx.sampleRate);
  const data = noise.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;

  const hit = (t, level, pitch) => {
    // the click: noise through a band-pass, gone in ~40ms
    const src = ctx.createBufferSource();
    src.buffer = noise;
    const band = ctx.createBiquadFilter();
    band.type = "bandpass";
    band.frequency.value = 2400;
    band.Q.value = 1.1;
    const g = ctx.createGain();
    g.gain.setValueAtTime(level, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.045);
    src.connect(band).connect(g).connect(out);
    src.start(t);
    // the body: a short triangle knock that drops in pitch
    const osc = ctx.createOscillator();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(pitch, t);
    osc.frequency.exponentialRampToValueAtTime(pitch * 0.55, t + 0.07);
    const og = ctx.createGain();
    og.gain.setValueAtTime(level * 0.9, t);
    og.gain.exponentialRampToValueAtTime(0.001, t + 0.09);
    osc.connect(og).connect(out);
    osc.start(t);
    osc.stop(t + 0.1);
  };
  hit(at, 1, 420); // the capturing piece lands
  hit(at + 0.05, 0.55, 300); // and knocks the captured one
}

// fromTap: called inside a tap, which is allowed to wake the audio up first.
function playCapture(fromTap = false) {
  if (fromTap) unlockAudio();
  if (!audioCtx) return;
  const play = () => (captureBuffer ? playCaptureFile(audioCtx) : captureSound(audioCtx));
  // the file is still loading: wait for it (a few ms) rather than play the fallback
  const ready = () => (captureBuffer ? Promise.resolve() : loadCapture() || Promise.resolve());
  if (audioCtx.state === "running") return void ready().then(play);
  if (fromTap) audioCtx.resume().then(ready).then(play).catch(() => {});
  // a plain hover before any click: the browser doesn't allow sound yet, so stay quiet
}

// The Chess.com button: a round pawn that grows into a pill with the live
// rapid rating on hover or keyboard focus. On touch screens the first tap
// shows the rating (for 6s) and a second tap opens Chess.com.
// The rating is fetched fresh (no browser cache) when the page loads and
// again each time the button is hovered or focused, at most every 10s.
// If it can't be loaded the button stays a plain link.
const RATING_REFRESH_MS = 10000;

function ChessButton() {
  const [rating, setRating] = useState(null);
  const [revealed, setRevealed] = useState(false); // phones: shown after a tap on the pawn
  const hideTimer = useRef(0);
  useEffect(() => () => clearTimeout(hideTimer.current), []);
  const lastFetch = useRef(0);
  const ctrl = useRef(null);

  const refresh = () => {
    const now = Date.now();
    if (now - lastFetch.current < RATING_REFRESH_MS) return;
    lastFetch.current = now;
    ctrl.current?.abort();
    const c = (ctrl.current = new AbortController());
    fetch(CHESS_STATS_URL, { signal: c.signal, cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        const r = d?.chess_rapid?.last?.rating;
        if (Number.isFinite(r)) setRating(r);
      })
      .catch(() => {});
  };

  useEffect(() => {
    refresh();
    return () => ctrl.current?.abort();
  }, []);

  return (
    <a
      className={`icon-link chess-link${rating ? " has-rating" : ""}${revealed ? " is-revealed" : ""}`}
      href={CHESS_URL}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={rating ? `Chess.com, rapid rating ${rating}` : "Chess.com"}
      onPointerEnter={(e) => {
        refresh();
        if (e.pointerType === "mouse") playCapture();
      }}
      onPointerDown={(e) => e.pointerType !== "mouse" && playCapture(true)}
      onClick={(e) => {
        // Phones: the first tap on the pawn shows the rating; the next one opens Chess.com.
        if (!rating || revealed || !window.matchMedia("(hover: none)").matches) return;
        e.preventDefault();
        refresh();
        setRevealed(true);
        clearTimeout(hideTimer.current);
        hideTimer.current = setTimeout(() => setRevealed(false), 6000);
      }}
      onFocus={refresh}
    >
      <ChessPawn size={22} />
      {rating && (
        <span className="chess-rating" aria-hidden="true">
          <span className="chess-rating-label">Rapid</span> {num(String(rating))}
        </span>
      )}
    </a>
  );
}

// ---- Pixel art mode ----------------------------------------------------------
// The heart button on the card's back redraws the whole page as pixel art
// (same content and layout): pixel fonts, square corners, blocky borders and
// shadows, square dots, and pixelated photos and signature (usePixelArt).
// It grows into a pill with its label on hover, like the Chess.com button.
// The choice is remembered (localStorage "pixel", applied by theme-init.js).
function PixelButton({ pixel, onToggle }) {
  const label = pixel ? "Smooth mode" : "Pixel mode";
  return (
    <button
      type="button"
      className="icon-link pixel-btn"
      aria-pressed={pixel}
      aria-label={pixel ? "Pixel art mode on: switch back to smooth" : "Switch the page to pixel art"}
      onClick={onToggle}
      // Quick repeat clicks or taps here shouldn't count as a double tap that flips the card.
      onDoubleClick={(e) => e.stopPropagation()}
      onPointerUp={(e) => e.stopPropagation()}
    >
      <PixelHeart size={18} />
      <span className="pixel-btn-label" aria-hidden="true">{label}</span>
    </button>
  );
}

// Pictures are redrawn about 32 squares across, each square 3-6px on screen
// (small logos get small squares so they stay recognisable).
const pixelBlock = (shown) => Math.min(6, Math.max(3, shown / 32));
const SIG_COLS = 120; // the signature is redrawn 120 squares wide

// Pixel mode: every picture (except the QR code, which must stay scannable)
// is redrawn at a few dozen squares across on a canvas and shown, blown up
// with hard edges, as the img's background while the real image is pushed
// out of view. The signature is redrawn as squares too and used as a mask on
// it (the pen reveal still plays). Done with a canvas rather than an SVG
// filter because Safari draws pixelate filters unreliably.
function usePixelArt(pixel, theme) {
  useEffect(() => {
    if (!pixel) return;
    const site = document.querySelector(".site");
    if (!site) return;
    const done = [];

    const pixelate = (img) => {
      const w = img.naturalWidth;
      const h = img.naturalHeight;
      if (!w || !h) return;
      const shown = img.offsetWidth || img.parentElement?.offsetWidth || 0;
      if (!shown) return;
      const cols = Math.max(6, Math.round(shown / pixelBlock(shown)));
      const rows = Math.max(1, Math.round((cols * h) / w));
      const c = document.createElement("canvas");
      c.width = cols;
      c.height = rows;
      const ctx = c.getContext("2d");
      if (!ctx) return;
      try {
        ctx.drawImage(img, 0, 0, cols, rows);
        img.classList.remove("is-pixelated"); // a redraw: read the picture's own fit and position, not ours
        const cs = getComputedStyle(img);
        const fit = cs.objectFit;
        img.style.setProperty("--px-src", `url(${c.toDataURL()})`);
        img.style.setProperty("--px-size", fit === "cover" || fit === "contain" ? fit : "100% 100%");
        img.style.setProperty("--px-pos", cs.objectPosition);
        img.classList.add("is-pixelated");
      } catch {
        // The picture couldn't be read: it just stays smooth.
      }
    };
    site.querySelectorAll("img:not(.id-qr)").forEach((img) => {
      const run = () => pixelate(img);
      if (img.complete) run();
      img.addEventListener("load", run); // lazy pictures, and srcset swapping to a bigger file
      done.push(() => {
        img.removeEventListener("load", run);
        img.classList.remove("is-pixelated");
        ["--px-src", "--px-size", "--px-pos"].forEach((v) => img.style.removeProperty(v));
      });
    });

    // Signature: the ink outline filled into a small grid, alpha cut hard, then
    // scaled up without smoothing so the mask edges stay square.
    const sig = site.querySelector(".signature");
    const ink = sig?.querySelector(".signature-ink")?.getAttribute("d");
    const box = sig?.viewBox?.baseVal;
    if (sig && ink && box?.width && "Path2D" in window) {
      const cols = SIG_COLS;
      const rows = Math.round((cols * box.height) / box.width);
      const small = document.createElement("canvas");
      small.width = cols;
      small.height = rows;
      const sctx = small.getContext("2d", { willReadFrequently: true });
      if (sctx) {
        sctx.scale(cols / box.width, rows / box.height);
        sctx.translate(-box.x, -box.y);
        sctx.fill(new Path2D(ink));
        const px = sctx.getImageData(0, 0, cols, rows);
        for (let i = 3; i < px.data.length; i += 4) px.data[i] = px.data[i] > 70 ? 255 : 0;
        sctx.putImageData(px, 0, 0);
        const SCALE = 8;
        const big = document.createElement("canvas");
        big.width = cols * SCALE;
        big.height = rows * SCALE;
        const bctx = big.getContext("2d");
        if (bctx) {
          bctx.imageSmoothingEnabled = false;
          bctx.drawImage(small, 0, 0, big.width, big.height);
          sig.style.setProperty("--sig-px", `url(${big.toDataURL()})`);
          sig.classList.add("is-pixelated");
          done.push(() => {
            sig.classList.remove("is-pixelated");
            sig.style.removeProperty("--sig-px");
          });
        }
      }
    }
    return () => done.forEach((fn) => fn());
  }, [pixel, theme]);
}

// The identity card flips over to an ID-badge back with a QR code of the site,
// the local time and the Chess.com button. Double-click
// it (or double-tap on a phone), or use the "Flip card" button that shows when
// tabbing with the keyboard.
function Hero({ theme, onToggleTheme, pixel, onTogglePixel }) {
  const [flipped, setFlipped] = useState(false);
  // On every load the card wiggles once and pulses in the theme colour (after
  // the signature has drawn) to hint that it can be flipped. Stops early if the card is flipped first.
  const [nudging, setNudging] = useState(true);
  const lastTap = useRef({ t: 0, x: 0, y: 0 });
  const lastTouchFlip = useRef(0);
  // With the wiggle the whole card fills with the main colour and says "Double tap me!" (on every device)
  // for a moment. Never again once the card has been flipped.
  const [hinting, setHinting] = useState(true);
  const cardRef = useRef(null);

  // The project cards are as tall as this card: share its height as --id-card-h.
  useEffect(() => {
    const el = cardRef.current;
    if (!el || !("ResizeObserver" in window)) return;
    const root = document.documentElement;
    const ro = new ResizeObserver(() => root.style.setProperty("--id-card-h", `${el.offsetHeight}px`));
    ro.observe(el);
    return () => {
      ro.disconnect();
      root.style.removeProperty("--id-card-h");
    };
  }, []);

  const flip = () => {
    window.getSelection()?.removeAllRanges(); // a double-click would select a word
    setNudging(false);
    setHinting(false);
    setFlipped((f) => !f);
  };
  // Phones don't reliably send dblclick, so double-taps are detected here.
  const onPointerUp = (e) => {
    if (e.pointerType !== "touch") return;
    const prev = lastTap.current;
    const near = Math.abs(e.clientX - prev.x) < 30 && Math.abs(e.clientY - prev.y) < 30;
    if (e.timeStamp - prev.t < 320 && near) {
      lastTap.current = { t: 0, x: 0, y: 0 };
      lastTouchFlip.current = e.timeStamp;
      flip();
    } else {
      lastTap.current = { t: e.timeStamp, x: e.clientX, y: e.clientY };
    }
  };
  const onDoubleClick = (e) => {
    if (e.timeStamp - lastTouchFlip.current < 600) return; // already flipped by the double-tap
    flip();
  };

  return (
    <section className="hero" id="hero">
      <PhotoCircle />
      <div className="hero-info">
        {/* Above the card's top-right corner; the page's top-right corner on phones. */}
        <ThemeToggle theme={theme} onToggle={onToggleTheme} />
        <div
          ref={cardRef}
          className={`id-card${flipped ? " is-flipped" : ""}${nudging ? " is-nudging" : ""}`}
          onDoubleClick={onDoubleClick}
          onPointerUp={onPointerUp}
          onAnimationEnd={(e) => e.target === e.currentTarget && setNudging(false)}
        >
          <div className="id-face id-front" inert={flipped}>
            {hinting && (
              <span className="flip-hint" aria-hidden="true" onAnimationEnd={() => setHinting(false)}>
                Double tap me!
              </span>
            )}
            <div className="hero-eyebrow"></div>
            <h1>
              <span className="visually-hidden">Khaled Al Tamimi</span>
              <Signature />
            </h1>
            <p className="hero-tagline">
              {num("Computer Science student at UNB, specializing in Machine Learning and Cybersecurity.")}
            </p>
            <div className="fact-row">
              <span>{num("BCS '28, UNB")}</span>
            </div>
          </div>
          <div className="id-face id-back" inert={!flipped}>
            <img className="id-qr" src="/qr.svg" alt="QR code linking to khaledaltamimi.com" width="132" height="132" />
            <div className="id-back-side">
              <LocalTime />
              <div className="id-back-actions">
                <PixelButton pixel={pixel} onToggle={onTogglePixel} />
                <ChessButton />
              </div>
            </div>
          </div>
        </div>
        <button type="button" className="flip-btn" aria-pressed={flipped} onClick={flip}>
          Flip card
        </button>
      </div>
    </section>
  );
}

function CompanyLogo({ job }) {
  const [errored, setErrored] = useState(false);
  const className = `company-logo${job.fill ? " fill" : ""}${job.url ? " is-link" : ""}`;
  const content = job.logo && !errored ? (
    <img src={job.logo} alt={job.company} onError={() => setErrored(true)} />
  ) : (
    <span className="company-initials" role="img" aria-label={job.company}>{job.initials}</span>
  );
  if (!job.url) return <span className={className} title={job.company}>{content}</span>;
  return (
    <a className={className} href={job.url} target="_blank" rel="noopener noreferrer" title={`${job.company} (opens in a new tab)`}>
      {content}
    </a>
  );
}

// Text that stands on the dotted wallpaper. Its own box is painted with the
// page colour, so the dots stop right around the letters and show everywhere else.
function Wall({ className = "", children }) {
  return <span className={`wall ${className}`}>{children}</span>;
}

// One job on the timeline: logo on the line, role and company beside it.
function Job({ job, current }) {
  return (
    <li className={`tl-job${current ? " is-current" : ""}`}>
      <CompanyLogo job={job} />
      <div className="tl-text">
        <div><Wall className="tl-role">{num(job.role)}</Wall></div>
        <div><Wall className="tl-company">{num(job.company)}</Wall></div>
      </div>
    </li>
  );
}

function Work() {
  return (
    <section id="work">
      <h2 className="section-title"><Wall>Work</Wall></h2>
      <div className="timeline">
        <p className="tl-label"><Wall>Currently</Wall></p>
        <ul className="tl-list">
          {WORK.current.map((j) => <Job job={j} current key={j.id} />)}
        </ul>
        <p className="tl-label"><Wall>Previously</Wall></p>
        <ul className="tl-list">
          {WORK.previous.map((j) => <Job job={j} key={j.id} />)}
        </ul>
      </div>
    </section>
  );
}

function TechTags({ tech }) {
  return (
    <div className="tech-tags">
      {tech.map((t) => (
        <span className="tech-tag" key={t}>
          {num(t)}
        </span>
      ))}
    </div>
  );
}

// ---- Projects: a 3D carousel -------------------------------------------
// The cards stand on a ring seen from the front; the one facing you is the
// current project and its neighbours peek out at the sides. Every card is the
// same size, open or closed: opening one only swaps what is inside it. Swipe
// (or drag) the card, use the arrows or dots, or press Left/Right to turn the
// ring: the current card leaves to the left and the next comes in from the
// right. The ring has two copies of each project (8 slots, 45 degrees apart)
// so the side cards face you at an angle instead of edge-on.
const SLOTS = PROJECTS.length * 2;
const SLOT_DEG = 360 / SLOTS;
const SWIPE_PX = 40; // how far a swipe has to travel to turn the ring

const mod = (a, n) => ((a % n) + n) % n;

function ProjectCard({ p, slot, rel, open, onToggle, onGo }) {
  const active = rel === 0;
  const headId = `project-${p.id}-head`;
  const bodyId = `project-${p.id}-body`;
  return (
    <article
      className={`project-card${open ? " open" : ""}${active ? " is-active" : ""}${Math.abs(rel) === 1 ? " is-side" : ""}`}
      style={{ "--slot": slot }}
      aria-hidden={!active}
      onClick={(e) => {
        if (!active) return onGo(rel); // a side card turns the ring to itself
        if (e.target.closest("a")) return; // the GitHub link works on its own
        if (e.target.closest(".project-card-head")) return; // the header button toggles itself
        onToggle();
      }}
    >
      {p.shot && <ProjectShot shot={p.shot} cover />}
      <span className="project-spacer" />
      <button
        type="button"
        className="project-card-head"
        id={active ? headId : undefined}
        aria-expanded={active ? open : undefined}
        aria-controls={active ? bodyId : undefined}
        tabIndex={active ? 0 : -1}
        onClick={() => active && onToggle()}
      >
        <span className="project-name">{num(p.name)}</span>
        <span className="project-full">{num(p.full)}</span>
      </button>
      <div className="project-card-body" id={active ? bodyId : undefined} role={active ? "region" : undefined} aria-labelledby={active ? headId : undefined} inert={!open}>
        <ProjectDetails p={p} />
      </div>
      <span className="project-spacer" />
    </article>
  );
}

// A project's screenshot (public/projects/<file>-<width>.webp): a small and
// a large WebP, so phones load the small one and sharp screens the large
// one. width/height keep its space reserved before it loads. A themed shot
// has a -light and a -dark version and shows the one matching the site.
// cover: the same picture filling a closed card behind its title (decorative,
// so screen readers skip it; the open card's copy carries the description).
function ProjectShot({ shot, cover = false }) {
  const img = (suffix, className) => (
    <img
      className={`${cover ? "project-cover" : "project-shot"}${className ? ` ${className}` : ""}`}
      src={`/projects/${shot.file}${suffix}-${shot.sizes[0]}.webp`}
      srcSet={shot.sizes.map((w) => `/projects/${shot.file}${suffix}-${w}.webp ${w}w`).join(", ")}
      sizes={cover ? "(max-width: 640px) 84vw, 376px" : "(max-width: 640px) 90vw, 592px"}
      width={shot.w}
      height={shot.h}
      alt={cover ? "" : shot.alt}
      loading="lazy"
      decoding="async"
      draggable="false"
    />
  );
  if (!shot.themed) return img("");
  return (
    <>
      {img("-dark", "only-dark")}
      {img("-light", "only-light")}
    </>
  );
}

function ProjectDetails({ p }) {
  return (
    <div className="project-card-body-inner">
      {p.shot && <ProjectShot shot={p.shot} />}
      <p className="project-summary">{num(p.summary)}</p>
      <TechTags tech={p.tech} />
      {p.link && (
        <a
          className="icon-link project-link"
          href={p.link}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`${p.name} on GitHub`}
          title="View on GitHub"
        >
          <CodeXml size={20} strokeWidth={2.4} />
        </a>
      )}
    </div>
  );
}

function Projects() {
  const n = PROJECTS.length;
  const [turn, setTurn] = useState(0); // keeps counting past the ends so the ring always turns the short way
  const [open, setOpen] = useState(false);
  const [dragDeg, setDragDeg] = useState(0); // live turn while a finger or mouse drags the ring
  const [openH, setOpenH] = useState(0); // height the open card needs, from the hidden sizer below
  const stageRef = useRef(null);
  const sizerRef = useRef(null);
  const drag = useRef(null);
  const swiped = useRef(false);

  const activeSlot = mod(turn, SLOTS);
  const active = mod(turn, n);

  const go = (steps) => {
    if (!steps) return;
    setOpen(false);
    setTurn((t) => t + steps);
  };
  const goTo = (i) => go(mod(i - active + n / 2, n) - n / 2);

  // Opened, the front card grows (wider, and as tall as its details need)
  // instead of scrolling, and the stage grows with it. The size comes from an
  // invisible open copy of the current card at the open width.
  useEffect(() => {
    const el = sizerRef.current;
    if (!el || !("ResizeObserver" in window)) return;
    const ro = new ResizeObserver(() => setOpenH(el.offsetHeight));
    ro.observe(el);
    return () => ro.disconnect();
  }, [active]);

  const onPointerDown = (e) => {
    if (e.button !== 0) return;
    // One card width of dragging = one step of the ring.
    const w = stageRef.current?.querySelector(".project-card.is-active")?.offsetWidth || 400;
    drag.current = { id: e.pointerId, x: e.clientX, y: e.clientY, w, on: false };
    swiped.current = false;
  };
  const onPointerMove = (e) => {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    const dx = e.clientX - d.x;
    const dy = e.clientY - d.y;
    if (!d.on) {
      if (Math.abs(dy) > 10 && Math.abs(dy) > Math.abs(dx)) return (drag.current = null); // a scroll, not a swipe
      if (Math.abs(dx) < 8) return;
      d.on = true;
      stageRef.current?.setPointerCapture(e.pointerId);
    }
    setDragDeg((dx / d.w) * SLOT_DEG);
  };
  const onPointerUp = (e) => {
    const d = drag.current;
    drag.current = null;
    if (!d || !d.on) return;
    const dx = e.clientX - d.x;
    swiped.current = true; // swallow the click that follows the drag
    setDragDeg(0);
    if (Math.abs(dx) >= SWIPE_PX) go(dx < 0 ? 1 : -1);
  };
  const onPointerCancel = () => {
    drag.current = null;
    setDragDeg(0);
  };

  const onKeyDown = (e) => {
    if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
      e.preventDefault();
      go(e.key === "ArrowRight" ? 1 : -1);
    } else if (e.key === "Escape" && open) {
      e.preventDefault();
      setOpen(false);
      document.getElementById(`project-${PROJECTS[active].id}-head`)?.focus();
    }
  };

  const angle = -turn * SLOT_DEG + dragDeg;

  return (
    <section id="projects" aria-roledescription="carousel" aria-label="Projects" onKeyDown={onKeyDown}>
      <h2 className="section-title"><Wall>Projects</Wall></h2>

      <div className="carousel">
        <div
          className={`carousel-stage${dragDeg ? " is-dragging" : ""}${open ? " is-open" : ""}`}
          ref={stageRef}
          style={{ "--open-h": `${openH}px` }}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerCancel}
          onClickCapture={(e) => {
            if (!swiped.current) return;
            swiped.current = false;
            e.stopPropagation();
            e.preventDefault();
          }}
        >
          <div className="carousel-sizer" aria-hidden="true" inert>
            <div className="project-card open" ref={sizerRef}>
              <div className="project-card-head">
                <span className="project-name">{num(PROJECTS[active].name)}</span>
                <span className="project-full">{num(PROJECTS[active].full)}</span>
              </div>
              <ProjectDetails p={PROJECTS[active]} />
            </div>
          </div>
          <div className="carousel-ring" style={{ "--angle": `${angle}deg` }}>
            {Array.from({ length: SLOTS }, (_, slot) => {
              const rel = mod(slot - activeSlot + SLOTS / 2, SLOTS) - SLOTS / 2;
              return (
                <ProjectCard
                  key={slot}
                  slot={slot}
                  rel={rel}
                  p={PROJECTS[slot % n]}
                  open={rel === 0 && open}
                  onToggle={() => setOpen((o) => !o)}
                  onGo={go}
                />
              );
            })}
          </div>
        </div>

        <div className="carousel-controls">
          <div className="carousel-dots" role="group" aria-label="Choose a project">
            {PROJECTS.map((p, i) => (
              <button
                type="button"
                key={p.id}
                className={`carousel-dot${i === active ? " is-active" : ""}`}
                aria-label={p.name}
                aria-current={i === active ? "true" : undefined}
                onClick={() => goTo(i)}
              />
            ))}
          </div>
        </div>
        <p className="visually-hidden" aria-live="polite">
          {`Project ${active + 1} of ${n}: ${PROJECTS[active].name}`}
        </p>
      </div>
    </section>
  );
}

// Hold-to-download: press and hold (mouse, touch, or Enter/Space) and the
// button fills up; when it's full the download starts. Letting go early
// cancels it. A quick click just shows "Hold to download".
const HOLD_MS = 800;

function HoldToDownload({ href, children }) {
  const ref = useRef(null);
  const timer = useRef(0);
  const allowClick = useRef(false);
  const [state, setState] = useState("idle"); // "idle" | "holding" | "hint" | "done"

  useEffect(() => () => clearTimeout(timer.current), []);

  const start = () => {
    if (state === "holding" || state === "done") return;
    setState("holding");
    clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      allowClick.current = true;
      ref.current?.click(); // the real download, via the link's own href/download
      setState("done");
      timer.current = setTimeout(() => setState("idle"), 1600);
    }, HOLD_MS);
  };

  const cancel = (showHint) => {
    if (state !== "holding") return;
    clearTimeout(timer.current);
    setState(showHint ? "hint" : "idle");
    if (showHint) timer.current = setTimeout(() => setState("idle"), 1400);
  };

  const isHoldKey = (e) => e.key === "Enter" || e.key === " ";

  return (
    <a
      ref={ref}
      className={`icon-link resume-link hold-btn is-${state}`}
      data-magnetic="0.2"
      href={href}
      download
      aria-describedby="resume-hold-hint"
      style={{ "--hold-ms": `${HOLD_MS}ms` }}
      onClick={(e) => {
        // Only the click we fire ourselves (after a full hold) goes through.
        if (allowClick.current) {
          allowClick.current = false;
          return;
        }
        e.preventDefault();
      }}
      onPointerDown={(e) => {
        if (e.button !== 0) return;
        start();
      }}
      onPointerUp={() => cancel(true)}
      onPointerLeave={() => cancel(false)}
      onPointerCancel={() => cancel(false)}
      onContextMenu={(e) => e.preventDefault()} // long-press menu on phones
      onKeyDown={(e) => {
        if (!isHoldKey(e)) return;
        e.preventDefault(); // stop Enter's instant click and Space's page scroll
        if (!e.repeat) start();
      }}
      onKeyUp={(e) => {
        if (isHoldKey(e)) cancel(true);
      }}
      onBlur={() => cancel(false)}
    >
      <span className="hold-fill" aria-hidden="true" />
      {state === "done" ? <Check size={18} /> : <Download size={18} />}
      <span className="hold-label">{state === "hint" ? "Hold to download" : state === "done" ? "Downloading" : children}</span>
      <span id="resume-hold-hint" className="visually-hidden">
        Press and hold to download
      </span>
    </a>
  );
}

// Everything in one row: the main action (Resume), then LinkedIn, GitHub and email.
// Copies the email address instead of opening a mail app. The Gmail icon
// morphs into a checkmark (in the theme's highlight colour) for 1.5s, and
// screen readers hear "Email copied". If copying is blocked, it falls back to
// opening the mail app.
const COPIED_MS = 1500;

async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    // Older browsers / blocked permission: the hidden-textarea fallback.
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.className = "visually-hidden";
    document.body.appendChild(ta);
    ta.select();
    let ok = false;
    try {
      ok = document.execCommand("copy");
    } catch {
      ok = false;
    }
    ta.remove();
    return ok;
  }
}

function CopyEmailButton() {
  const [copied, setCopied] = useState(false);
  const timer = useRef(0);
  useEffect(() => () => clearTimeout(timer.current), []);

  const onClick = async () => {
    if (!(await copyText(EMAIL))) {
      window.location.href = `mailto:${EMAIL}`;
      return;
    }
    setCopied(true);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setCopied(false), COPIED_MS);
  };

  return (
    <button
      type="button"
      className={`icon-link copy-email${copied ? " is-copied" : ""}`}
      onClick={onClick}
      aria-label={`Copy email address ${EMAIL}`}
      title={EMAIL}
      data-magnetic="0.35"
    >
      <span className="icon-swap" aria-hidden="true">
        <span className="icon-swap-a"><Gmail size={22} /></span>
        <span className="icon-swap-b"><Check size={24} strokeWidth={3} /></span>
      </span>
      <span className="visually-hidden" role="status" aria-live="polite">
        {copied ? "Email copied" : ""}
      </span>
    </button>
  );
}

function Contact() {
  return (
    <section id="contact" aria-label="Contact">
      <div className="contact-actions">
        <HoldToDownload href={RESUME_URL}>Resume</HoldToDownload>
        <a className="icon-link" href={LINKEDIN_URL} target="_blank" rel="noopener noreferrer" aria-label="LinkedIn" data-magnetic="0.35">
          <Linkedin size={21} />
        </a>
        <a className="icon-link" href={GITHUB_URL} target="_blank" rel="noopener noreferrer" aria-label="GitHub" data-magnetic="0.35">
          <Github size={22} />
        </a>
        <CopyEmailButton />
        <a className="icon-link" href={SITE_SOURCE_URL} target="_blank" rel="noopener noreferrer" aria-label="This website's source code on GitHub" title="This website's code" data-magnetic="0.35">
          <CodeXml size={22} strokeWidth={2.4} />
        </a>
        {/* For AI agents and bots: a plain-text version of the site (public/llms.txt). */}
        <a className="icon-link" href="/llms.txt" target="_blank" rel="noopener" aria-label="Plain-text version for AI and bots (llms.txt)" title="Not a human? Read llms.txt" data-magnetic="0.35">
          <Bot size={22} strokeWidth={2.2} />
        </a>
      </div>
    </section>
  );
}

// ---- Rubber-band overscroll ------------------------------------------
// Scrolling past the top or bottom pulls the page content a little way
// with growing resistance, then springs it back when you let go. Works
// with mouse wheels, trackpads (including momentum) and touch. Turned off
// when the visitor has asked for reduced motion.

const BAND_MAX = 72; // furthest the content can be pulled, in px
const BAND_SOFTNESS = 240; // higher = takes more scrolling to reach BAND_MAX
const BAND_RELEASE_MS = 140; // wheel idle time that counts as "let go"

function useRubberBand(ref) {
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let detach = () => {};

    const attach = () => {
      let pull = 0; // raw distance pulled past the edge; + at the top, - at the bottom
      let releaseTimer = 0;
      let touchY = null;

      const atTop = () => window.scrollY <= 0;
      const atBottom = () =>
        Math.ceil(window.scrollY + window.innerHeight) >= document.documentElement.scrollHeight;

      const render = () => {
        const sign = Math.sign(pull);
        const eased = BAND_MAX * (1 - Math.exp(-Math.abs(pull) / BAND_SOFTNESS));
        el.style.transition = "none";
        el.style.transform = pull ? `translate3d(0, ${sign * eased}px, 0)` : "";
      };

      const release = () => {
        clearTimeout(releaseTimer);
        if (!pull) return;
        pull = 0;
        el.style.transition = "transform 0.55s cubic-bezier(0.34, 1.56, 0.64, 1)";
        el.style.transform = "";
      };

      // Add a scroll delta (in px, + = toward the top edge) while sitting at an edge.
      const stretch = (delta) => {
        if (pull > 0 || (pull === 0 && delta > 0 && atTop())) {
          pull = Math.max(0, pull + delta);
        } else if (pull < 0 || (pull === 0 && delta < 0 && atBottom())) {
          pull = Math.min(0, pull + delta);
        } else {
          return false;
        }
        render();
        return true;
      };

      const onWheel = (e) => {
        if (e.ctrlKey) return; // pinch-zoom on trackpads
        const unit = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? window.innerHeight : 1;
        if (!stretch(-e.deltaY * unit)) return;
        clearTimeout(releaseTimer);
        releaseTimer = setTimeout(release, BAND_RELEASE_MS);
      };

      const onTouchStart = (e) => {
        touchY = e.touches.length === 1 ? e.touches[0].clientY : null;
      };
      const onTouchMove = (e) => {
        if (touchY === null || e.touches.length !== 1) return;
        const y = e.touches[0].clientY;
        stretch(y - touchY);
        touchY = y;
      };
      const onTouchEnd = () => {
        touchY = null;
        release();
      };

      window.addEventListener("wheel", onWheel, { passive: true });
      window.addEventListener("touchstart", onTouchStart, { passive: true });
      window.addEventListener("touchmove", onTouchMove, { passive: true });
      window.addEventListener("touchend", onTouchEnd);
      window.addEventListener("touchcancel", onTouchEnd);

      detach = () => {
        clearTimeout(releaseTimer);
        window.removeEventListener("wheel", onWheel);
        window.removeEventListener("touchstart", onTouchStart);
        window.removeEventListener("touchmove", onTouchMove);
        window.removeEventListener("touchend", onTouchEnd);
        window.removeEventListener("touchcancel", onTouchEnd);
        el.style.transition = "";
        el.style.transform = "";
        detach = () => {};
      };
    };

    const sync = () => {
      detach();
      if (!motion.matches) attach();
    };
    sync();
    motion.addEventListener("change", sync);
    return () => {
      motion.removeEventListener("change", sync);
      detach();
    };
  }, [ref]);
}

// ---- Magnetic buttons ---------------------------------------------------
// Elements marked data-magnetic="<strength>" lean toward the mouse while it's
// over them and ease back when it leaves. Uses the CSS `translate` property
// (not `transform`) so it stacks with the existing hover lifts. Mouse only:
// off on touch screens and for reduced motion.

const MAGNET_MAX = 10; // px, furthest an element will lean

function useMagnetic() {
  useEffect(() => {
    const query = window.matchMedia("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)");
    let current = null;

    const reset = () => {
      if (!current) return;
      current.style.removeProperty("--mx");
      current.style.removeProperty("--my");
      current = null;
    };

    const onMove = (e) => {
      if (e.pointerType !== "mouse") return;
      const el = e.target.closest?.("[data-magnetic]");
      if (el !== current) reset();
      if (!el) return;
      current = el;
      const r = el.getBoundingClientRect();
      const strength = Number(el.dataset.magnetic) || 0.3;
      const clamp = (v) => Math.max(-MAGNET_MAX, Math.min(MAGNET_MAX, v));
      el.style.setProperty("--mx", `${clamp((e.clientX - (r.left + r.width / 2)) * strength)}px`);
      el.style.setProperty("--my", `${clamp((e.clientY - (r.top + r.height / 2)) * strength)}px`);
    };

    const onLeaveWindow = () => reset();

    const sync = () => {
      document.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeaveWindow);
      reset();
      if (!query.matches) return;
      document.addEventListener("pointermove", onMove, { passive: true });
      document.documentElement.addEventListener("pointerleave", onLeaveWindow);
    };

    sync();
    query.addEventListener("change", sync);
    return () => {
      query.removeEventListener("change", sync);
      document.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeaveWindow);
      reset();
    };
  }, []);
}

// ---- Bubble -----------------------------------------------------------
// A small glowing bubble in the main colour drifts slowly over the dotted
// wallpaper and darts away when the mouse (or a finger) comes close, then
// calms down and wanders again. It sits on the dot layer, under the content,
// and is moved with element.style (allowed by the CSP, unlike inline styles).
// Hidden for reduced motion.

const BUBBLE_FLEE_PX = 150; // how close the pointer can get before it runs
const BUBBLE_WANDER = 28; // px/s cruising speed
const BUBBLE_MAX = 520; // px/s top speed while fleeing

function Bubble() {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let raf = 0;
    let stopped = true;
    const w = () => window.innerWidth;
    const h = () => window.innerHeight;
    // Stay in the middle of the screen, where the dots are visible.
    const bounds = () => ({ x0: w() * 0.1, x1: w() * 0.9, y0: h() * 0.12, y1: h() * 0.85 });
    const rand = (a, b) => a + Math.random() * (b - a);
    const pick = () => {
      const b = bounds();
      return { x: rand(b.x0, b.x1), y: rand(b.y0, b.y1) };
    };
    let pos = pick();
    let vel = { x: 0, y: 0 };
    let target = pick();
    let pointer = null;
    let last = 0;

    // A finger only counts for a moment after it last moved; a mouse counts until it leaves.
    const onMove = (e) => (pointer = { x: e.clientX, y: e.clientY, touch: e.pointerType !== "mouse", t: performance.now() });
    const onLeave = () => (pointer = null);

    const frame = (t) => {
      const dt = Math.min(0.05, last ? (t - last) / 1000 : 0);
      last = t;
      const b = bounds();
      let ax = 0;
      let ay = 0;
      // Wander toward a random spot; pick a new one on arrival.
      const tx = target.x - pos.x;
      const ty = target.y - pos.y;
      const td = Math.hypot(tx, ty);
      if (td < 20) target = pick();
      else {
        ax += (tx / td) * BUBBLE_WANDER * 2 - vel.x * 1.2;
        ay += (ty / td) * BUBBLE_WANDER * 2 - vel.y * 1.2;
      }
      // Run from the pointer, with a random swerve so it never flees the same way twice.
      if (pointer && pointer.touch && t - pointer.t > 800) pointer = null;
      if (pointer) {
        const dx = pos.x - pointer.x;
        const dy = pos.y - pointer.y;
        const d = Math.hypot(dx, dy) || 1;
        if (d < BUBBLE_FLEE_PX) {
          const push = (1 - d / BUBBLE_FLEE_PX) * 4200;
          const swerve = rand(-0.6, 0.6);
          ax += ((dx - dy * swerve) / d) * push;
          ay += ((dy + dx * swerve) / d) * push;
          target = pick();
        }
      }
      // Soft walls: cornered, it slides along the edge instead of sticking.
      if (pos.x < b.x0) ax += (b.x0 - pos.x) * 30;
      if (pos.x > b.x1) ax -= (pos.x - b.x1) * 30;
      if (pos.y < b.y0) ay += (b.y0 - pos.y) * 30;
      if (pos.y > b.y1) ay -= (pos.y - b.y1) * 30;

      vel.x += ax * dt;
      vel.y += ay * dt;
      const sp = Math.hypot(vel.x, vel.y);
      if (sp > BUBBLE_MAX) {
        vel.x *= BUBBLE_MAX / sp;
        vel.y *= BUBBLE_MAX / sp;
      }
      pos.x = Math.max(0, Math.min(w(), pos.x + vel.x * dt));
      pos.y = Math.max(0, Math.min(h(), pos.y + vel.y * dt));
      el.style.transform = `translate3d(${pos.x}px, ${pos.y}px, 0)`;
      raf = requestAnimationFrame(frame);
    };

    const start = () => {
      if (!stopped) return;
      stopped = false;
      last = 0;
      window.addEventListener("pointermove", onMove, { passive: true });
      window.addEventListener("pointerdown", onMove, { passive: true });
      document.documentElement.addEventListener("pointerleave", onLeave);
      raf = requestAnimationFrame(frame);
    };
    const stop = () => {
      stopped = true;
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeave);
    };
    const sync = () => (motion.matches ? stop() : start());
    sync();
    motion.addEventListener("change", sync);
    return () => {
      motion.removeEventListener("change", sync);
      stop();
    };
  }, []);
  return <div className="bubble" ref={ref} aria-hidden="true" />;
}

// ---- Root ---------------------------------------------------------------

export default function PersonalWebsite() {
  // Starts from the theme theme-init.js already applied (the saved one, or dark).
  const [theme, setTheme] = useState(() => document.documentElement.getAttribute("data-theme") === "light" ? "light" : "dark");
  // Pixel art mode, on top of either theme (also applied early by theme-init.js).
  const [pixel, setPixel] = useState(() => document.documentElement.getAttribute("data-pixel") === "on");
  const contentRef = useRef(null);
  useRubberBand(contentRef);
  usePixelArt(pixel, theme);
  useMagnetic();

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    try {
      localStorage.setItem("theme", theme); // remembered across refreshes
    } catch {
      // Storage blocked: the theme just won't be remembered.
    }
  }, [theme]);

  useEffect(() => {
    document.documentElement.setAttribute("data-pixel", pixel ? "on" : "off");
    try {
      localStorage.setItem("pixel", pixel ? "on" : "off");
    } catch {
      // Storage blocked: pixel mode just won't be remembered.
    }
  }, [pixel]);

  return (
    <div className="site">
      <Bubble />
      {/* The page content; this is what stretches on overscroll. */}
      <main className="stretch" ref={contentRef}>
        <Hero
          theme={theme}
          onToggleTheme={() => setTheme((t) => (t === "dark" ? "light" : "dark"))}
          pixel={pixel}
          onTogglePixel={() => setPixel((p) => !p)}
        />
        <Work />
        <Projects />
        <Contact />
      </main>
    </div>
  );
}