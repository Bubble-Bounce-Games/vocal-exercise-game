'use client'

import * as React from 'react'
import { motion } from 'framer-motion'
import { EXERCISES } from '@/lib/vocal-data'
import { useVocalStore, totalSessionSec } from '@/lib/vocal-store'
import { cn } from '@/lib/utils'

function fmtClock(totalSec: number) {
  const m = Math.floor(totalSec / 60)
  const s = Math.floor(totalSec % 60)
  return `${m}:${s.toString().padStart(2, '0')}`
}

export function SessionProgress({ className }: { className?: string }) {
  const logs = useVocalStore((s) => s.logs)
  const phase = useVocalStore((s) => s.phase)
  const view = useVocalStore((s) => s.view)
  const remainingSec = useVocalStore((s) => s.remainingSec)
  const currentIndex = useVocalStore((s) => s.currentIndex)
  const exerciseDurations = useVocalStore((s) => s.exerciseDurations)

  const total = totalSessionSec({ exerciseDurations })

  const completed = logs.reduce((sum, l) => sum + l.completedSec, 0)
  const curDur = exerciseDurations[EXERCISES[currentIndex].id] ?? EXERCISES[currentIndex].durationSec
  const adjusted =
    phase === 'running' || phase === 'paused' ? completed + (curDur - remainingSec) : completed
  const pct = total > 0 ? Math.min(100, (adjusted / total) * 100) : 0

  if (view !== 'player') return null

  // segment widths are proportional to each exercise's duration
  const segWidths = EXERCISES.map(
    (e) => ((exerciseDurations[e.id] ?? e.durationSec) / total) * 100,
  )

  return (
    <div className={cn('sticky top-0 z-40 glass border-b border-border/60', className)}>
      <div className="mx-auto flex max-w-3xl items-center gap-3 px-4 py-2.5">
        <span className="hidden text-[11px] font-medium uppercase tracking-[0.18em] text-muted-foreground sm:inline">
          Session
        </span>
        <div className="relative h-2 flex-1 overflow-hidden rounded-full bg-muted">
          <motion.div
            className="absolute inset-y-0 left-0 rounded-full"
            style={{
              background:
                'linear-gradient(90deg, var(--siren), var(--trill) 50%, var(--yawn))',
            }}
            animate={{ width: `${pct}%` }}
            transition={{ duration: 0.6, ease: 'easeOut' }}
          />
          {/* segment ticks (proportional) */}
          <div className="pointer-events-none absolute inset-0 flex">
            {EXERCISES.map((e, i) => (
              <div
                key={e.id}
                className="relative"
                style={{
                  width: `${segWidths[i]}%`,
                  borderRight:
                    i < EXERCISES.length - 1
                      ? '1px solid color-mix(in oklch, var(--background) 70%, transparent)'
                      : undefined,
                }}
              />
            ))}
          </div>
        </div>
        <span className="tabular-nums text-xs font-medium text-foreground">
          {fmtClock(adjusted)}
          <span className="text-muted-foreground"> / {fmtClock(total)}</span>
        </span>
      </div>
    </div>
  )
}
