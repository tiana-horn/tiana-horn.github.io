"use client"

/*
 * Riso hero, lilac edition.
 * Two-colour risograph print on lilac-tinted paper: a violet plate (--ac) and a
 * soft lilac plate (--lilac), with tangerine (--ac2) as the spark.
 * Moving moment: the plates slide into register on load, then drift apart with
 * cursor speed and spring back. Off under prefers-reduced-motion and on touch.
 */

import { useCallback, useEffect, useRef, type MouseEvent, type PointerEvent } from "react"

const NAV: { label: string; href: string; win?: string }[] = [
  { label: "About", href: "#desktop" },
  { label: "Experience", href: "#experience" },
  { label: "Contact", href: "#contact" },
]

export function openWindow(id: string) {
  window.dispatchEvent(new CustomEvent("open-window", { detail: id }))
}

function onNav(win?: string) {
  return (e: MouseEvent) => {
    if (!win) return
    e.preventDefault()
    openWindow(win)
  }
}

export function RisoHero() {
  const root = useRef<HTMLElement>(null)
  const m = useRef({
    reduced: false,
    p: { x: 0, y: 0 },
    v: { x: 0, y: 0 },
    t: { x: 0, y: 0 },
    last: null as null | { x: number; y: number },
    raf: 0,
  })

  const apply = useCallback(() => {
    const el = root.current
    if (!el) return
    el.style.setProperty("--ox", m.current.p.x.toFixed(2) + "px")
    el.style.setProperty("--oy", m.current.p.y.toFixed(2) + "px")
  }, [])

  const step = useCallback(() => {
    const s = m.current
    const { p, v, t } = s
    t.x *= 0.9
    t.y *= 0.9
    v.x = (v.x + (t.x - p.x) * 0.09) * 0.8
    v.y = (v.y + (t.y - p.y) * 0.09) * 0.8
    p.x += v.x
    p.y += v.y
    const busy = Math.abs(p.x) + Math.abs(p.y) + Math.abs(v.x) + Math.abs(v.y) + Math.abs(t.x) + Math.abs(t.y) > 0.08
    if (!busy) {
      p.x = 0
      p.y = 0
    }
    apply()
    s.raf = busy ? requestAnimationFrame(step) : 0
  }, [apply])

  const kick = useCallback(() => {
    if (!m.current.raf) m.current.raf = requestAnimationFrame(step)
  }, [step])

  useEffect(() => {
    const s = m.current
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)")
    const sync = () => {
      s.reduced = mq.matches
    }
    sync()
    mq.addEventListener("change", sync)
    if (!s.reduced) {
      s.p = { x: -70, y: 34 }
      apply()
      kick()
    }
    return () => {
      mq.removeEventListener("change", sync)
      cancelAnimationFrame(s.raf)
    }
  }, [apply, kick])

  const onMove = (e: PointerEvent) => {
    const s = m.current
    if (s.reduced || e.pointerType === "touch") return
    const q = s.last
    s.last = { x: e.clientX, y: e.clientY }
    if (!q) return
    s.t.x = Math.max(-34, Math.min(34, s.t.x + (e.clientX - q.x) * 0.35))
    s.t.y = Math.max(-34, Math.min(34, s.t.y + (e.clientY - q.y) * 0.35))
    kick()
  }

  return (
    <section ref={root} className="ri" onPointerMove={onMove} aria-label="Introduction">
      <div className="ri-dots" aria-hidden="true" />

      <header className="ri-head">
        <a href="#top" className="ri-mark">
          tiana horn
        </a>
        <nav aria-label="Sections" className="ri-nav">
          {NAV.map((n) => (
            <a key={n.label} href={n.href} onClick={onNav(n.win)} className={n.label === "Contact" ? "ri-nav-hot" : undefined}>
              {n.label}
            </a>
          ))}
        </nav>
      </header>

      <div className="ri-grid">
        <div className="ri-copy">
          <h1 className="ri-h1">
            <span aria-hidden="true" className="ri-t ri-h1-back">
              Hey, I&apos;m
              <br />
              Tiana.
            </span>
            <span className="ri-o ri-h1-front">
              Hey, I&apos;m
              <br />
              Tiana.
            </span>
          </h1>
          <p className="ri-kicker">Software Engineer, AI Architect, Serial Entrepreneur</p>
          <p className="ri-bio">
            I&apos;m a Duke alum &amp; bunny mom who loves creating things! From websites, to content,
            businesses, agentic pipelines, and more. I would love to hear more about what you&apos;re
            working on and how I can help.
          </p>
          <div className="ri-ctas">
            <a href="#contact" className="ri-btn ri-btn-solid">
              Let&apos;s chat
            </a>
            <a href="#desktop" onClick={onNav("projects")} className="ri-btn ri-btn-line">
              See my work
            </a>
          </div>
        </div>

        <div className="ri-art">
          <div className="ri-t ri-circle" aria-hidden="true" />
          <div className="ri-o ri-ring" aria-hidden="true" />
          <div className="ri-photo">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/headshot.jpg" alt="Tiana Horn smiling, in a grey dress" />
            <div className="ri-halftone" aria-hidden="true" />
          </div>
        </div>
      </div>
    </section>
  )
}
