/**
 * Personal website — Kevin (Khaled)
 * ----------------------------------------------------------------
 * Single-page React component. Sections: Hero / Work / Projects / Contact.
 * Nav buttons smooth-scroll to each section (no routing, no page reload).
 *
 * TO EDIT CONTENT:
 *   - WORK      -> array below, one entry per job
 *   - PROJECTS  -> array below, one entry per project
 *   - Hero name/tagline -> in the <Hero /> component
 *   - Contact emails/links -> in the <Contact /> component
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

// ---- Content -------------------------------------------------------
const NAV = [
  { id: "hero", label: "Me" },
  { id: "work", label: "Work" },
  { id: "projects", label: "Projects" },
  { id: "contact", label: "Contact" },
];

const TECH_COLORS = {
  "Machine Learing": "#0ba160",
  "Python": "#6fa8dc",
  "AES-256-CBC": "#e0a458",
  "SHA-256": "#e0a458",
  "React": "#7fd1d1",
  "RBAC": "#8fbf8f",
  "Session security": "#8fbf8f",
  "Anomaly detection": "#9d8cdb",
  "Time-series forecasting": "#9d8cdb",
  "JavaScript": "#e0c95e",
  "Browser Extension": "#e08a8a",
};

const STATUS_COLORS = {
  "Complete": "#00ff91",
  "In progress": "#a10b0b",
};

const WORK = [
  {
    id: "german-service-center",
    name: "German Service Center",
    role: "Software Engineering Intern",
    dates: "July 2025 - August 2025",
    bullets: [
      "Built an automated invoice estimation workflow with manager approval and auto-email to customers.",
      "Created a part-sourcing algorithm to estimate procurement timelines and find optimal vendors.",
      "Wrote Python scripts for daily database checkups and operational metrics.",
      "Documented system architecture for non-technical stakeholders.",
    ],
  },
  {
    id: "discrete-structures-ta",
    name: "University of New Brunswick",
    role: "Discrete Structures Teaching Assistant",
    dates: "January 2025 - April 2025",
    bullets: [
      "Personally nominated by Professor Connor Wilson to serve as his teaching assistant.",
      "Graded weekly assignments for 40-50 students with a focus on accuracy and consistency.",
      "Delivered feedback efficiently on a weekly turnaround with zero negative feedback from students.",
    ],
  },
];

const PROJECTS = [
  {
    id: "nadtfe",
    name: "NADTFE",
    full: "Network Anomaly Detection & Threat Forecasting Engine",
    status: "Complete",
    summary:
      "A machine learning system for detecting network intrusions and anomalous traffic patterns. Built with scikit-learn, FastAPI, React, Docker, and deployed on AWS EC2 with automated CI/CD pipelines.",
    tech: ["Machine Learing", "Python", "Docker", "AWS"],
    link: "https://github.com/Khaled4262/Network-Anomaly-Detection-and-Threat-Forecasting-Engine",
  },
  {
    id: "githealth",
    name: "GitHealth",
    full: "GitHub-style habit tracker with streaks and a browser extension",
    status: "Complete",
    summary:
      "A GitHub-style contribution graph for daily health habits — click a square to lock in the day, build streaks, and watch a year of consistency take shape. Ships as a web app and a matching Chrome/Edge extension.",
    tech: ["React", "JavaScript", "Browser Extension"],
    link: "https://github.com/Khaled4262/githealth",
  },
  {
    id: "gradevault",
    name: "GradeVault",
    full: "Secure grading platform.",
    status: "Complete",
    summary:
      "A React frontend built around CWE-mapped controls — brute-force lockout, role-based access, and session timeout.",
    tech: ["React", "RBAC", "Session security"],
    link: "https://github.com/Khaled4262/grade-management-app",
  },
  {
    id: "securedropvault",
    name: "SecureDropVault",
    full: "Encrypted file-drop tool",
    status: "Complete",
    summary:
      "A file vault built for an academic project. Every drop is sealed with AES-256-CBC and checked against SHA-256 for tampering, including simulated tamper attacks to test the seals.",
    tech: ["Python", "AES-256-CBC", "SHA-256"],
    link: "https://github.com/Khaled4262/secure-drop-vault",
  },
];

const EMAILS = ["khaledtamimi1995.2@gmail.com", "khaled.altamimi@unb.ca"];
const GITHUB_URL = "https://github.com/Khaled4262";
const RESUME_URL = "/resume.pdf"; // replace with your actual file in /public

// ---- Small building blocks ------------------------------------------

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

// ---- Sections ---------------------------------------------------------

function Hero() {
  return (
    <section className="hero" id="hero">
      <PhotoCircle />
      <div className="hero-info">
        <div className="hero-eyebrow"></div>
        <h1>
          <span className="visually-hidden">Khaled Al Tamimi</span>
          <Signature />
        </h1>
        <p className="hero-tagline">
          4th year Computer Science student at UNB, specializing in Cybersecurity with a strong interest in Machine Learning.
        </p>
        <div className="fact-row">
          <span>Fredericton, NB</span>
          <span>BCS '27, UNB</span>
        </div>
      </div>
    </section>
  );
}

function Work() {
  return (
    <section id="work">
      <div className="section-head">
        <h2>Work</h2>
      </div>
      {WORK.map((w) => (
        <div className="work-row" key={w.id}>
          <div className="work-header">
            <div className="work-name">{w.role}</div>
          </div>
          <div className="role-header-with-date">
            <div className="work-meta">{w.name}</div>
            <div className="work-dates">{w.dates}</div>
          </div>
          {w.bullets && w.bullets.length ? (
            <ul className="work-bullets">
              {w.bullets.map((b, i) => (
                <li key={i}>{b}</li>
              ))}
            </ul>
          ) : (
            <p className="work-placeholder">Add role, dates, and a short description here.</p>
          )}
        </div>
      ))}
    </section>
  );
}

function TechTags({ tech }) {
  return (
    <div className="tech-tags">
      {tech.map((t) => {
        const color = TECH_COLORS[t] || "#9089a1";
        return (
          <span
            className="tech-tag"
            key={t}
            style={{ color, borderColor: `${color}66`, background: `linear-gradient(${color}1a, ${color}1a) var(--bg)` }}
          >
            {t}
          </span>
        );
      })}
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
          <span className="project-name">{p.name}</span>
          <span className="project-full">{p.full}</span>
          <span className="project-status" style={{ color: STATUS_COLORS[p.status] || "var(--ink-dim)" }}>
            {p.status}
          </span>
        </button>
        <div className="project-card-body" id={bodyId} role="region" aria-labelledby={headId} inert={!open}>
          <div className="project-card-body-inner">
            <p className="project-summary">{p.summary}</p>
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
      <div className="section-head">
        <h2>Projects</h2>
      </div>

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
      <span>{state === "hint" ? "Hold to download" : state === "done" ? "Downloading" : children}</span>
      <span id="resume-hold-hint" className="visually-hidden">
        Press and hold to download
      </span>
    </a>
  );
}

// Hick's law: one obvious main action (Resume), one secondary (GitHub),
// and the email addresses as a quieter line underneath.
function Contact() {
  return (
    <section id="contact">
      <div className="section-head">
        <h2>Contact</h2>
      </div>
      <div className="contact-actions">
        <HoldToDownload href={RESUME_URL}>Resume</HoldToDownload>
        <a
          className="icon-link"
          href={GITHUB_URL}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="GitHub"
          data-magnetic="0.35"
        >
          <Github size={22} />
        </a>
      </div>
      <div className="contact-emails">
        {EMAILS.map((email) => (
          <a className="email-link" href={`mailto:${email}`} key={email}>
            <span className="email-icon" aria-hidden="true">✉</span>
            {email}
          </a>
        ))}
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
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [theme, setTheme] = useState("dark");
  const contentRef = useRef(null);
  useRubberBand(contentRef);
  useMagnetic();

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
  }, [theme]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const goTo = (id) => {
    setMenuOpen(false);
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <div className="site">
      <nav className={`nav${scrolled ? " scrolled" : ""}`}>
        <div className="nav-links">
          {NAV.map((n) => (
            <button key={n.id} onClick={() => goTo(n.id)} data-magnetic="0.25">{n.label}</button>
          ))}
        </div>
        <button
          className="theme-toggle"
          data-magnetic="0.35"
          onClick={() => setTheme((t) => (t === "dark" ? "light" : "dark"))}
          aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
        >
          {theme === "dark" ? <Sun size={18} strokeWidth={2.25} /> : <Moon size={18} strokeWidth={2.25} />}
        </button>
        <button className="nav-toggle" onClick={() => setMenuOpen((v) => !v)} aria-label="Toggle menu">
          ☰
        </button>
      </nav>
      {menuOpen && (
        <div className="nav-mobile">
          {NAV.map((n) => (
            <button key={n.id} onClick={() => goTo(n.id)}>{n.label}</button>
          ))}
        </div>
      )}

      {/* Everything below the nav; this is what stretches on overscroll. */}
      <main className="stretch" ref={contentRef}>
        <Hero />
        <Work />
        <Projects />
        <Contact />

        <footer>Al Tamimi Enterprises</footer>
      </main>
    </div>
  );
}