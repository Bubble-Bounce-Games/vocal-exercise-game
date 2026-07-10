'use client'

import * as React from 'react'
import { motion } from 'framer-motion'
import { Target } from 'lucide-react'
import { useVocalStore } from '@/lib/vocal-store'
import { useSessionHistory } from '@/hooks/use-sessions'
import { Slider } from '@/components/ui/slider'
import { cn } from '@/lib/utils'

/**
 * Daily goal card: shows today's practice minutes against a user-set
 * daily goal (default 9 min), with a circular progress ring + an
 * editable goal slider.
 */
export function DailyGoalCard() {
  const dailyGoalMin = useVocalStore((s) => s.dailyGoalMin)
  const setDailyGoalMin = useVocalStore((s) => s.setDailyGoalMin)
  const { data: sessions = [] } = useSessionHistory()

  const todayMin = React.useMemo(() => {
    const now = new Date()
    const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime()
    return Math.round(
      sessions
        .filter((s) => new Date(s.date).getTime() >= startOfToday)
        .reduce((sum, s) => sum + s.durationSec, 0) / 60,
    )
  }, [sessions])

  const pct = dailyGoalMin > 0 ? Math.min(100, (todayMin / dailyGoalMin) * 100) : 0
  const met = todayMin >= dailyGoalMin

  return (
    <div className="relative overflow-hidden rounded-3xl border border-border/50 bg-card/40 p-5 backdrop-blur">
      <div
        aria-hidden
        className="pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full opacity-15 blur-3xl"
        style={{ background: met ? 'var(--yawn)' : 'var(--siren)' }}
      />
      <div className="relative flex items-center gap-5">
        {/* progress ring */}
        <GoalRing pct={pct} met={met} />

        {/* text */}
        <div className="flex-1">
          <div className="flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-[0.16em] text-muted-foreground">
            <Target className="h-3.5 w-3.5" style={{ color: met ? 'var(--yawn)' : 'var(--siren)' }} />
            Daily goal
          </div>
          <p className="mt-1 font-display text-2xl font-light leading-tight">
            {todayMin}
            <span className="text-muted-foreground"> / {dailyGoalMin} min</span>
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            {met
              ? 'Goal reached — beautiful work today.'
              : todayMin > 0
                ? `${dailyGoalMin - todayMin} min to go.`
                : 'Practice to get started.'}
          </p>
        </div>
      </div>

      {/* goal slider */}
      <div className="relative mt-4">
        <div className="mb-1.5 flex items-center justify-between text-[10px] text-muted-foreground">
          <span>Set goal</span>
          <span className="tabular-nums">{dailyGoalMin} min</span>
        </div>
        <Slider
          value={[dailyGoalMin]}
          min={1}
          max={60}
          step={1}
          onValueChange={(v) => setDailyGoalMin(v[0])}
          aria-label="Daily practice goal in minutes"
          className="[&_[role=slider]]:bg-[var(--siren)] [&_[role=slider]]:border-0 [&_[role=slider]]:shadow-none [&_[data-orientation=horizontal]>span:first-child]:bg-[var(--siren)]"
        />
        <div className="mt-1 flex justify-between text-[9px] text-muted-foreground/70">
          <span>1</span>
          <span>30</span>
          <span>60 min</span>
        </div>

        {/* quick presets */}
        <div className="mt-3 flex gap-1.5">
          {[9, 15, 30].map((preset) => (
            <button
              key={preset}
              onClick={() => setDailyGoalMin(preset)}
              className={cn(
                'flex-1 rounded-lg border px-2 py-1.5 text-[11px] font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                dailyGoalMin === preset
                  ? 'border-[var(--siren)]/50 bg-[var(--siren)]/10 text-[var(--siren)]'
                  : 'border-border/50 bg-background/40 text-muted-foreground hover:text-foreground',
              )}
              aria-label={`Set goal to ${preset} minutes`}
              aria-pressed={dailyGoalMin === preset}
            >
              {preset}m
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}

function GoalRing({ pct, met }: { pct: number; met: boolean }) {
  const R = 34
  const C = 2 * Math.PI * R
  const color = met ? 'var(--yawn)' : 'var(--siren)'
  return (
    <div className="relative h-20 w-20 shrink-0">
      <svg viewBox="0 0 80 80" className="h-full w-full -rotate-90">
        <circle
          cx="40"
          cy="40"
          r={R}
          fill="none"
          stroke="color-mix(in oklch, var(--muted-foreground) 18%, transparent)"
          strokeWidth={6}
        />
        <motion.circle
          cx="40"
          cy="40"
          r={R}
          fill="none"
          stroke={color}
          strokeWidth={6}
          strokeLinecap="round"
          strokeDasharray={C}
          strokeDashoffset={C}
          initial={false}
          animate={{ strokeDashoffset: C * (1 - pct / 100) }}
          transition={{ duration: 0.8, ease: 'easeOut' }}
          style={{ filter: `drop-shadow(0 0 6px ${color})` }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="font-display text-lg font-medium tabular-nums" style={{ color }}>
          {Math.round(pct)}%
        </span>
      </div>
    </div>
  )
}
