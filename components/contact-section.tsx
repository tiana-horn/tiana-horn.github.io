"use client"

/*
 * Contact, as a letter in an envelope.
 * In view: the letter rises out of the envelope.
 * Sent: the letter slips back in, the flap closes, and the envelope flies off,
 * leaving the thank-you note. Reduced motion skips straight to each end state.
 */

import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from "react"
import { Heart } from "lucide-react"

type Phase = "tucked" | "open" | "sending" | "folding" | "sealed" | "flying" | "done"

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms))

export function ContactSection() {
  const stage = useRef<HTMLDivElement>(null)
  const [phase, setPhase] = useState<Phase>("tucked")
  const [form, setForm] = useState({ name: "", email: "", message: "" })
  const [error, setError] = useState(false)

  useEffect(() => {
    const el = stage.current
    if (!el) return
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) {
      setPhase("open")
      return
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setPhase((p) => (p === "tucked" ? "open" : p))
          io.disconnect()
        }
      },
      { threshold: 0.35 },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [])

  const onChange = (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm({ ...form, [e.target.name]: e.target.value })

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setError(false)
    setPhase("sending")
    try {
      const res = await fetch("https://formspree.io/f/mvzvgrzb", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify(form),
      })
      if (!res.ok) throw new Error(String(res.status))
    } catch (err) {
      console.error("Form submission error:", err)
      setError(true)
      setPhase("open")
      return
    }
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setPhase("done")
      return
    }
    setPhase("folding")
    await wait(650)
    setPhase("sealed")
    await wait(450)
    setPhase("flying")
    await wait(750)
    setPhase("done")
  }

  const busy = phase === "sending"

  return (
    <section id="contact" className="ct" aria-labelledby="ct-title">
      <div className="ct-inner">
        <div className="ct-copy">
          <h2 id="ct-title" className="ct-title">
            Let&apos;s make something that feels like you.
          </h2>
          <p className="ct-line">
            <a href="mailto:tiana.horn@gmail.com">tiana.horn@gmail.com</a>
          </p>
          <p className="ct-line">
            <a href="https://www.linkedin.com/in/tiana-horn/" target="_blank" rel="noopener noreferrer">
              LinkedIn ↗
            </a>
          </p>
        </div>

        <div ref={stage} className="ct-stage" data-phase={phase}>
          {phase === "done" ? (
            <div className="ct-done" role="status">
              <span className="ct-seal" aria-hidden="true">
                <Heart size={26} strokeWidth={2.5} />
              </span>
              <p className="ct-done-title">Message sent!</p>
              <p>Thank you. I&apos;ll get back to you within 24 hours.</p>
            </div>
          ) : (
            <div className="ct-envelope">
              <div className="ct-back" aria-hidden="true" />
              <form className="ct-letter" onSubmit={onSubmit} aria-busy={busy}>
                <input
                  name="name"
                  aria-label="Your name"
                  placeholder="Your name"
                  autoComplete="name"
                  value={form.name}
                  onChange={onChange}
                  required
                />
                <input
                  name="email"
                  type="email"
                  aria-label="Email"
                  placeholder="Email"
                  autoComplete="email"
                  value={form.email}
                  onChange={onChange}
                  required
                />
                <textarea
                  name="message"
                  rows={4}
                  aria-label="Tell me about your project"
                  placeholder="Tell me about your project…"
                  value={form.message}
                  onChange={onChange}
                  required
                />
                <button type="submit" disabled={busy}>
                  {busy ? "Sending…" : "Send it over"}
                </button>
                {error && (
                  <p className="ct-error" role="alert">
                    That didn&apos;t send. Please try again, or email tiana.horn@gmail.com directly.
                  </p>
                )}
              </form>
              <div className="ct-pocket" aria-hidden="true" />
              <div className="ct-flap" aria-hidden="true" />
            </div>
          )}
        </div>
      </div>
    </section>
  )
}
