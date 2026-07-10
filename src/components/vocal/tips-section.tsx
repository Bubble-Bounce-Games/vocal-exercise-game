'use client'

import { AudioWaveform, MoonStar, Wind } from 'lucide-react'
import { ScrollReveal } from './scroll-reveal'

const ITEMS = [
  {
    icon: AudioWaveform,
    accent: 'var(--siren)',
    title: 'Siren Technique',
    cue: '0:54',
    body: 'Think of it as a “bicep curl” for your vocal cords. Glide up and down on a single hummed “ooo” — the graph encourages the up-and-down motion. Control beats range.',
  },
  {
    icon: Wind,
    accent: 'var(--trill)',
    title: 'Lip Trills',
    cue: '2:59',
    body: 'This is for vocal placement. Keep the lips loose and fluttering freely. Try the creative mode to track which song you trill over — melodies anchor placement.',
  },
  {
    icon: MoonStar,
    accent: 'var(--yawn)',
    title: 'Soft Palate Yawns',
    cue: '5:45',
    body: 'Focuses on “volume for free” without throat strain. Feel the soft palate lift at the start of the yawn. If your throat hurts, stop — there should be zero tension.',
  },
]

export function TipsSection() {
  return (
    <section id="tips" className="mx-auto w-full max-w-5xl px-5 py-16">
      <ScrollReveal className="mb-10 max-w-2xl">
        <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-muted-foreground">
          From the routine
        </p>
        <h2 className="mt-2 font-display text-3xl font-light sm:text-4xl">
          Three exercises, three goals
        </h2>
        <p className="mt-3 text-sm text-muted-foreground">
          Each exercise targets a different layer of the voice. Run them in order — strength,
          then placement, then resonance — for the full nine-minute effect.
        </p>
      </ScrollReveal>

      <div className="grid gap-4 md:grid-cols-3">
        {ITEMS.map((it, i) => (
          <ScrollReveal key={it.title} delay={i * 0.08}>
            <div className="relative h-full overflow-hidden rounded-3xl border border-border/50 bg-card/40 p-6 backdrop-blur">
              <div
                aria-hidden
                className="pointer-events-none absolute -right-12 -top-12 h-32 w-32 rounded-full opacity-20 blur-3xl"
                style={{ background: it.accent }}
              />
              <div className="relative flex items-center gap-3">
                <span
                  className="flex h-10 w-10 items-center justify-center rounded-xl border border-border/60"
                  style={{ background: `color-mix(in oklch, ${it.accent} 18%, transparent)` }}
                >
                  <it.icon className="h-5 w-5" style={{ color: it.accent }} />
                </span>
                <div>
                  <h3 className="font-display text-lg font-medium">{it.title}</h3>
                  <p className="text-[11px] uppercase tracking-[0.16em] text-muted-foreground">
                    cue {it.cue}
                  </p>
                </div>
              </div>
              <p className="relative mt-4 text-sm leading-relaxed text-muted-foreground">
                {it.body}
              </p>
            </div>
          </ScrollReveal>
        ))}
      </div>
    </section>
  )
}
