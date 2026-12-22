/*
 * Plucked-string synth (Karplus–Strong). Each string gets a pre-rendered
 * buffer, so a pluck is just "play this buffer" and costs almost nothing.
 * The AudioContext is only created from a click (browsers require a gesture).
 */

// Diatonic like a lever harp: C3 up to C5, longest (lowest) string first.
const NOTES = [
  130.81, 146.83, 164.81, 174.61, 196.0, 220.0, 246.94, 261.63, 293.66, 329.63,
  349.23, 392.0, 440.0, 493.88, 523.25,
]

let ctx: AudioContext | null = null
let out: GainNode | null = null
const buffers = new Map<number, AudioBuffer>()

export const HARP_STRINGS = NOTES.length

export async function enableHarp() {
  if (!ctx) {
    const AC =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
    ctx = new AC()
    out = ctx.createGain()
    out.gain.value = 0.5
    // A touch of low-pass keeps the top strings from sounding like a toy.
    const lp = ctx.createBiquadFilter()
    lp.type = "lowpass"
    lp.frequency.value = 5200
    out.connect(lp).connect(ctx.destination)
  }
  if (ctx.state === "suspended") await ctx.resume()
}

function render(i: number): AudioBuffer {
  const cached = buffers.get(i)
  if (cached) return cached
  const c = ctx as AudioContext
  const sr = c.sampleRate
  const freq = NOTES[i]
  const len = Math.floor(sr * 2.6)
  const buf = c.createBuffer(1, len, sr)
  const data = buf.getChannelData(0)
  const period = sr / freq
  const n = Math.round(period)
  const ring = new Float32Array(n)
  // Excitation: noise, softened so it reads as a finger, not a pick.
  let prev = 0
  for (let k = 0; k < n; k++) {
    const r = Math.random() * 2 - 1
    prev = prev * 0.5 + r * 0.5
    ring[k] = prev
  }
  // Lower strings ring longer, like a real harp.
  const decay = 0.9965 + (1 - i / NOTES.length) * 0.0025
  let idx = 0
  for (let s = 0; s < len; s++) {
    const a = ring[idx]
    const b = ring[(idx + 1) % n]
    const v = (a + b) * 0.5 * decay
    ring[idx] = v
    data[s] = a
    idx = (idx + 1) % n
  }
  // Short attack fade to avoid a click.
  for (let s = 0; s < 64; s++) data[s] *= s / 64
  buffers.set(i, buf)
  return buf
}

export function pluck(i: number, strength = 1) {
  if (!ctx || !out || ctx.state !== "running") return
  const src = ctx.createBufferSource()
  src.buffer = render(i)
  const g = ctx.createGain()
  g.gain.value = Math.max(0.15, Math.min(1, strength)) * 0.9
  src.connect(g).connect(out)
  src.start()
}
