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

import { useState, useEffect } from "react";
import { Download, ArrowLeft, ArrowRight, Sun, Moon } from "lucide-react";
import "./PersonalWebsite.css";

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
        <h1>Khaled Al Tamimi</h1>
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

function ProjectCard({ p }) {
  return (
    <div className={`project-row ${p.status === "Complete" ? "status-complete" : "status-progress"}`}>
      <div>
        <div className="project-name">{p.name}</div>
        <div className="project-full">{p.full}</div>
        <span className="project-status" style={{ color: STATUS_COLORS[p.status] || "var(--ink-dim)" }}>
          {p.status}
        </span>
      </div>
      <div>
        <p className="project-summary">{p.summary}</p>
        <div className="tech-tags">
          {p.tech.map((t) => {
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
        {p.link && (
          <a className="project-link" href={p.link} target="_blank" rel="noopener noreferrer">
            View on GitHub
          </a>
        )}
      </div>
    </div>
  );
}

function Projects({ current, phase, onPrev, onNext, onOpenLibrary }) {
  return (
    <section id="projects">
      <div className="section-head">
        <h2>Projects</h2>
      </div>

      <div className={`project-card-wrap ${phase}`}>
        <ProjectCard p={PROJECTS[current]} />
      </div>

      <div className="project-controls">
        <div className="arrow-group">
          <button className="arrow-btn" onClick={onPrev} aria-label="Previous project">
            <ArrowLeft size={20} strokeWidth={2.75} />
          </button>
          <button className="arrow-btn" onClick={onNext} aria-label="Next project">
            <ArrowRight size={20} strokeWidth={2.75} />
          </button>
        </div>
        <button className="library-btn" onClick={onOpenLibrary}>
          Project library
        </button>
      </div>
    </section>
  );
}

function LibraryPage({ onHome }) {
  return (
    <div className="library-page">
      <button className="home-btn" onClick={onHome}>Home</button>
      <h2>Project library</h2>
      <div className="library-list">
        {PROJECTS.map((p) => (
          <div
            className="library-card"
            key={p.id}
            onClick={() => p.link && window.open(p.link, "_blank", "noopener,noreferrer")}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === "Enter" && p.link) window.open(p.link, "_blank", "noopener,noreferrer");
            }}>
            <div>
              <div className="project-name">{p.name}</div>
              <div className="project-full">{p.full}</div>
              <span className="project-status" style={{ color: STATUS_COLORS[p.status] || "var(--ink-dim)" }}>
                {p.status}
              </span>
            </div>
            <div>
              <p className="project-summary">{p.summary}</p>
              <div className="tech-tags">
                {p.tech.map((t) => {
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
              {p.link && <span className="project-link">View on GitHub →</span>}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function Contact() {
  return (
    <section id="contact">
      <div className="section-head">
        <h2>Contact</h2>
      </div>
      <div className="contact-row">
        <a className="icon-link" href={GITHUB_URL} target="_blank" rel="noopener noreferrer" aria-label="GitHub">
          <Github size={22} />
        </a>
        {EMAILS.map((email) => (
          <a className="email-link" href={`mailto:${email}`} key={email}>
            <span className="email-icon" aria-hidden="true">✉</span>
            <span className="email-divider">|</span>
            {email}
          </a>
        ))}
        <a className="icon-link resume-link" href={RESUME_URL} download>
          <Download size={18} />
          <span>Resume</span>
        </a>
      </div>
    </section>
  );
}

// ---- Root ---------------------------------------------------------------

export default function PersonalWebsite() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [page, setPage] = useState("home"); // "home" | "library"
  const [currentProject, setCurrentProject] = useState(0);
  const [cardPhase, setCardPhase] = useState("idle"); // "idle" | "leaving" | "entering"
  const [theme, setTheme] = useState("dark");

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

  const nextProject = () => {
    setCardPhase("leaving");
    setTimeout(() => {
      setCurrentProject((c) => (c + 1) % PROJECTS.length);
      setCardPhase("entering");
      setTimeout(() => setCardPhase("idle"), 20);
    }, 280);
  };

  const prevProject = () => {
    setCardPhase("leaving");
    setTimeout(() => {
      setCurrentProject((c) => (c - 1 + PROJECTS.length) % PROJECTS.length);
      setCardPhase("entering");
      setTimeout(() => setCardPhase("idle"), 20);
    }, 280);
  };

  return (
    <div className="site">
      {page === "library" ? (
        <LibraryPage
          onHome={() => {
            setPage("home");
            window.scrollTo(0, 0);
          }}
        />
      ) : (
        <>
          <nav className={`nav${scrolled ? " scrolled" : ""}`}>
            <div className="nav-links">
              {NAV.map((n) => (
                <button key={n.id} onClick={() => goTo(n.id)}>{n.label}</button>
              ))}
            </div>
            <button
              className="theme-toggle"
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

          <Hero />
          <Work />
          <Projects
            current={currentProject}
            phase={cardPhase}
            onPrev={prevProject}
            onNext={nextProject}
            onOpenLibrary={() => {
              setPage("library");
              window.scrollTo(0, 0);
            }}
          />
          <Contact />

          <footer>Al Tamimi Enterprises</footer>
        </>
      )}
    </div>
  );
}