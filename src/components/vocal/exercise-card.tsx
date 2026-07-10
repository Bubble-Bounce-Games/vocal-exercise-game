'use client'

import * as React from 'react'
import { motion } from 'framer-motion'
import { ArrowUpRight, CheckCircle2, Clock } from 'lucide-react'
import { type Exercise } from '@/lib/vocal-data'
import { useVocalStore } from '@/lib/vocal-store'
import { cn } from '@/lib/utils'
import { ScrollReveal } from './scroll-reveal'
import { SirenWave } from './siren-wave'
import { LipTrillVisual } from './lip-trill-visual'
import { YawnVisual } from './yawn-visual'

function ExerciseVisual({ id, active }: { id: Exercise['id']; active: boolean }) {
  if (id === 'siren') return <SirenWave active={active} />
  if (id === 'trills') return <LipTrillVisual active={active} />
  return <YawnVisual active={active} />
}

export function ExerciseCard({ exercise }: { exercise: Exercise }) {
  const openExercise = useVocalStore((s) => s.openExercise)
  const logs = useVocalStore((s) => s.logs)
  const phase = useVocalStore((s) => s.phase)
  const currentIndex = useVocalStore((s) => s.currentIndex)
  const view = useVocalStore((s) => s.view)
  const exerciseDurations = useVocalStore((s) => s.exerciseDurations)

  const log = logs[exercise.index]
  const done = log?.finished
  const isActive =
    view === 'player' &&
    currentIndex === exercise.index &&
    (phase === 'running' || phase === 'paused')
  const dur = exerciseDurations[exercise.id] ?? exercise.durationSec
  const durMin = Math.round((dur / 60) * 10) / 10

  return (
    <ScrollReveal delay={exercise.index * 0.1} as="article">
      <motion.button
        type="button"
        onClick={() => openExercise(exercise.index)}
        whileHover={{ y: -4 }}
        whileTap={{ scale: 0.985 }}
        transition={{ type: 'spring', stiffness: 300, damping: 24 }}
        className={cn(
          'group relative w-full overflow-hidden rounded-3xl border p-6 text-left',
          'border-border/60 bg-card/50 backdrop-blur',
          isActive && 'ring-glow',
        )}
        style={
          {
            // expose accent for children
            ['--ex' as string]: `var(${exercise.accentVar})`,
          } as React.CSSProperties
        }
      >
        {/* accent glow */}
        <div
          aria-hidden
          className="pointer-events-none absolute -right-16 -top-16 h-40 w-40 rounded-full opacity-20 blur-3xl transition-opacity duration-500 group-hover:opacity-40"
          style={{ background: 'var(--ex)' }}
        />
        {/* top accent line */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 top-0 h-px opacity-60"
          style={{
            background: `linear-gradient(90deg, transparent, var(--ex), transparent)`,
          }}
        />

        <div className="relative flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <span
              className="flex h-11 w-11 items-center justify-center rounded-2xl border border-border/60"
              style={{ background: 'color-mix(in oklch, var(--ex) 18%, transparent)' }}
            >
              <exercise.icon className="h-5 w-5" style={{ color: 'var(--ex)' }} />
            </span>
            <div>
              <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-muted-foreground">
                {exercise.focus}
              </p>
              <h3 className="font-display text-xl font-medium leading-tight">
                {exercise.name}
              </h3>
            </div>
          </div>
          <span className="text-[11px] font-medium uppercase tracking-[0.16em] text-muted-foreground/80">
            0{exercise.index + 1}
          </span>
        </div>

        <p className="relative mt-4 text-sm text-muted-foreground">
          {exercise.tagline}
        </p>

        {/* visual preview */}
        <div className="relative mt-4 rounded-2xl border border-border/40 bg-background/40 p-2">
          <ExerciseVisual id={exercise.id} active={isActive} />
        </div>

        <div className="relative mt-5 flex items-center justify-between">
          <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
            <Clock className="h-3.5 w-3.5" />
            {durMin} min · cue {exercise.cue}
          </span>
          <span
            className={cn(
              'inline-flex items-center gap-1 text-xs font-medium',
              done ? 'text-[var(--yawn)]' : 'text-foreground/80',
            )}
          >
            {done ? (
              <>
                <CheckCircle2 className="h-4 w-4" /> Done
              </>
            ) : (
              <>
                Start <ArrowUpRight className="h-3.5 w-3.5 transition group-hover:translate-x-0.5" />
              </>
            )}
          </span>
        </div>
      </motion.button>
    </ScrollReveal>
  )
}
