'use client'

import * as React from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { useSessionHistory, type SessionRecord } from '@/hooks/use-sessions'
import { EXERCISES } from '@/lib/vocal-data'
import { X } from 'lucide-react'

interface DayCell {
  date: Date
  key: string
  count: number
  minutes: number
  inRange: boolean
  sessions: SessionRecord[]
}

const WEEKDAYS = ['Mon', 'Wed', 'Fri']
const MONTHS = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
]

/**
 * GitHub-style yearly activity heatmap of practice days.
 * Shows the last ~17 weeks (rolling) ending today, grouped by ISO week
 * (Mon–Sun). Each cell is one day; intensity scales with minutes trained.
 * Clicking a day with sessions opens a popover showing that day's sessions.
 */
export function StreakHeatmap() {
  const { data: sessions = [] } = useSessionHistory()
  const [selected, setSelected] = React.useState<DayCell | null>(null)

  const cells = React.useMemo(() => buildCells(sessions), [sessions])
  const weeks = React.useMemo(() => chunkByWeek(cells), [cells])

  const totalDays = cells.filter((c) => c.count > 0).length
  const totalMin = cells.reduce((s, c) => s + c.minutes, 0)

  const maxMin = Math.max(1, ...cells.map((c) => c.minutes))

  return (
    <div className="rounded-3xl border border-border/50 bg-card/40 p-5 backdrop-blur">
      <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h3 className="text-sm font-medium">Practice calendar</h3>
          <p className="mt-0.5 text-[11px] text-muted-foreground">
            {totalDays} practiced day{totalDays === 1 ? '' : 's'} · {totalMin} min total
            {totalDays > 0 && ' · tap a day for details'}
          </p>
        </div>
        <div className="flex items-center gap-1.5 text-[10px] text-muted-foreground">
          <span>Less</span>
          {[0, 1, 2, 3, 4].map((lvl) => (
            <span
              key={lvl}
              className="h-2.5 w-2.5 rounded-[3px]"
              style={{ background: intensityColor(lvl / 4) }}
            />
          ))}
          <span>More</span>
        </div>
      </div>

      <div className="overflow-x-auto thin-scroll">
        <div className="min-w-[640px]">
          {/* month labels */}
          <div className="mb-1 flex pl-7 text-[10px] text-muted-foreground">
            {weeks.map((week, i) => {
              const first = week.find((c) => c.inRange)
              const showMonth =
                first &&
                first.date.getDate() <= 7 &&
                (i === 0 ||
                  (() => {
                    const prev = weeks[i - 1]?.find((c) => c.inRange)
                    return !prev || prev.date.getMonth() !== first.date.getMonth()
                  })())
              return (
                <div key={i} className="w-3.5 flex-shrink-0">
                  <span className="block">
                    {showMonth ? MONTHS[first!.date.getMonth()] : ''}
                  </span>
                </div>
              )
            })}
          </div>

          <div className="flex gap-1">
            {/* weekday labels */}
            <div className="flex w-6 flex-col gap-1 text-[9px] text-muted-foreground">
              {[0, 1, 2, 3, 4, 5, 6].map((d) => (
                <div key={d} className="flex h-3.5 items-center">
                  {WEEKDAYS.includes(weekdayLabel(d)) ? weekdayLabel(d) : ''}
                </div>
              ))}
            </div>

            {/* grid */}
            <div className="flex gap-1">
              {weeks.map((week, wi) => (
                <div key={wi} className="flex flex-col gap-1">
                  {[0, 1, 2, 3, 4, 5, 6].map((d) => {
                    const cell = week[d]
                    if (!cell || !cell.inRange) {
                      return <div key={d} className="h-3.5 w-3.5" />
                    }
                    const level = cell.minutes / maxMin
                    const hasSessions = cell.count > 0
                    return (
                      <motion.button
                        key={d}
                        type="button"
                        disabled={!hasSessions}
                        onClick={() => hasSessions && setSelected(cell)}
                        title={`${cell.key} · ${cell.count} session${cell.count === 1 ? '' : 's'} · ${cell.minutes}m`}
                        initial={{ scale: 0.6, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        transition={{ duration: 0.25, delay: Math.min(wi * 0.01, 0.4) }}
                        className="h-3.5 w-3.5 rounded-[3px] border border-border/30 transition enabled:cursor-pointer enabled:hover:scale-125 enabled:hover:ring-1 enabled:hover:ring-foreground/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        style={{
                          background: hasSessions
                            ? intensityColor(level)
                            : 'color-mix(in oklch, var(--muted) 60%, transparent)',
                        }}
                        aria-label={`${cell.key}: ${cell.count} session${cell.count === 1 ? '' : 's'}, ${cell.minutes} minutes${hasSessions ? '. Click for details.' : ''}`}
                      />
                    )
                  })}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* day detail popover */}
      <DayDetailPopover cell={selected} onClose={() => setSelected(null)} />
    </div>
  )
}

function DayDetailPopover({ cell, onClose }: { cell: DayCell | null; onClose: () => void }) {
  React.useEffect(() => {
    if (!cell) return
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault()
        e.stopPropagation()
        onClose()
      }
    }
    window.addEventListener('keydown', handler, true)
    return () => window.removeEventListener('keydown', handler, true)
  }, [cell, onClose])

  return (
    <AnimatePresence>
      {cell && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-background/70 p-4 backdrop-blur-sm"
          onClick={onClose}
          role="dialog"
          aria-modal="true"
          aria-label={`Sessions on ${cell.key}`}
        >
          <motion.div
            initial={{ scale: 0.92, y: 12 }}
            animate={{ scale: 1, y: 0 }}
            exit={{ scale: 0.92, y: 12 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-sm rounded-3xl border border-border/60 bg-card p-6 shadow-float"
          >
            <button
              onClick={onClose}
              aria-label="Close"
              className="absolute right-4 top-4 rounded-full p-1.5 text-muted-foreground transition hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <X className="h-4 w-4" />
            </button>

            <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-muted-foreground">
              {formatLongDate(cell.date)}
            </p>
            <h3 className="mt-1 font-display text-2xl font-light">
              {cell.minutes} <span className="text-muted-foreground">min</span>
              <span className="ml-2 text-sm font-normal text-muted-foreground">
                · {cell.count} session{cell.count === 1 ? '' : 's'}
              </span>
            </h3>

            <div className="mt-4 space-y-3">
              {cell.sessions.map((s) => (
                <div key={s.id} className="rounded-2xl border border-border/50 bg-background/40 p-3.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-medium tabular-nums text-muted-foreground">
                      {new Date(s.date).toLocaleTimeString(undefined, {
                        hour: 'numeric',
                        minute: '2-digit',
                      })}
                    </span>
                    <span className="text-xs tabular-nums text-muted-foreground">
                      {Math.round(s.durationSec / 60)}m
                    </span>
                  </div>
                  <div className="mt-2.5 flex flex-wrap gap-1.5">
                    {s.exercises.map((e) => {
                      const ex = EXERCISES.find((x) => x.id === e.id)
                      if (!ex) return null
                      return (
                        <span
                          key={e.id}
                          className="inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px]"
                          style={{
                            borderColor: `color-mix(in oklch, var(${ex.accentVar}) 30%, transparent)`,
                            color: `var(${ex.accentVar})`,
                            background: `color-mix(in oklch, var(${ex.accentVar}) 8%, transparent)`,
                          }}
                        >
                          <ex.icon className="h-2.5 w-2.5" />
                          {ex.name.split(' ')[0]}
                          {e.songNote ? ` · ${e.songNote}` : ''}
                        </span>
                      )
                    })}
                  </div>
                  {s.note && (
                    <p className="mt-2 text-xs italic text-muted-foreground/80">{s.note}</p>
                  )}
                </div>
              ))}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

function weekdayLabel(d: number) {
  // d is 0 = Monday (our grid order)
  return ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'][d]
}

function formatLongDate(d: Date) {
  return d.toLocaleDateString(undefined, {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  })
}

function intensityColor(level: number): string {
  // 0 → faint, 1 → full warm gradient
  if (level <= 0) return 'color-mix(in oklch, var(--muted) 60%, transparent)'
  const t = Math.min(1, Math.max(0, level))
  // interpolate siren -> trill as intensity grows
  if (t < 0.5) {
    return `color-mix(in oklch, var(--siren) ${30 + t * 110}%, transparent)`
  }
  return `color-mix(in oklch, var(--trill) ${50 + (t - 0.5) * 100}%, transparent)`
}

function buildCells(sessions: SessionRecord[]): DayCell[] {
  // map sessions to day keys
  const byDay = new Map<string, { count: number; minutes: number; sessions: SessionRecord[] }>()
  for (const s of sessions) {
    const d = new Date(s.date)
    const key = dayKey(d)
    const prev = byDay.get(key) ?? { count: 0, minutes: 0, sessions: [] }
    prev.count += 1
    prev.minutes += Math.round(s.durationSec / 60)
    prev.sessions.push(s)
    byDay.set(key, prev)
  }

  // build ~119 days (17 weeks) ending today
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const start = new Date(today)
  start.setDate(start.getDate() - 118)

  const cells: DayCell[] = []
  for (let i = 0; i < 119; i++) {
    const d = new Date(start)
    d.setDate(start.getDate() + i)
    const key = dayKey(d)
    const rec = byDay.get(key)
    cells.push({
      date: d,
      key,
      count: rec?.count ?? 0,
      minutes: rec?.minutes ?? 0,
      inRange: true,
      sessions: rec?.sessions ?? [],
    })
  }
  return cells
}

function chunkByWeek(cells: DayCell[]): DayCell[][] {
  // align to Monday-start weeks
  const weeks: DayCell[][] = []
  let current: DayCell[] = []
  // pad the start so the first day aligns to Monday
  const firstDow = (cells[0].date.getDay() + 6) % 7 // 0 = Monday
  for (let i = 0; i < firstDow; i++) {
    current.push({ date: new Date(NaN), key: '', count: 0, minutes: 0, inRange: false, sessions: [] })
  }
  for (const c of cells) {
    current.push(c)
    if (current.length === 7) {
      weeks.push(current)
      current = []
    }
  }
  if (current.length > 0) {
    while (current.length < 7) {
      current.push({ date: new Date(NaN), key: '', count: 0, minutes: 0, inRange: false, sessions: [] })
    }
    weeks.push(current)
  }
  return weeks
}

function dayKey(d: Date): string {
  return `${d.getFullYear()}-${(d.getMonth() + 1).toString().padStart(2, '0')}-${d
    .getDate()
    .toString()
    .padStart(2, '0')}`
}
