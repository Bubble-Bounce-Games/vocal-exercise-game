import type { ChimeTone } from '@/lib/vocal-store'

interface ToneDef {
  notes: { f: number; t: number; dur: number; type: OscillatorType; gain: number }[]
  masterGain: number
  release: number
}

export const TONES: Record<ChimeTone, ToneDef> = {
  // soft two-note bell (E5 -> A5)
  bell: {
    masterGain: 0.22,
    release: 1.6,
    notes: [
      { f: 659.25, t: 0, dur: 1.5, type: 'sine', gain: 0.5 },
      { f: 880.0, t: 0.16, dur: 1.4, type: 'sine', gain: 0.5 },
    ],
  },
  // singing bowl — low fundamental + shimmering overtone, long decay
  bowl: {
    masterGain: 0.2,
    release: 2.8,
    notes: [
      { f: 261.63, t: 0, dur: 2.8, type: 'sine', gain: 0.6 },
      { f: 523.25, t: 0.04, dur: 2.6, type: 'sine', gain: 0.32 },
      { f: 783.99, t: 0.12, dur: 2.2, type: 'triangle', gain: 0.12 },
    ],
  },
  // soft ping — single short bright note
  ping: {
    masterGain: 0.18,
    release: 0.9,
    notes: [{ f: 1046.5, t: 0, dur: 0.85, type: 'sine', gain: 0.55 }],
  },
}

let sharedCtx: AudioContext | null = null

function getCtx(): AudioContext | null {
  if (typeof window === 'undefined') return null
  const AC =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
  if (!AC) return null
  sharedCtx = sharedCtx ?? new AC()
  if (sharedCtx.state === 'suspended') void sharedCtx.resume()
  return sharedCtx
}

/** Play a single chime tone. Safe to call from event handlers (e.g. a preview button). */
export function playChime(tone: ChimeTone, muted = false): void {
  if (muted) return
  const ctx = getCtx()
  if (!ctx) return
  try {
    const def = TONES[tone] ?? TONES.bell
    const now = ctx.currentTime

    const master = ctx.createGain()
    master.gain.setValueAtTime(0.0001, now)
    master.gain.exponentialRampToValueAtTime(def.masterGain, now + 0.02)
    master.gain.exponentialRampToValueAtTime(0.0001, now + def.release)
    master.connect(ctx.destination)

    def.notes.forEach(({ f, t, dur, type, gain }) => {
      const osc = ctx.createOscillator()
      const g = ctx.createGain()
      osc.type = type
      osc.frequency.value = f
      g.gain.setValueAtTime(0.0001, now + t)
      g.gain.exponentialRampToValueAtTime(gain, now + t + 0.02)
      g.gain.exponentialRampToValueAtTime(0.0001, now + t + dur)
      osc.connect(g)
      g.connect(master)
      osc.start(now + t)
      osc.stop(now + t + dur + 0.05)
    })
  } catch {
    /* no-op: audio unavailable */
  }
}

/**
 * Play a soft, short breath-phase cue. Higher pitch on inhale, lower on exhale.
 * Designed for eyes-closed practice — subtle, never jarring.
 */
export function playBreathTick(phase: 'inhale' | 'exhale', muted = false): void {
  if (muted) return
  const ctx = getCtx()
  if (!ctx) return
  try {
    const now = ctx.currentTime
    const freq = phase === 'inhale' ? 440 : 330 // A4 inhale, E4 exhale
    const osc = ctx.createOscillator()
    const g = ctx.createGain()
    osc.type = 'sine'
    osc.frequency.setValueAtTime(freq, now)
    g.gain.setValueAtTime(0.0001, now)
    g.gain.exponentialRampToValueAtTime(0.12, now + 0.04)
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.4)
    osc.connect(g)
    g.connect(ctx.destination)
    osc.start(now)
    osc.stop(now + 0.45)
  } catch {
    /* no-op: audio unavailable */
  }
}
