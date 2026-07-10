'use client'

import * as React from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { CalendarDays, Download, Flame, FileJson, PenLine, Timer, Trash2 } from 'lucide-react'
import { EXERCISES } from '@/lib/vocal-data'
import { useVocalStore } from '@/lib/vocal-store'
import { useSessionHistory, type SessionRecord } from '@/hooks/use-sessions'
import { Button } from '@/components/ui/button'
import { ScrollReveal } from './scroll-reveal'
import { StreakHeatmap } from './streak-heatmap'
import { DailyGoalCard } from './daily-goal-card'
import { cn } from '@/lib/utils'

function fmtMin(sec: number) {
  const m = Math.floor(sec / 60)
  const s = Math.floor(sec % 60)
  if (m === 0) return `${s}s`
  return s ? `${m}m ${s}s` : `${m}m`
}

function relDay(iso: string) {
  const d = new Date(iso)
  const now = new Date()
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime()
  const startOfDay = new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime()
  const diffDays = Math.round((startOfToday - startOfDay) / 86_400_000)
  if (diffDays === 0) return 'Today'
  if (diffDays === 1) return 'Yesterday'
  if (diffDays < 7) return `${diffDays} days ago`
  return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' })
}

export function StatsPanel() {
  const { data: sessions = [], isLoading } = useSessionHistory()
  const logs = useVocalStore((s) => s.logs)
  const endedAt = useVocalStore((s) => s.endedAt)
  const startedAt = useVocalStore((s) => s.startedAt)
  const resetAll = useVocalStore((s) => s.resetAll)
  const queryClient = useQueryClient()

  const saveMutation = useMutation({
    mutationFn: async () => {
      // read fresh state at call time to avoid stale closures
      const state = useVocalStore.getState()
      const durationSec = state.logs.reduce((s, l) => s + l.completedSec, 0)
      const payload = {
        date: new Date().toISOString(),
        durationSec,
        note: state.currentNote.trim() || null,
        // record whether the daily goal was met with this session
        goalMet: durationSec / 60 >= state.dailyGoalMin,
        exercises: EXERCISES.map((e, i) => ({
          id: e.id,
          name: e.name,
          completedSec: state.logs[i]?.completedSec ?? 0,
          songNote: e.id === 'trills' ? state.logs[i]?.songNote?.trim() || null : null,
        })),
      }
      const res = await fetch('/api/sessions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })
      if (!res.ok) throw new Error('save failed')
      return res.json()
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['sessions'] })
      queryClient.invalidateQueries({ queryKey: ['daily-records'] })
      // clear the just-finished session state so the save button disappears
      resetAll()
    },
  })

  const justFinished = endedAt !== null && startedAt !== null

  const totalSessions = sessions.length
  const totalMinutes = Math.round(
    sessions.reduce((s, r) => s + r.durationSec, 0) / 60,
  )
  // streak: consecutive days with at least one session up to today
  const streak = React.useMemo(() => computeStreak(sessions), [sessions])

  const canSave = justFinished && !saveMutation.isPending && !saveMutation.isSuccess

  return (
    <section id="stats" className="mx-auto w-full max-w-5xl px-5 py-16">
      <ScrollReveal className="mb-8 flex items-end justify-between gap-4">
        <div>
          <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-muted-foreground">
            Your practice
          </p>
          <h2 className="font-display text-3xl font-light sm:text-4xl">History & streak</h2>
        </div>
      </ScrollReveal>

      <ScrollReveal className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <StatTile icon={<Flame className="h-4 w-4 text-[var(--siren)]" />} label="Day streak" value={`${streak}`} />
        <StatTile icon={<CalendarDays className="h-4 w-4 text-[var(--trill)]" />} label="Sessions" value={`${totalSessions}`} />
        <StatTile icon={<Timer className="h-4 w-4 text-[var(--yawn)]" />} label="Minutes trained" value={`${totalMinutes}`} />
        <StatTile
          icon={<Timer className="h-4 w-4 text-foreground/70" />}
          label="This session"
          value={
            justFinished
              ? fmtMin(logs.reduce((s, l) => s + l.completedSec, 0))
              : '—'
          }
        />
      </ScrollReveal>

      <ScrollReveal className="mt-5">
        <DailyGoalCard />
      </ScrollReveal>

      <ScrollReveal className="mt-5">
        <StreakHeatmap />
      </ScrollReveal>

      {canSave && (
        <ScrollReveal className="mt-5">
          <div className="flex flex-col items-center justify-between gap-3 rounded-2xl border border-[var(--siren)]/30 bg-[var(--siren)]/[0.06] p-4 sm:flex-row">
            <p className="text-sm text-foreground/85">
              You just finished a session. Save it to your history.
            </p>
            <Button
              onClick={() => saveMutation.mutate()}
              disabled={saveMutation.isPending}
              className="rounded-full"
            >
              {saveMutation.isPending ? 'Saving…' : 'Save session'}
            </Button>
          </div>
        </ScrollReveal>
      )}

      <ScrollReveal className="mt-8">
        <div className="rounded-3xl border border-border/50 bg-card/40 backdrop-blur">
          <div className="flex items-center justify-between gap-3 border-b border-border/50 px-5 py-4">
            <h3 className="text-sm font-medium">Recent sessions</h3>
            {sessions.length > 0 && (
              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => exportCsv(sessions)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-border/50 px-2.5 py-1.5 text-[11px] font-medium text-muted-foreground transition hover:bg-card/60 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  aria-label="Export sessions as CSV"
                >
                  <Download className="h-3.5 w-3.5" /> CSV
                </button>
                <button
                  onClick={() => exportJson(sessions)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-border/50 px-2.5 py-1.5 text-[11px] font-medium text-muted-foreground transition hover:bg-card/60 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  aria-label="Export sessions as JSON"
                >
                  <FileJson className="h-3.5 w-3.5" /> JSON
                </button>
              </div>
            )}
          </div>
          <div className="max-h-96 overflow-y-auto thin-scroll">
            {isLoading ? (
              <div className="p-6 text-sm text-muted-foreground">Loading…</div>
            ) : sessions.length === 0 ? (
              <div className="p-8 text-center">
                <p className="text-sm text-muted-foreground">
                  No saved sessions yet. Finish your first routine and save it here.
                </p>
              </div>
            ) : (
              <ul className="divide-y divide-border/50">
                {sessions.map((s) => (
                  <SessionRow key={s.id} record={s} />
                ))}
              </ul>
            )}
          </div>
        </div>
      </ScrollReveal>
    </section>
  )
}

function exportJson(sessions: SessionRecord[]) {
  const blob = new Blob([JSON.stringify(sessions, null, 2)], {
    type: 'application/json',
  })
  triggerDownload(blob, `vocalis-sessions-${stamp()}.json`)
}

function exportCsv(sessions: SessionRecord[]) {
  const header = [
    'date',
    'duration_sec',
    'duration_min',
    'exercise_id',
    'exercise_name',
    'completed_sec',
    'song_note',
  ]
  const rows: string[] = [header.join(',')]
  for (const s of sessions) {
    for (const e of s.exercises) {
      rows.push(
        [
          s.date,
          s.durationSec,
          (s.durationSec / 60).toFixed(1),
          e.id,
          quote(e.name),
          e.completedSec,
          quote(e.songNote ?? ''),
        ].join(','),
      )
    }
  }
  const blob = new Blob([rows.join('\n')], { type: 'text/csv;charset=utf-8' })
  triggerDownload(blob, `vocalis-sessions-${stamp()}.csv`)
}

function quote(s: string): string {
  return `"${s.replace(/"/g, '""')}"`
}

function stamp(): string {
  const d = new Date()
  return `${d.getFullYear()}${(d.getMonth() + 1).toString().padStart(2, '0')}${d
    .getDate()
    .toString()
    .padStart(2, '0')}`
}

function triggerDownload(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

function StatTile({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode
  label: string
  value: string
}) {
  return (
    <div className="rounded-2xl border border-border/50 bg-card/40 p-4 backdrop-blur">
      <div className="mb-2 flex items-center gap-1.5 text-[11px] uppercase tracking-[0.14em] text-muted-foreground">
        {icon}
        {label}
      </div>
      <div className="font-display text-2xl font-light tabular-nums">{value}</div>
    </div>
  )
}

function SessionRow({ record }: { record: SessionRecord }) {
  const queryClient = useQueryClient()
  const [confirming, setConfirming] = React.useState(false)

  const del = async () => {
    try {
      await fetch(`/api/sessions/${record.id}`, { method: 'DELETE' })
      await queryClient.invalidateQueries({ queryKey: ['sessions'] })
    } catch {
      /* ignore */
    }
  }

  return (
    <li className="group px-5 py-4">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <span className="text-sm font-medium">{relDay(record.date)}</span>
          <span className="text-xs text-muted-foreground">
            {new Date(record.date).toLocaleTimeString(undefined, {
              hour: 'numeric',
              minute: '2-digit',
            })}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs tabular-nums text-muted-foreground">
            {fmtMin(record.durationSec)}
          </span>
          {confirming ? (
            <span className="flex items-center gap-1">
              <button
                onClick={del}
                className="rounded-md bg-destructive/15 px-2 py-1 text-[10px] font-medium text-destructive transition hover:bg-destructive/25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-destructive"
              >
                Delete
              </button>
              <button
                onClick={() => setConfirming(false)}
                className="rounded-md px-2 py-1 text-[10px] text-muted-foreground transition hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                Cancel
              </button>
            </span>
          ) : (
            <button
              onClick={() => setConfirming(true)}
              aria-label={`Delete session from ${relDay(record.date)}`}
              className="rounded-md p-1 text-muted-foreground/50 opacity-0 transition hover:bg-card/60 hover:text-destructive focus-visible:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring group-hover:opacity-100"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>
      <div className="mt-3 flex flex-wrap gap-1.5">
        {record.exercises.map((e) => {
          const ex = EXERCISES.find((x) => x.id === e.id)
          if (!ex) return null
          return (
            <span
              key={e.id}
              className={cn(
                'inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px]',
              )}
              style={{
                borderColor: `color-mix(in oklch, var(${ex.accentVar}) 30%, transparent)`,
                color: `var(${ex.accentVar})`,
                background: `color-mix(in oklch, var(${ex.accentVar}) 8%, transparent)`,
              }}
              title={e.songNote ? `Song: ${e.songNote}` : ex.name}
            >
              <ex.icon className="h-3 w-3" />
              {ex.name.split(' ')[0]}
              {e.songNote ? ` · ${e.songNote}` : ''}
            </span>
          )
        })}
      </div>
      {record.note && (
        <p className="mt-2.5 flex items-start gap-1.5 text-xs italic text-muted-foreground/80">
          <PenLine className="mt-0.5 h-3 w-3 shrink-0 text-[var(--siren)]/60" />
          <span className="line-clamp-2">{record.note}</span>
        </p>
      )}
    </li>
  )
}

function computeStreak(sessions: SessionRecord[]): number {
  if (sessions.length === 0) return 0
  const days = new Set(
    sessions.map((s) => {
      const d = new Date(s.date)
      return `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`
    }),
  )
  let streak = 0
  const cursor = new Date()
  // allow today or yesterday to start the streak
  for (let i = 0; i < 400; i++) {
    const key = `${cursor.getFullYear()}-${cursor.getMonth()}-${cursor.getDate()}`
    if (days.has(key)) {
      streak++
      cursor.setDate(cursor.getDate() - 1)
    } else if (i === 0) {
      // no session today — streak can still continue from yesterday
      cursor.setDate(cursor.getDate() - 1)
    } else {
      break
    }
  }
  return streak
}
