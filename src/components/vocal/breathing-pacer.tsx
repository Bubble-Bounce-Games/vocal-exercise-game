'use client'

import * as React from 'react'
import { motion } from 'framer-motion'
import type { BreathMode } from '@/lib/vocal-store'
import { useVocalStore } from '@/lib/vocal-store'
import { playBreathTick } from '@/lib/chime'

interface PacerConfig {
  /** seconds for inhale, hold, exhale, hold */
  inhale: number
  holdIn: number
  exhale: number
  holdOut: number
  label: string
  hint: string
}

export const BREATH_MODE: Record<BreathMode, PacerConfig> = {
  // 4-2-6-0 — relaxing
  calm: {
    inhale: 4,
    holdIn: 2,
    exhale: 6,
    holdOut: 0,
    label: 'Calm',
    hint: '4-2-6 · slow & grounding',
  },
  // 4-0-2-0 — quick energy
  energize: {
    inhale: 4,
    holdIn: 0,
    exhale: 2,
    holdOut: 0,
    label: 'Energize',
    hint: '4-2 · quick & alert',
  },
  // 4-4-6-2 — deep diaphragmatic
  deep: {
    inhale: 4,
    holdIn: 4,
    exhale: 6,
    holdOut: 2,
    label: 'Deep',
    hint: '4-4-6-2 · full diaphragm',
  },
}

/**
 * A visual breathing pacer — a circle that expands on inhale and
 * contracts on exhale, with a phase label. Cycles continuously while
 * active. Only animates while `running` is true.
 */
export function BreathingPacer({
  mode,
  running,
  accent,
}: {
  mode: BreathMode
  running: boolean
  accent: string
}) {
  const cfg = BREATH_MODE[mode]
  const breathSoundOn = useVocalStore((s) => s.breathSoundOn)
  const soundOn = useVocalStore((s) => s.soundOn)
  const [phase, setPhase] = React.useState<'inhale' | 'holdIn' | 'exhale' | 'holdOut'>(
    'inhale',
  )

  // drive phase transitions
  React.useEffect(() => {
    if (!running) return
    let cancelled = false
    const seq: { key: typeof phase; dur: number }[] = [
      { key: 'inhale', dur: cfg.inhale },
      { key: 'holdIn', dur: cfg.holdIn },
      { key: 'exhale', dur: cfg.exhale },
      { key: 'holdOut', dur: cfg.holdOut },
    ].filter((s) => s.dur > 0) as { key: typeof phase; dur: number }[]

    let i = 0
    setPhase(seq[0].key)
    if (breathSoundOn && soundOn) playBreathTick('inhale', !soundOn)
    let timer: number

    const step = () => {
      if (cancelled) return
      i = (i + 1) % seq.length
      setPhase(seq[i].key)
      if (breathSoundOn && soundOn) {
        const p = seq[i].key
        if (p === 'inhale' || p === 'exhale') playBreathTick(p, !soundOn)
      }
      timer = window.setTimeout(step, seq[i].dur * 1000)
    }
    timer = window.setTimeout(step, seq[0].dur * 1000)
    return () => {
      cancelled = true
      window.clearTimeout(timer)
    }
  }, [running, cfg, breathSoundOn, soundOn])

  const scaling = {
    inhale: 1,
    holdIn: 1,
    exhale: 0.55,
    holdOut: 0.55,
  }

  const label =
    phase === 'inhale'
      ? 'Inhale'
      : phase === 'holdIn'
        ? 'Hold'
        : phase === 'exhale'
          ? 'Exhale'
          : 'Hold'

  return (
    <div className="flex flex-col items-center gap-2">
      <div className="relative flex h-24 w-24 items-center justify-center">
        {/* outer ring */}
        <div className="absolute inset-0 rounded-full border border-border/40" />
        <motion.div
          className="absolute inset-0 rounded-full"
          style={{
            background: `radial-gradient(circle at 50% 50%, color-mix(in oklch, ${accent} 35%, transparent), transparent 70%)`,
            border: `1px solid color-mix(in oklch, ${accent} 40%, transparent)`,
          }}
          animate={{
            scale: running ? scaling[phase] : 0.7,
            opacity: running ? 1 : 0.4,
          }}
          transition={{
            duration: running
              ? phase === 'inhale'
                ? cfg.inhale
                : phase === 'exhale'
                  ? cfg.exhale
                  : 0.4
              : 0.6,
            ease: phase === 'inhale' || phase === 'exhale' ? 'easeInOut' : 'linear',
          }}
        />
        <motion.span
          className="relative z-10 text-[11px] font-medium uppercase tracking-[0.16em]"
          style={{ color: running ? accent : 'var(--muted-foreground)' }}
          animate={{ opacity: running ? 1 : 0.5 }}
        >
          {running ? label : 'Ready'}
        </motion.span>
      </div>
      <div className="text-center">
        <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-muted-foreground">
          Breath pacer · {cfg.label}
        </p>
        <p className="mt-0.5 text-[10px] text-muted-foreground/80">{cfg.hint}</p>
      </div>
    </div>
  )
}
