"use client"

/*
 * Experience as a level map. Each role is a level; opening it earns XP and
 * "unlocks" its highlights as achievements. Every word is always readable:
 * the game only tracks what you've visited.
 */

import { useEffect, useRef, useState, type KeyboardEvent } from "react"
import { ArrowLeft, ArrowRight, GraduationCap, Rabbit, Star, Trophy } from "lucide-react"

type Level = {
  company: string
  role: string
  period: string
  location?: string
  kind: "job" | "training"
  highlights: string[]
}

const LEVELS: Level[] = [
  {
    company: "Duke University",
    role: "Major: Public Policy",
    period: "September 2017",
    kind: "training",
    highlights: [],
  },
  {
    company: "Flower Child Remedies",
    role: "CEO/CTO and Cofounder",
    period: "Aug 2015 - Present",
    location: "Durham, NC",
    kind: "job",
    highlights: [
      "Architect e-commerce web app using Python, Django, AWS, Stripe, and PostgreSQL.",
      "Build algorithms to create customized hair products and reflect pay gap pricing.",
    ],
  },
  {
    company: "Momentum Learning",
    role: "Python Full-Stack Development",
    period: "January 2019",
    kind: "training",
    highlights: [],
  },
  {
    company: "ArchiveSocial",
    role: "Associate Software Engineer",
    period: "July 2019 - October 2020",
    location: "Durham, NC",
    kind: "job",
    highlights: [
      "Wrote, reviewed, and tested backend and frontend code. Deployed code to production for customers including the Obama Administration.",
      "Used Java, MySQL, JavaScript, and APIs for Facebook, Instagram to archive social media records.",
    ],
  },
  {
    company: "Color Of Change",
    role: "Full-Stack Software Engineer",
    period: "April 2022 - December 2024",
    location: "Remote",
    kind: "job",
    highlights: [
      "Architected and developed backend database and REST API for a platform to manage social justice campaigns.",
      "Discovered the cause and code fix for accessibility issues affecting millions of donor emails.",
      "Saved the company over $15,000 in annual website hosting costs within first month.",
      "Built form fields that protect against nested SQL injections and dynamically update source codes.",
    ],
  },
  {
    company: "Favored Paper",
    role: "Founder",
    period: "January 2025 - Present",
    location: "Durham, NC",
    kind: "job",
    highlights: [
      "Design art and content for notebooks, faith planner, wall art, stickers, cards and products for a Christian stationery company.",
      "Manage inventory across Amazon and online marketplaces.",
    ],
  },
  {
    company: "favored.digital",
    role: "Lead Web Developer & Cofounder",
    period: "September 2025 - Present",
    location: "Durham, NC",
    kind: "job",
    highlights: [
      "With over 7 years of experience in software engineering and web development, I specialize in creating digital experiences that not only look exceptional but also drive real business results. My approach combines technical excellence with a deep understanding of each industry I serve.",
    ],
  },
]

const xpFor = (l: Level) => 100 + l.highlights.length * 50
const TOTAL_XP = LEVELS.reduce((s, l) => s + xpFor(l), 0)
const TOTAL_ACH = LEVELS.reduce((s, l) => s + l.highlights.length, 0)

export function ExperienceQuest() {
  const [cur, setCur] = useState(0)
  const [hop, setHop] = useState(0)
  const detail = useRef<HTMLDivElement>(null)

  const go = (i: number) => {
    if (i < 0 || i >= LEVELS.length) return
    setCur(i)
    setHop((h) => h + 1)
  }

  useEffect(() => {
    detail.current?.setAttribute("data-fresh", "1")
    const t = setTimeout(() => detail.current?.removeAttribute("data-fresh"), 700)
    return () => clearTimeout(t)
  }, [cur])

  // Progress follows the current level: stepping back un-clears later levels.
  const seen = LEVELS.map((_, i) => i <= cur)
  const xp = LEVELS.reduce((s, l, i) => s + (seen[i] ? xpFor(l) : 0), 0)
  const ach = LEVELS.reduce((s, l, i) => s + (seen[i] ? l.highlights.length : 0), 0)
  const done = seen.every(Boolean)
  const L = LEVELS[cur]
  const onKey = (e: KeyboardEvent) => {
    if (e.key === "ArrowRight") {
      e.preventDefault()
      go(cur + 1)
    } else if (e.key === "ArrowLeft") {
      e.preventDefault()
      go(cur - 1)
    }
  }

  return (
    <section id="experience" className="xq" aria-labelledby="xq-title">
      <div className="xq-inner">
        <div className="xq-top">
          <h2 id="xq-title" className="xq-title">
            Experience
          </h2>
          <div className="xq-hud" aria-live="polite">
            <div className="xq-stat">
              <span className="xq-stat-label">Level</span>
              <span className="xq-stat-val">
                {cur + 1}/{LEVELS.length}
              </span>
            </div>
            <div className="xq-stat">
              <span className="xq-stat-label">Achievements</span>
              <span className="xq-stat-val">
                {ach}/{TOTAL_ACH}
              </span>
            </div>
            <div className="xq-xp">
              <span className="xq-stat-label">
                XP {xp} / {TOTAL_XP}
              </span>
              <span className="xq-bar">
                <span style={{ transform: `scaleX(${xp / TOTAL_XP})` }} />
              </span>
            </div>
          </div>
        </div>

        <div className="xq-map" onKeyDown={onKey}>
          <div className="xq-track" aria-hidden="true" />
          <div className="xq-player-lane" aria-hidden="true">
            <div className="xq-player-move" style={{ transform: `translateX(${(cur / (LEVELS.length - 1)) * 100}%)` }}>
              <span key={hop} className="xq-player">
                <Rabbit size={26} strokeWidth={2.5} />
              </span>
            </div>
          </div>
          <ol className="xq-nodes">
            {LEVELS.map((l, i) => (
              <li key={l.company}>
                <button
                  type="button"
                  className="xq-node"
                  data-state={i === cur ? "current" : seen[i] ? "seen" : "new"}
                  aria-current={i === cur ? "step" : undefined}
                  aria-label={`Level ${i + 1}: ${l.company}`}
                  onClick={() => go(i)}
                >
                  {l.kind === "training" ? <GraduationCap size={18} strokeWidth={2.5} aria-hidden="true" /> : i + 1}
                </button>
                <span className="xq-node-name">{l.company}</span>
              </li>
            ))}
          </ol>
        </div>

        <div ref={detail} className="xq-card">
          <div className="xq-card-head">
            <div>
              <div className="xq-kind">
                {L.kind === "training" ? "Training level" : `Level ${cur + 1}`} · +{xpFor(L)} XP
              </div>
              <h3 className="xq-company">{L.company}</h3>
              <p className="xq-role">{L.role}</p>
              <p className="xq-meta">
                {L.period}
                {L.location ? ` · ${L.location}` : ""}
              </p>
            </div>
            <div className="xq-nav">
              <button type="button" onClick={() => go(cur - 1)} disabled={cur === 0} aria-label="Previous level">
                <ArrowLeft size={20} strokeWidth={2.5} />
              </button>
              <button type="button" onClick={() => go(cur + 1)} disabled={cur === LEVELS.length - 1} className="xq-next">
                Next level <ArrowRight size={18} strokeWidth={2.5} aria-hidden="true" />
              </button>
            </div>
          </div>
          {L.highlights.length > 0 && (
            <ul className="xq-ach">
              {L.highlights.map((h, i) => (
                <li key={h} style={{ animationDelay: `${120 + i * 110}ms` }}>
                  <span className="xq-ach-badge" aria-hidden="true">
                    <Star size={16} strokeWidth={2.5} />
                  </span>
                  <span>
                    <span className="xq-ach-label">Achievement unlocked</span>
                    {h}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>

        {done && (
          <div className="xq-win" role="status">
            <Trophy size={28} strokeWidth={2.5} aria-hidden="true" />
            <span>Quest complete! Every level cleared. The next one could be your project.</span>
            <a href="#contact">Let&apos;s chat</a>
          </div>
        )}
      </div>
    </section>
  )
}
