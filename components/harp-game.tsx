"use client"

/*
 * Harp echo: the harp plays a tune, you play it back, and each round adds a note.
 * Eight strings, C4 to C5. Like a real harp, the C strings are tangerine and the
 * F string is violet so players can find their place.
 * Play by clicking/tapping a string or with the keys A S D F G H J K.
 */

import { useCallback, useEffect, useRef, useState } from "react"
import Link from "next/link"
import { enableHarp, pluck } from "@/lib/harp-audio"

const KEYS = ["a", "s", "d", "f", "g", "h", "j", "k"]
const NAMES = ["C", "D", "E", "F", "G", "A", "B", "C"]
const NOTE_INDEX = [7, 8, 9, 10, 11, 12, 13, 14] // positions in the harp-audio scale
const N = 8
const W = 640
const H = 520
const STR = Array.from({ length: N }, (_, i) => {
  const x = 70 + i * 72
  const y1 = 60 + 30 * Math.sin((i / (N - 1)) * Math.PI)
  const y2 = Math.round(500 - (x - 30) * (230 / 600) - 12)
  const color = i === 0 || i === 7 ? "#e8572a" : i === 3 ? "#7b52c1" : "#241a31"
  return { x, y1, y2, color }
})
const straight = (s: (typeof STR)[number]) => `M ${s.x} ${s.y1.toFixed(1)} L ${s.x} ${s.y2}`

type Phase = "idle" | "listen" | "play" | "lost"

export function HarpGame() {
  const svg = useRef<SVGSVGElement>(null)
  const [phase, setPhase] = useState<Phase>("idle")
  const [round, setRound] = useState(0)
  const [best, setBest] = useState(0)
  const [lit, setLit] = useState(-1)
  const seq = useRef<number[]>([])
  const pos = useRef(0)
  const anim = useRef(STR.map(() => ({ a: 0, t: 0 })))
  const raf = useRef(0)
  const reduced = useRef(false)
  const phaseRef = useRef<Phase>("idle")
  phaseRef.current = phase

  useEffect(() => {
    reduced.current = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    try {
      setBest(Number(localStorage.getItem("harp-echo-best")) || 0)
    } catch {}
    return () => cancelAnimationFrame(raf.current)
  }, [])

  const tick = useCallback(() => {
    const els = svg.current?.querySelectorAll<SVGPathElement>("path.hg-str")
    const now = performance.now()
    let live = false
    STR.forEach((s, i) => {
      const st = anim.current[i]
      if (!st.a || !els?.[i]) return
      const dt = (now - st.t) / 1000
      const env = Math.exp(-3 * dt)
      let off = st.a * env * Math.cos(2 * Math.PI * 8 * dt)
      if (env < 0.02) {
        st.a = 0
        off = 0
      } else live = true
      const mid = (s.y1 + s.y2) / 2
      els[i].setAttribute("d", off ? `M ${s.x} ${s.y1.toFixed(1)} Q ${(s.x + off * 2).toFixed(1)} ${mid} ${s.x} ${s.y2}` : straight(s))
    })
    raf.current = live ? requestAnimationFrame(tick) : 0
  }, [])

  const sound = useCallback(
    (i: number) => {
      pluck(NOTE_INDEX[i], 0.9)
      setLit(i)
      setTimeout(() => setLit((l) => (l === i ? -1 : l)), 260)
      if (!reduced.current) {
        anim.current[i] = { a: 14, t: performance.now() }
        if (!raf.current) raf.current = requestAnimationFrame(tick)
      }
    },
    [tick],
  )

  const playSeq = useCallback(
    async (s: number[]) => {
      setPhase("listen")
      await new Promise((r) => setTimeout(r, 600))
      const gap = Math.max(300, 620 - s.length * 22)
      for (const i of s) {
        sound(i)
        await new Promise((r) => setTimeout(r, gap))
      }
      pos.current = 0
      setPhase("play")
    },
    [sound],
  )

  const start = async () => {
    try {
      await enableHarp()
    } catch {}
    seq.current = [Math.floor(Math.random() * N)]
    setRound(1)
    playSeq(seq.current)
  }

  const press = useCallback(
    (i: number) => {
      if (phaseRef.current === "listen") return
      sound(i)
      if (phaseRef.current !== "play") return
      if (seq.current[pos.current] !== i) {
        const reached = seq.current.length - 1
        setBest((b) => {
          const nb = Math.max(b, reached)
          try {
            localStorage.setItem("harp-echo-best", String(nb))
          } catch {}
          return nb
        })
        setPhase("lost")
        return
      }
      pos.current += 1
      if (pos.current === seq.current.length) {
        setBest((b) => {
          const nb = Math.max(b, seq.current.length)
          try {
            localStorage.setItem("harp-echo-best", String(nb))
          } catch {}
          return nb
        })
        seq.current = [...seq.current, Math.floor(Math.random() * N)]
        setRound(seq.current.length)
        playSeq(seq.current)
      }
    },
    [sound, playSeq],
  )

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey || e.repeat) return
      const i = KEYS.indexOf(e.key.toLowerCase())
      if (i >= 0) press(i)
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [press])

  const status =
    phase === "idle"
      ? "Press start, listen to the harp, then play the tune back."
      : phase === "listen"
        ? "Listen…"
        : phase === "play"
          ? "Your turn. Play it back."
          : `Wrong string! You echoed ${round - 1} ${round - 1 === 1 ? "note" : "notes"}.`

  return (
    <main className="hg">
      <header className="hg-head">
        <Link href="/" className="hg-mark">
          tiana horn
        </Link>
        <nav className="hg-nav" aria-label="Site">
          <Link href="/">Home</Link>
          <Link href="/video-social">Video</Link>
          <span aria-current="page">Play</span>
        </nav>
      </header>

      <div className="hg-grid">
        <div className="hg-copy">
          <h1 className="hg-title">Harp echo</h1>
          <p className="hg-lede">
            I play the harp, so here&apos;s a game made of one. The harp plays a tune; you play it back. Every round adds a
            note. Turn your sound on.
          </p>
          <div className="hg-score" aria-live="polite">
            <div>
              <span>Round</span>
              <strong>{round || "–"}</strong>
            </div>
            <div>
              <span>Best</span>
              <strong>{best}</strong>
            </div>
          </div>
          <p className="hg-status" aria-live="polite">
            {status}
          </p>
          {(phase === "idle" || phase === "lost") && (
            <button type="button" className="hg-start" onClick={start}>
              {phase === "lost" ? "Play again" : "Start"}
            </button>
          )}
          <p className="hg-keys">
            Keys: <kbd>A</kbd> <kbd>S</kbd> <kbd>D</kbd> <kbd>F</kbd> <kbd>G</kbd> <kbd>H</kbd> <kbd>J</kbd> <kbd>K</kbd>, low to high.
          </p>
        </div>

        <div className="hg-harp" data-phase={phase}>
          <svg ref={svg} viewBox={`0 0 ${W} ${H}`} role="group" aria-label="Harp strings">
            <path
              d={`M 30 40 ${STR.map((s) => `L ${s.x} ${(s.y1 - 6).toFixed(1)}`).join(" ")} L 618 ${(STR[N - 1].y1 - 16).toFixed(1)}`}
              fill="none"
              stroke="#7b52c1"
              strokeWidth="14"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path d="M 30 40 L 30 500" stroke="#7b52c1" strokeWidth="18" strokeLinecap="round" />
            <path d="M 30 500 L 630 270" stroke="#c8aee9" strokeWidth="22" strokeLinecap="round" />
            {STR.map((s, i) => (
              <path
                key={`s${i}`}
                className="hg-str"
                d={straight(s)}
                stroke={s.color}
                strokeWidth={lit === i ? 6 : 3}
                strokeLinecap="round"
                style={{ transition: "stroke-width .15s ease-out" }}
              />
            ))}
            {STR.map((s, i) => (
              <g key={`b${i}`}>
                <rect
                  x={s.x - 34}
                  y={s.y1}
                  width={68}
                  height={s.y2 - s.y1}
                  fill="transparent"
                  className="hg-hit"
                  role="button"
                  tabIndex={0}
                  aria-label={`${NAMES[i]} string, key ${KEYS[i].toUpperCase()}`}
                  onPointerDown={(e) => {
                    e.preventDefault()
                    press(i)
                  }}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault()
                      press(i)
                    }
                  }}
                />
                <text x={s.x} y={s.y2 + 46} textAnchor="middle" className="hg-label">
                  {KEYS[i].toUpperCase()}
                </text>
              </g>
            ))}
          </svg>
        </div>
      </div>
    </main>
  )
}
