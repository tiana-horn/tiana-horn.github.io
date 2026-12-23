"use client"

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from "react"
import Image from "next/image"
import Link from "next/link"
import {
  BookOpen,
  FolderOpen,
  Music,
  Newspaper,
  Plane,
  Quote,
  Rabbit,
  Shuffle,
} from "lucide-react"
import { SCRIPTURES } from "@/lib/scriptures"

/* ---------------- data ---------------- */

type ThemeKey = "lilac" | "midnight" | "garden"

const THEME_LABELS: { key: ThemeKey; label: string; dot: string }[] = [
  { key: "lilac", label: "Lilac", dot: "#c8aee9" },
  { key: "midnight", label: "Midnight", dot: "#4a3470" },
  { key: "garden", label: "Garden", dot: "#5d7a45" },
]

type WindowId = "projects" | "facts" | "scripture" | "words" | "press"

type IconDef = {
  id: WindowId
  label: string
  Icon: typeof FolderOpen
  color: string
  shape: string
  href?: string
}

const ICONS: IconDef[] = [
  { id: "projects", label: "Projects", Icon: FolderOpen, color: "var(--ac)", shape: "50%" },
  { id: "press", label: "Press", Icon: Newspaper, color: "var(--ac2)", shape: "40% 60% 55% 45%" },
  { id: "facts", label: "Fun facts", Icon: Rabbit, color: "var(--ac)", shape: "18px" },
  { id: "scripture", label: "Scripture", Icon: BookOpen, color: "var(--ac2)", shape: "60% 40% 45% 55%" },
  { id: "words", label: "Kind words", Icon: Quote, color: "var(--ac)", shape: "18px" },
]

const PROJECTS = [
  {
    title: "Favored Digital",
    tag: "Websites & AI automation",
    href: "https://www.favored.digital",
    img: "/work/favored-digital.jpg",
    pos: "32% top", // keep the whole word "Favored" in frame
  },
  {
    title: "Favored Events",
    tag: "Event decor & styling",
    href: "https://www.favored-events.com",
    img: "/work/favored-events.jpg",
  },
  { title: "Favored Paper", tag: "Christian stationery" },
]

const FACTS = [
  { Icon: Rabbit, text: "I have a pet rabbit" },
  { Icon: Plane, text: "I love to travel" },
  {
    Icon: Music,
    text: "I play the harp",
    link: { label: "Book me for your next event", href: "https://www.gigsalad.com/tiana_marie_durham" },
  },
]

const PRESS = [
  {
    name: "US News & World Report",
    href: "https://www.usnews.com/education/best-colleges/articles/2017-09-25/north-carolina-college-road-trip-duke-university",
  },
  {
    name: "Duke Chronicle",
    href: "https://www.dukechronicle.com/article/2016/03/new-bsa-president-horn-looks-to-unite-campus-minority-groups",
  },
  {
    name: "The Triangle Tribune",
    href: "https://now.dirxion.com/Triangle_Tribune/library/Triangle_Tribune_02_25_2018.pdf#page=2&zoom=80",
  },
  {
    name: "WRAL TechWire",
    href: "https://today.duke.edu/2016/10/quad-dedication-brings-julian-abele-out-shadows",
  },
]

const QUOTES = [
  {
    text: "In my time working with her, I was consistently impressed with her rigorous attention to detail, careful curiosity and her solutions-oriented mindset. ",
    who: "Jamie Garza",
    role: "Fmr. Director Data & Analytics, Color of Change",
    source: "LinkedIn 2025",
  },
  {
    text: "[Gambardella] attributed Horn's success to her hard work and 'go-getter' mentality.",
    who: "Dylan Gambardella",
    role: "Founder Next-Gen Summit",
    source: "Duke Chronicle 2016",
  },
  {
    text: "Horn has high academic and professional ambitions.",
    who: "Alexandra Pannoni",
    role: "USNews & World Report Staff Writer",
    source: "USNews & World Report 2017 article",
  },
  {
    text: "She doesn't let problems stop her from making progress.",
    who: "Howie Rhee",
    role: "Fmr. Duke Innovation & Entrepreneurship Managing Director",
    source: "Duke Chronicle 2016",
  },
]

type WinState = { x: number; y: number; z: number; open: boolean }

const WINDOW_ORDER: WindowId[] = ["projects", "facts", "scripture", "words", "press"]

const WIDTH: Record<WindowId, number> = {
  projects: 600,
  facts: 340,
  scripture: 340,
  words: 290,
  press: 420,
}

/*
 * Default layout, worked out from the viewport so the big "Tiana Horn"
 * wordmark (bottom-right) stays clear where there's room.
 * Projects, Scripture and Kind words open on load; the rest start closed.
 */
function makeLayout(vw: number, vh: number): Record<WindowId, WinState> {
  const fs = Math.min(210, Math.max(90, vw * 0.13))
  const markX = vw - vw * 0.04 - 2.15 * fs
  // Second column starts just right of Projects (x 130).
  const col2 = Math.max(130 + WIDTH.projects + 20, Math.min(780, markX - 356))
  // Kind words sits right of Scripture when there's room; otherwise it tucks into
  // the empty bottom-right corner of Projects so the verse stays readable.
  const besideX = Math.max(col2 + WIDTH.scripture + 12, vw - WIDTH.words - 28)
  const wordsBeside = besideX + WIDTH.words <= vw - 8
  const words = wordsBeside
    ? { x: besideX, y: 76 }
    : { x: 130 + WIDTH.projects - WIDTH.words - 28, y: 400 }
  const l: Record<WindowId, WinState> = {
    projects: { x: 130, y: 64, z: 10, open: true },
    scripture: { x: col2, y: 64, z: 11, open: true },
    words: { ...words, z: 12, open: true },
    facts: { x: col2, y: 360, z: 13, open: false },
    press: { x: col2 - 60, y: 120, z: 14, open: false },
  }
  return l
}

const washed: CSSProperties = {
  filter: "saturate(.6) contrast(.85) brightness(1.1) opacity(.94)",
}

/* ---------------- responsive hooks ---------------- */

function useIsMobile() {
  const [mobile, setMobile] = useState(false)
  useEffect(() => {
    const mql = window.matchMedia("(max-width: 899px)")
    const onChange = () => setMobile(mql.matches)
    onChange()
    mql.addEventListener("change", onChange)
    return () => mql.removeEventListener("change", onChange)
  }, [])
  return mobile
}

function usePrefersReducedMotion() {
  const [reduced, setReduced] = useState(false)
  useEffect(() => {
    const mql = window.matchMedia("(prefers-reduced-motion: reduce)")
    const onChange = () => setReduced(mql.matches)
    onChange()
    mql.addEventListener("change", onChange)
    return () => mql.removeEventListener("change", onChange)
  }, [])
  return reduced
}

/* ---------------- section content ---------------- */

function ProjectsContent() {
  return (
    <div style={{ padding: 20, display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: 16 }}>
      {PROJECTS.map((p) => {
        const thumb = p.img ? (
          <Image
            src={p.img}
            alt={`${p.title} website homepage`}
            width={900}
            height={484}
            draggable={false}
            style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: p.pos ?? "top left" }}
          />
        ) : (
          <div className="sd-construction">
            <span>Under construction</span>
          </div>
        )
        const body = (
          <>
            <div style={{ aspectRatio: "4 / 3", borderRadius: 14, overflow: "hidden", background: "var(--sf)" }}>
              {thumb}
            </div>
            <div style={{ fontWeight: 700, display: "flex", justifyContent: "space-between", gap: 6 }}>
              {p.title}
              {p.href && <span aria-hidden="true">↗</span>}
            </div>
            <div
              style={{
                alignSelf: "flex-start",
                fontSize: 12,
                fontWeight: 700,
                background: "var(--acsoft)",
                color: "var(--ink)",
                padding: "2px 10px",
                borderRadius: 999,
              }}
            >
              {p.tag}
            </div>
          </>
        )
        const tile: CSSProperties = {
          display: "flex",
          flexDirection: "column",
          gap: 8,
          padding: 8,
          borderRadius: 20,
          color: "var(--ink)",
          transition: "background-color .2s, transform .25s",
        }
        return p.href ? (
          <a key={p.title} href={p.href} target="_blank" rel="noopener noreferrer" className="sd-work-tile" style={tile}>
            {body}
          </a>
        ) : (
          <div key={p.title} style={tile}>
            {body}
          </div>
        )
      })}
    </div>
  )
}

function FactsContent() {
  return (
    <ol style={{ listStyle: "none", margin: 0, padding: 18, display: "flex", flexDirection: "column", gap: 6 }}>
      {FACTS.map((f, i) => (
        <li
          key={f.text}
          style={{
            display: "grid",
            gridTemplateColumns: "40px 1fr",
            gap: 12,
            alignItems: "center",
            padding: 10,
            borderRadius: 18,
            background: i % 2 ? "transparent" : "var(--acsoft)",
          }}
        >
          <span
            style={{
              width: 40,
              height: 40,
              borderRadius: "50%",
              background: "var(--ac)",
              color: "var(--onac)",
              display: "grid",
              placeItems: "center",
            }}
          >
            <f.Icon size={20} strokeWidth={2.5} aria-hidden="true" />
          </span>
          <span>
            <span style={{ display: "block", fontWeight: 700 }}>
              {i + 1}. {f.text}
            </span>
            {f.link && (
              <a
                href={f.link.href}
                target="_blank"
                rel="noopener noreferrer"
                style={{ fontSize: 14, color: "var(--ac)", textDecoration: "underline", textUnderlineOffset: 3 }}
              >
                {f.link.label} ↗
              </a>
            )}
          </span>
        </li>
      ))}
    </ol>
  )
}

function ScriptureContent({ index, next }: { index: number; next: () => void }) {
  const s = SCRIPTURES[index]
  return (
    <div style={{ padding: "22px 24px 20px", display: "flex", flexDirection: "column", gap: 14 }}>
      <blockquote key={index} className="sd-verse" style={{ margin: 0 }}>
        <p style={{ margin: 0, fontFamily: "var(--font-bebas)", fontSize: 26, lineHeight: 1.1 }}>
          &ldquo;{s.text}&rdquo;
        </p>
        <footer style={{ marginTop: 8, fontWeight: 700, color: "var(--ac)" }}>
          {s.ref} <span style={{ fontWeight: 400, color: "var(--mut)", fontSize: 13 }}>· KJV</span>
        </footer>
      </blockquote>
      <button onClick={next} style={{ ...pillBtn("var(--ink)", "var(--bg)"), alignSelf: "flex-start", display: "flex", gap: 8, alignItems: "center" }}>
        <Shuffle size={16} strokeWidth={2.5} aria-hidden="true" />
        Another verse
      </button>
    </div>
  )
}

function WordsContent({ quoteIndex, next }: { quoteIndex: number; next: () => void }) {
  const q = QUOTES[quoteIndex]
  return (
    <div style={{ padding: "12px 22px 22px", display: "flex", flexDirection: "column", gap: 14 }}>
      <div style={{ fontFamily: "var(--font-bebas)", fontSize: 21, lineHeight: 1.2 }}>&ldquo;{q.text}&rdquo;</div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 10 }}>
        <span style={{ fontWeight: 700, fontSize: 13 }}>
          {q.who}
          <br />
          <span style={{ fontWeight: 400, color: "var(--mut)" }}>{q.role}</span>
          <br />
          <span style={{ fontWeight: 400, color: "var(--mut)" }}>{q.source}</span>
        </span>
        <button
          onClick={next}
          style={{
            flex: "none",
            border: 0,
            background: "var(--ink)",
            color: "var(--bg)",
            font: "700 13px var(--font-body), system-ui, sans-serif",
            padding: "8px 14px",
            borderRadius: 999,
          }}
        >
          Next →
        </button>
      </div>
    </div>
  )
}

function PressContent() {
  return (
    <ul style={{ listStyle: "none", margin: 0, padding: 18, display: "flex", flexDirection: "column", gap: 6 }}>
      {PRESS.map((p) => (
        <li key={p.name}>
          <a
            href={p.href}
            target="_blank"
            rel="noopener noreferrer"
            className="sd-press"
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              gap: 12,
              padding: "12px 16px",
              borderRadius: 16,
              background: "var(--acsoft)",
              color: "var(--ink)",
              fontWeight: 700,
            }}
          >
            <span style={{ fontFamily: "var(--font-bebas)", fontWeight: 400, fontSize: 24, lineHeight: 1 }}>{p.name}</span>
            <span aria-hidden="true">↗</span>
          </a>
        </li>
      ))}
    </ul>
  )
}

/* ---------------- small style helpers ---------------- */

function pillBtn(bg: string, fg: string): CSSProperties {
  return {
    border: 0,
    background: bg,
    color: fg,
    font: "700 15px var(--font-body), system-ui, sans-serif",
    padding: "12px 22px",
    borderRadius: 999,
  }
}

/* ---------------- window chrome ---------------- */

function WindowFrame({
  title,
  win,
  width,
  sticky,
  onClose,
  onFocus,
  onDragStart,
  children,
}: {
  title: string
  win: WinState
  width: number
  sticky?: boolean
  onClose: () => void
  onFocus: () => void
  onDragStart: (e: ReactPointerEvent) => void
  children: ReactNode
}) {
  const close = (e: React.MouseEvent) => {
    e.stopPropagation()
    onClose()
  }

  if (sticky) {
    return (
      <div
        onPointerDown={onFocus}
        style={{
          position: "absolute",
          left: win.x,
          top: win.y,
          zIndex: win.z,
          width,
          background: "var(--acsoft)",
          borderRadius: "var(--r)",
          boxShadow: "0 12px 32px rgba(36,26,49,.22)",
          transform: "rotate(3deg)",
          transition: "background-color .6s, border-radius .6s",
        }}
      >
        <div
          onPointerDown={onDragStart}
          style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "14px 18px 0", cursor: "grab" }}
        >
          <span style={{ fontWeight: 700, fontSize: 13, color: "var(--mut)" }}>{title}</span>
          <button
            onPointerDown={(e) => e.stopPropagation()}
            onClick={close}
            aria-label={`Close ${title}`}
            style={{ border: 0, background: "transparent", font: "700 18px var(--font-body), sans-serif", color: "var(--mut)" }}
          >
            ×
          </button>
        </div>
        {children}
      </div>
    )
  }

  return (
    <div
      onPointerDown={onFocus}
      style={{
        position: "absolute",
        left: win.x,
        top: win.y,
        zIndex: win.z,
        width,
        background: "var(--card)",
        borderRadius: "var(--r)",
        boxShadow: "0 12px 32px rgba(36,26,49,.22)",
        overflow: "hidden",
        transition: "background-color .6s, border-radius .6s",
      }}
    >
      <div
        onPointerDown={onDragStart}
        style={{ display: "flex", alignItems: "center", gap: 8, padding: "12px 16px", cursor: "grab", background: "var(--sf)", transition: "background-color .6s" }}
      >
        <button
          onPointerDown={(e) => e.stopPropagation()}
          onClick={close}
          aria-label={`Close ${title}`}
          style={{ width: 14, height: 14, borderRadius: "50%", border: 0, padding: 0, background: "var(--ac)" }}
        />
        <span style={{ width: 14, height: 14, borderRadius: "50%", background: "var(--ac2)" }} />
        <span style={{ flex: 1, textAlign: "center", fontWeight: 700, fontSize: 13, color: "var(--mut)" }}>{title}</span>
        <span style={{ width: 36 }} />
      </div>
      {children}
    </div>
  )
}

/* ---------------- main component ---------------- */

export function StudioDesktop() {
  const rootRef = useRef<HTMLDivElement>(null)
  const isMobile = useIsMobile()
  const reduced = usePrefersReducedMotion()

  const [theme, setTheme] = useState<ThemeKey>("lilac")
  const [windows, setWindows] = useState<Record<WindowId, WinState>>(() => makeLayout(1440, 900))
  const topZ = useRef(20)
  const [quoteIndex, setQuoteIndex] = useState(0)
  const [verse, setVerse] = useState(0)
  const [clock, setClock] = useState("")

  const dragging = useRef<{ id: WindowId; ox: number; oy: number } | null>(null)

  const freshLayout = useCallback(() => {
    const el = rootRef.current
    return makeLayout(el?.clientWidth || window.innerWidth, el?.clientHeight || window.innerHeight)
  }, [])

  // layout for this screen, a random first verse, saved theme
  useEffect(() => {
    setWindows(freshLayout())
    setVerse(Math.floor(Math.random() * SCRIPTURES.length))
    const saved = localStorage.getItem("tiana-theme") as ThemeKey | null
    if (saved && ["lilac", "midnight", "garden"].includes(saved)) setTheme(saved)
  }, [freshLayout, isMobile])

  const pickTheme = useCallback((key: ThemeKey) => {
    setTheme(key)
    localStorage.setItem("tiana-theme", key)
  }, [])

  useEffect(() => {
    const tick = () => setClock(new Date().toLocaleTimeString([], { hour: "numeric", minute: "2-digit" }))
    tick()
    const id = setInterval(tick, 20000)
    return () => clearInterval(id)
  }, [])

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      if (!dragging.current || !rootRef.current) return
      const { id, ox, oy } = dragging.current
      const r = rootRef.current.getBoundingClientRect()
      const x = Math.max(-200, e.clientX - r.left - ox)
      const y = Math.max(44, e.clientY - r.top - oy)
      setWindows((w) => ({ ...w, [id]: { ...w[id], x, y } }))
    }
    const onUp = () => {
      dragging.current = null
    }
    window.addEventListener("pointermove", onMove)
    window.addEventListener("pointerup", onUp)
    return () => {
      window.removeEventListener("pointermove", onMove)
      window.removeEventListener("pointerup", onUp)
    }
  }, [])

  const raise = useCallback((id: WindowId, patch: Partial<WinState> = {}) => {
    const nextZ = topZ.current + 1
    topZ.current = nextZ
    setWindows((w) => ({ ...w, [id]: { ...w[id], ...patch, z: nextZ } }))
  }, [])

  const openWindow = useCallback((id: WindowId) => raise(id, { open: true }), [raise])
  const focusWindow = useCallback(
    (id: WindowId) => {
      if (windows[id].z !== topZ.current) raise(id)
    },
    [windows, raise],
  )
  const closeWindow = useCallback((id: WindowId) => setWindows((w) => ({ ...w, [id]: { ...w[id], open: false } })), [])

  const startDrag = useCallback(
    (id: WindowId) => (e: ReactPointerEvent) => {
      if ((e.target as HTMLElement).tagName === "BUTTON" || !rootRef.current) return
      const r = rootRef.current.getBoundingClientRect()
      dragging.current = { id, ox: e.clientX - r.left - windows[id].x, oy: e.clientY - r.top - windows[id].y }
    },
    [windows],
  )

  const tidyUp = useCallback(() => {
    setWindows(freshLayout())
    topZ.current = 20
  }, [freshLayout])

  const nextQuote = useCallback(() => setQuoteIndex((q) => (q + 1) % QUOTES.length), [])
  const nextVerse = useCallback(
    () =>
      setVerse((v) => {
        let n = v
        while (n === v) n = Math.floor(Math.random() * SCRIPTURES.length)
        return n
      }),
    [],
  )

  // The hero above dispatches "open-window" from its nav and buttons.
  useEffect(() => {
    const onOpen = (e: Event) => {
      const id = (e as CustomEvent<string>).detail as WindowId
      if (!WINDOW_ORDER.includes(id)) return
      const behavior: ScrollBehavior = reduced ? "auto" : "smooth"
      if (isMobile) {
        document.getElementById(`m-${id}`)?.scrollIntoView({ behavior })
        return
      }
      openWindow(id)
      rootRef.current?.scrollIntoView({ behavior })
    }
    window.addEventListener("open-window", onOpen)
    return () => window.removeEventListener("open-window", onOpen)
  }, [isMobile, reduced, openWindow])

  const onMove = useCallback(
    (e: React.MouseEvent) => {
      if (reduced) return
      const el = rootRef.current
      if (!el) return
      const r = el.getBoundingClientRect()
      el.style.setProperty("--cx", e.clientX - r.left + "px")
      el.style.setProperty("--cy", e.clientY - r.top + "px")
      el.style.setProperty("--mx", (((e.clientX - r.left) / r.width - 0.5) * 2).toFixed(3))
      el.style.setProperty("--my", (((e.clientY - r.top) / r.height - 0.5) * 2).toFixed(3))
    },
    [reduced],
  )

  const contentFor = (id: WindowId): ReactNode => {
    switch (id) {
      case "projects":
        return <ProjectsContent />
      case "facts":
        return <FactsContent />
      case "scripture":
        return <ScriptureContent index={verse} next={nextVerse} />
      case "words":
        return <WordsContent quoteIndex={quoteIndex} next={nextQuote} />
      case "press":
        return <PressContent />
    }
  }

  const titleFor: Record<WindowId, string> = {
    projects: "My current projects",
    facts: "Fun facts",
    scripture: "Scripture for today",
    words: `Kind words · ${quoteIndex + 1}/${QUOTES.length}`,
    press: "Press features and mentions",
  }

  if (isMobile) {
    return <MobileStack contentFor={contentFor} titleFor={titleFor} theme={theme} pickTheme={pickTheme} />
  }

  return (
    <div
      ref={rootRef}
      onMouseMove={onMove}
      className={`theme-${theme}`}
      style={
        {
          "--cx": "60vw",
          "--cy": "50vh",
          "--mx": 0,
          "--my": 0,
          position: "relative",
          width: "100%",
          height: "100vh",
          minHeight: 720,
          overflow: "hidden",
          background: "var(--bg)",
          color: "var(--ink)",
          fontFamily: "var(--font-body), system-ui, sans-serif",
          fontSize: 15,
          lineHeight: 1.5,
          transition: "background-color .6s, color .6s",
          userSelect: "none",
        } as CSSProperties
      }
    >
      {/* wallpaper */}
      <div
        style={{
          position: "absolute",
          width: 640,
          height: 640,
          borderRadius: "50%",
          left: "calc(var(--cx) - 320px)",
          top: "calc(var(--cy) - 320px)",
          background: "radial-gradient(circle,var(--acsoft),transparent 65%)",
          transition: "left .9s cubic-bezier(.2,.8,.2,1), top .9s cubic-bezier(.2,.8,.2,1)",
          pointerEvents: "none",
        }}
      />
      <div
        style={{
          position: "absolute",
          right: -120,
          top: -80,
          width: 520,
          height: 520,
          borderRadius: "50%",
          background: "var(--lilac)",
          transform: "translate(calc(var(--mx) * -30px),calc(var(--my) * -30px))",
          transition: "transform .6s, background-color .6s",
          pointerEvents: "none",
        }}
      />
      <div
        style={{
          position: "absolute",
          left: "34%",
          bottom: -160,
          width: 380,
          height: 380,
          borderRadius: "50%",
          background: "var(--ac2)",
          opacity: 0.85,
          transform: "translate(calc(var(--mx) * 40px),calc(var(--my) * 40px))",
          transition: "transform .7s, background-color .6s",
          pointerEvents: "none",
        }}
      />
      <div
        style={{
          position: "absolute",
          right: "4vw",
          bottom: 92,
          fontFamily: "var(--font-bebas)",
          fontSize: "clamp(90px,13vw,210px)",
          lineHeight: 0.85,
          color: "var(--ac)",
          textAlign: "right",
          transform: "translate(calc(var(--mx) * 16px),calc(var(--my) * 10px))",
          transition: "transform .6s, color .6s",
          pointerEvents: "none",
        }}
      >
        Tiana
        <br />
        Horn
      </div>

      {/* menu bar */}
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          height: 44,
          zIndex: 1000,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "0 16px 0 20px",
          background: "color-mix(in srgb,var(--card) 80%,transparent)",
          backdropFilter: "blur(14px)",
          fontWeight: 600,
          fontSize: 14,
          transition: "background-color .6s",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 22 }}>
          <span style={{ fontFamily: "var(--font-bebas)", fontSize: 20, fontWeight: 400 }}>tiana horn</span>
          <span style={{ color: "var(--mut)" }}>This is an interactive website!</span>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
          <span style={{ color: "var(--mut)", marginRight: 4 }}>Restyle</span>
          {THEME_LABELS.map((t) => (
            <button
              key={t.key}
              onClick={() => pickTheme(t.key)}
              aria-pressed={t.key === theme}
              style={{
                border: 0,
                display: "flex",
                alignItems: "center",
                gap: 7,
                font: "700 13px var(--font-body), system-ui, sans-serif",
                padding: "5px 12px",
                borderRadius: 999,
                background: t.key === theme ? "var(--ink)" : "transparent",
                color: t.key === theme ? "var(--bg)" : "var(--ink)",
              }}
            >
              <span style={{ width: 10, height: 10, borderRadius: "50%", background: t.dot }} />
              {t.label}
            </button>
          ))}
          <button
            onClick={tidyUp}
            className="sd-tidy"
            style={{
              border: 0,
              font: "700 13px var(--font-body), system-ui, sans-serif",
              padding: "5px 12px",
              borderRadius: 999,
              background: "transparent",
              color: "var(--ink)",
              marginLeft: 8,
            }}
          >
            Tidy up
          </button>
          <span style={{ marginLeft: 10, fontFamily: "var(--font-mono)", fontSize: 13 }}>{clock}</span>
        </div>
      </div>

      {/* desktop icons */}
      <div style={{ position: "absolute", top: 60, left: 16, zIndex: 5, display: "flex", flexDirection: "column", gap: 6 }}>
        {ICONS.map((ic) => (
          <IconButton key={ic.id} ic={ic} variant="desktop" onOpen={openWindow} />
        ))}
      </div>

      {/* windows */}
      {WINDOW_ORDER.map((id) =>
        windows[id].open ? (
          <WindowFrame
            key={id}
            title={titleFor[id]}
            win={windows[id]}
            width={WIDTH[id]}
            sticky={id === "words"}
            onClose={() => closeWindow(id)}
            onFocus={() => focusWindow(id)}
            onDragStart={startDrag(id)}
          >
            {contentFor(id)}
          </WindowFrame>
        ) : null,
      )}

      {/* dock */}
      <div
        style={{
          position: "absolute",
          bottom: 16,
          left: "50%",
          transform: "translateX(-50%)",
          zIndex: 1000,
          display: "flex",
          gap: 6,
          padding: 8,
          borderRadius: 999,
          background: "color-mix(in srgb,var(--card) 82%,transparent)",
          backdropFilter: "blur(14px)",
          boxShadow: "0 12px 32px rgba(36,26,49,.2)",
          transition: "background-color .6s",
        }}
      >
        {ICONS.map((ic) => (
          <IconButton
            key={ic.id}
            ic={ic}
            variant="dock"
            onOpen={openWindow}
            openDot={!ic.href && windows[ic.id as WindowId]?.open ? 0.7 : 0}
          />
        ))}
      </div>
    </div>
  )
}

/* ---------------- icon button ---------------- */

function IconButton({
  ic,
  variant,
  onOpen,
  openDot = 0,
}: {
  ic: IconDef
  variant: "desktop" | "dock"
  onOpen: (id: WindowId) => void
  openDot?: number
}) {
  const Icon = ic.Icon
  const desktop = variant === "desktop"
  const inner = desktop ? (
    <>
      <span
        style={{
          width: 46,
          height: 46,
          borderRadius: ic.shape,
          background: ic.color,
          display: "grid",
          placeItems: "center",
          color: "var(--card)",
          boxShadow: "0 3px 10px rgba(36,26,49,.16)",
          transition: "background-color .6s",
        }}
      >
        <Icon size={22} strokeWidth={2.75} aria-hidden="true" />
      </span>
      {ic.label}
    </>
  ) : (
    <>
      <Icon size={22} strokeWidth={2.75} aria-hidden="true" />
      <span
        style={{
          position: "absolute",
          left: "50%",
          bottom: -6,
          width: 5,
          height: 5,
          marginLeft: -2.5,
          borderRadius: "50%",
          background: "var(--ink)",
          opacity: openDot,
        }}
      />
    </>
  )

  const style: CSSProperties = desktop
    ? {
        border: 0,
        background: "transparent",
        width: 88,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: 4,
        font: "700 12px var(--font-body), system-ui, sans-serif",
        color: "var(--ink)",
        padding: 4,
        borderRadius: 16,
      }
    : {
        position: "relative",
        border: 0,
        width: 46,
        height: 46,
        borderRadius: ic.shape,
        background: ic.color,
        color: "var(--card)",
        display: "grid",
        placeItems: "center",
        transition: "transform .25s cubic-bezier(.2,1.5,.4,1), background-color .6s",
      }
  const className = desktop ? "sd-desktop-icon" : "sd-dock-icon"
  const extra = desktop ? {} : { title: ic.label, "aria-label": ic.label }

  if (ic.href?.startsWith("/")) {
    return (
      <Link href={ic.href} className={className} style={style} {...extra}>
        {inner}
      </Link>
    )
  }
  if (ic.href) {
    return (
      <a href={ic.href} className={className} style={style} {...extra}>
        {inner}
      </a>
    )
  }
  return (
    <button onClick={() => onOpen(ic.id as WindowId)} className={className} style={style} {...extra}>
      {inner}
    </button>
  )
}

/* ---------------- mobile fallback ---------------- */

function MobileStack({
  contentFor,
  titleFor,
  theme,
  pickTheme,
}: {
  contentFor: (id: WindowId) => ReactNode
  titleFor: Record<WindowId, string>
  theme: ThemeKey
  pickTheme: (k: ThemeKey) => void
}) {
  return (
    <div
      className={`theme-${theme}`}
      style={{
        background: "var(--bg)",
        color: "var(--ink)",
        fontFamily: "var(--font-body), system-ui, sans-serif",
        fontSize: 15,
        lineHeight: 1.5,
        transition: "background-color .6s, color .6s",
        paddingBottom: 32,
      }}
    >
      <div
        style={{
          position: "sticky",
          top: 0,
          zIndex: 40,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 8,
          padding: "10px 16px",
          background: "color-mix(in srgb,var(--card) 90%,transparent)",
          backdropFilter: "blur(14px)",
        }}
      >
        <span style={{ fontFamily: "var(--font-bebas)", fontSize: 20 }}>tiana horn</span>
        <div style={{ display: "flex", gap: 6 }}>
          {THEME_LABELS.map((t) => (
            <button
              key={t.key}
              onClick={() => pickTheme(t.key)}
              aria-label={`${t.label} theme`}
              aria-pressed={t.key === theme}
              style={{
                border: t.key === theme ? "2px solid var(--ink)" : "2px solid transparent",
                width: 26,
                height: 26,
                borderRadius: "50%",
                background: t.dot,
                padding: 0,
              }}
            />
          ))}
        </div>
      </div>

      <div
        style={{
          fontFamily: "var(--font-bebas)",
          fontSize: "clamp(72px, 24vw, 140px)",
          lineHeight: 0.85,
          color: "var(--ac)",
          padding: "20px 16px 4px",
        }}
      >
        Tiana Horn
      </div>

      <div style={{ padding: "16px 16px 0", display: "flex", flexDirection: "column", gap: 16 }}>
        {WINDOW_ORDER.map((id) => (
          <div
            key={id}
            id={`m-${id}`}
            style={{
              scrollMarginTop: 64,
              background: id === "words" ? "var(--acsoft)" : "var(--card)",
              borderRadius: "var(--r)",
              boxShadow: "0 12px 32px rgba(36,26,49,.16)",
              overflow: "hidden",
              transition: "background-color .6s, border-radius .6s",
            }}
          >
            <div style={{ padding: "12px 18px", background: id === "words" ? "transparent" : "var(--sf)", fontWeight: 700, fontSize: 13, color: "var(--mut)" }}>
              {titleFor[id]}
            </div>
            {contentFor(id)}
          </div>
        ))}
      </div>
    </div>
  )
}
