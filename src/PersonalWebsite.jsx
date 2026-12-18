/**
 * Personal website — Kevin (Khaled)
 * ----------------------------------------------------------------
 * Single-page React component. Sections: Hero / Work / Projects / Contact.
 *
 * TO EDIT CONTENT:
 *   - WORK      -> object below, current and previous jobs
 *   - PROJECTS  -> array below, one entry per project
 *   - Hero name/tagline -> in the <Hero /> component
 *   - Contact email/links -> EMAIL, GITHUB_URL, LINKEDIN_URL, CHESS_URL below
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
import { Download, Check, Sun, Moon } from "lucide-react";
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

// ---- Content -------------------------------------------------------
// logo: an image in /public/logos, or null to show the initials instead.
// fill: the logo is a full square and should cover the whole tile.
const WORK = {
  current: [
    { id: "chick-pick", company: "Chick Pick", initials: "CP", logo: "/logos/chick-pick.png", fill: true, role: "Machine Learning Engineer" },
  ],
  previous: [
    { id: "unb", company: "University of New Brunswick", initials: "UNB", logo: "/logos/unb.svg", role: "Discrete Structures Teaching Assistant" },
    { id: "german-service-center", company: "German Service Center", initials: "GSC", logo: "/logos/german-center.png", role: "Software Engineer" },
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
  },
  {
    id: "githealth",
    name: "GitHealth",
    full: "GitHub-style habit tracker with streaks and a browser extension",
    summary:
      "A GitHub-style contribution graph for daily health habits — click a square to lock in the day, build streaks, and watch a year of consistency take shape. Ships as a web app and a matching Chrome/Edge extension.",
    tech: ["React", "JavaScript", "Browser Extension"],
    link: "https://github.com/Khaled4262/githealth",
  },
  {
    id: "gradevault",
    name: "GradeVault",
    full: "Secure grading platform.",
    summary:
      "A React frontend built around CWE-mapped controls — brute-force lockout, role-based access, and session timeout.",
    tech: ["React", "RBAC", "Session security"],
    link: "https://github.com/Khaled4262/grade-management-app",
  },
  {
    id: "securedropvault",
    name: "SecureDropVault",
    full: "Encrypted file-drop tool",
    summary:
      "A file vault built for an academic project. Every drop is sealed with AES-256-CBC and checked against SHA-256 for tampering, including simulated tamper attacks to test the seals.",
    tech: ["Python", "AES-256-CBC", "SHA-256"],
    link: "https://github.com/Khaled4262/secure-drop-vault",
  },
];

const EMAIL = "khaledtamimi1995.2@gmail.com";
const CHESS_URL = "https://www.chess.com/member/jblxtreme";
const LINKEDIN_URL = "https://www.linkedin.com/in/khaled-al-tamimi-837416374/";
const GITHUB_URL = "https://github.com/Khaled4262";
const RESUME_URL = "/resume.pdf"; // replace with your actual file in /public

// ---- Small building blocks ------------------------------------------

// Odometer: each digit is a strip of 0-9 (twice) that rolls up to its value
// the first time the number scrolls into view. Screen readers get the plain
// number. Every number on the page goes through num() below.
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
              {STRIP.map((n, k) => <span key={k}>{n}</span>)}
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
        <img src="/profile.jpg" alt="Kevin (Khaled)" onError={() => setErrored(true)} />
      ) : (
        <span className="photo-fallback">K</span>
      )}
    </div>
  );
}

// ---- Barcode ------------------------------------------------------------
// A real Code 128 (set B) barcode, so a phone scanner reads it back as text.
// Each pattern is 11 modules: 1 = bar, 0 = space.
const CODE128 = [
  "11011001100", "11001101100", "11001100110", "10010011000", "10010001100", "10001001100",
  "10011001000", "10011000100", "10001100100", "11001001000", "11001000100", "11000100100",
  "10110011100", "10011011100", "10011001110", "10111001100", "10011101100", "10011100110",
  "11001110010", "11001011100", "11001001110", "11011100100", "11001110100", "11101101110",
  "11101001100", "11100101100", "11100100110", "11101100100", "11100110100", "11100110010",
  "11011011000", "11011000110", "11000110110", "10100011000", "10001011000", "10001000110",
  "10110001000", "10001101000", "10001100010", "11010001000", "11000101000", "11000100010",
  "10110111000", "10110001110", "10001101110", "10111011000", "10111000110", "10001110110",
  "11101110110", "11010001110", "11000101110", "11011101000", "11011100010", "11011101110",
  "11101011000", "11101000110", "11100010110", "11101101000", "11101100010", "11100011010",
  "11101111010", "11001000010", "11110001010", "10100110000", "10100001100", "10010110000",
  "10010000110", "10000101100", "10000100110", "10110010000", "10110000100", "10011010000",
  "10011000010", "10000110100", "10000110010", "11000010010", "11001010000", "11110111010",
  "11000010100", "10001111010", "10100111100", "10010111100", "10010011110", "10111100100",
  "10011110100", "10011110010", "11110100100", "11110010100", "11110010010", "11011011110",
  "11011110110", "11110110110", "10101111000", "10100011110", "10001011110", "10111101000",
  "10111100010", "11110101000", "11110100010", "10111011110", "10111101110", "11101011110",
  "11110101110", "11010000100", "11010010000", "11010011100",
];

function code128Modules(text) {
  const values = [104, ...[...text].map((ch) => ch.charCodeAt(0) - 32)]; // 104 = Start B
  const check = values.reduce((sum, v, i) => sum + v * (i || 1), 0) % 103;
  return [...values, check].map((v) => CODE128[v]).join("") + "1100011101011"; // + Stop
}

function Barcode({ text }) {
  const modules = code128Modules(text);
  const bars = [];
  for (let i = 0; i < modules.length; i++) {
    if (modules[i] !== "1") continue;
    let w = 1;
    while (modules[i + w] === "1") w++;
    bars.push(<rect key={i} x={i + 10} y="0" width={w} height="60" />);
    i += w - 1;
  }
  // 10 modules of quiet zone on each side, so scanners find the edges.
  return (
    <svg className="barcode" viewBox={`0 0 ${modules.length + 20} 60`} preserveAspectRatio="none" role="img" aria-label={`Barcode: ${text}`}>
      {bars}
    </svg>
  );
}

const BADGE_TEXT = "KHALED AL TAMIMI";

// ---- Sections ---------------------------------------------------------

// The identity card flips over to an ID-badge back with a barcode. Double-click
// it (or double-tap on a phone), or use the "Flip card" button that shows when
// tabbing with the keyboard.
function Hero({ theme, onToggleTheme }) {
  const [flipped, setFlipped] = useState(false);
  const lastTap = useRef({ t: 0, x: 0, y: 0 });
  const lastTouchFlip = useRef(0);

  const flip = () => {
    window.getSelection()?.removeAllRanges(); // a double-click would select a word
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
        <button
          className="theme-toggle"
          data-magnetic="0.35"
          onClick={onToggleTheme}
          aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
        >
          {theme === "dark" ? <Sun size={18} strokeWidth={2.25} /> : <Moon size={18} strokeWidth={2.25} />}
        </button>
        <div className={`id-card${flipped ? " is-flipped" : ""}`} onDoubleClick={onDoubleClick} onPointerUp={onPointerUp}>
          <div className="id-face id-front" inert={flipped}>
            <div className="hero-eyebrow"></div>
            <h1>
              <span className="visually-hidden">Khaled Al Tamimi</span>
              <Signature />
            </h1>
            <p className="hero-tagline">
              {num("4th year Computer Science student at UNB, specializing in Cybersecurity with a strong interest in Machine Learning.")}
            </p>
            <div className="fact-row">
              <span>Fredericton, NB</span>
              <span>{num("BCS '27, UNB")}</span>
            </div>
          </div>
          <div className="id-face id-back" inert={!flipped}>
            <Barcode text={BADGE_TEXT} />
            <div className="id-back-text">{BADGE_TEXT}</div>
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
  return (
    <span className={`company-logo${job.fill ? " fill" : ""}`} title={job.company}>
      {job.logo && !errored ? (
        <img src={job.logo} alt={job.company} onError={() => setErrored(true)} />
      ) : (
        <span className="company-initials" role="img" aria-label={job.company}>{job.initials}</span>
      )}
    </span>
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

// One card in the projects grid. Collapsed it shows the name, title and
// status; open, it grows in place into a square and shows the rest.
function ProjectCard({ p, open, onToggle }) {
  const headId = `project-${p.id}-head`;
  const bodyId = `project-${p.id}-body`;
  return (
    <div className="project-cell">
      <article
        className={`project-card${open ? " open" : ""}`}
        onClick={(e) => {
          // Let the GitHub link work without also toggling the card.
          if (e.target.closest("a")) return;
          // The header button handles its own clicks (and Enter/Space).
          if (e.target.closest(".project-card-head")) return;
          onToggle();
        }}
      >
        <button
          type="button"
          className="project-card-head"
          id={headId}
          aria-expanded={open}
          aria-controls={bodyId}
          onClick={onToggle}
        >
          <span className="project-name">{num(p.name)}</span>
          <span className="project-full">{num(p.full)}</span>
        </button>
        <div className="project-card-body" id={bodyId} role="region" aria-labelledby={headId} inert={!open}>
          <div className="project-card-body-inner">
            <p className="project-summary">{num(p.summary)}</p>
            <TechTags tech={p.tech} />
            {p.link && (
              <a className="project-link" href={p.link} target="_blank" rel="noopener noreferrer">
                View on GitHub
              </a>
            )}
          </div>
        </div>
      </article>
    </div>
  );
}

function Projects() {
  const [openId, setOpenId] = useState(null);

  const onKeyDown = (e) => {
    if (e.key !== "Escape" || !openId) return;
    e.preventDefault();
    const id = openId;
    setOpenId(null);
    document.getElementById(`project-${id}-head`)?.focus();
  };

  return (
    <section id="projects">
      <h2 className="section-title"><Wall>Projects</Wall></h2>

      <div className="project-grid" onKeyDown={onKeyDown}>
        {PROJECTS.map((p) => (
          <ProjectCard
            key={p.id}
            p={p}
            open={openId === p.id}
            onToggle={() => setOpenId((cur) => (cur === p.id ? null : p.id))}
          />
        ))}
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

// Everything in one row: the main action (Resume), then LinkedIn, GitHub, email and Chess.com.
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
        <a className="icon-link" href={`mailto:${EMAIL}`} aria-label={`Email ${EMAIL}`} title={EMAIL} data-magnetic="0.35">
          <Gmail size={22} />
        </a>
        <a className="icon-link" href={CHESS_URL} target="_blank" rel="noopener noreferrer" aria-label="Chess.com" data-magnetic="0.35">
          <ChessPawn size={24} />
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

// ---- Root ---------------------------------------------------------------

export default function PersonalWebsite() {
  const [theme, setTheme] = useState("dark");
  const contentRef = useRef(null);
  useRubberBand(contentRef);
  useMagnetic();

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
  }, [theme]);

  return (
    <div className="site">
      {/* The page content; this is what stretches on overscroll. */}
      <main className="stretch" ref={contentRef}>
        <Hero theme={theme} onToggleTheme={() => setTheme((t) => (t === "dark" ? "light" : "dark"))} />
        <Work />
        <Projects />
        <Contact />
      </main>
    </div>
  );
}