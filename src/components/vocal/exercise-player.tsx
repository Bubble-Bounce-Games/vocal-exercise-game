'use client'

import * as React from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  Check,
  Music2,
  Pause,
  PenLine,
  Play,
  RotateCcw,
  Sparkles,
  X,
} from 'lucide-react'
import { EXERCISES, getDailyTips, getDailyKeyTip, type Exercise } from '@/lib/vocal-data'
import { useVocalStore } from '@/lib/vocal-store'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { SirenWave } from './siren-wave'
import { LipTrillVisual } from './lip-trill-visual'
import { YawnVisual } from './yawn-visual'
import { BreathingPacer } from './breathing-pacer'
import { ShortcutsHelp } from './shortcuts-help'

function fmt(totalSec: number) {
  const m = Math.floor(totalSec / 60)
  const s = Math.floor(totalSec % 60)
  return `${m}:${s.toString().padStart(2, '0')}`
}

function Kbd({ children }: { children: React.ReactNode }) {
  return (
    <kbd className="inline-flex h-5 min-w-5 items-center justify-center rounded border border-border/60 bg-background/60 px-1.5 font-mono text-[9px] font-medium text-foreground/70">
      {children}
    </kbd>
  )
}

function ExerciseVisual({ id, active }: { id: Exercise['id']; active: boolean }) {
  if (id === 'siren') return <SirenWave active={active} />
  if (id === 'trills') return <LipTrillVisual active={active} />
  return <YawnVisual active={active} />
}

function TimerRing({
  progress,
  accent,
  children,
}: {
  progress: number // 0..1
  accent: string
  children: React.ReactNode
}) {
  const R = 132
  const C = 2 * Math.PI * R
  return (
    <div className="relative mx-auto h-[300px] w-[300px] sm:h-[340px] sm:w-[340px]">
      <svg viewBox="0 0 300 300" className="h-full w-full -rotate-90">
        <defs>
          <linearGradient id="ringGrad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor={accent} stopOpacity={0.95} />
            <stop offset="100%" stopColor={accent} stopOpacity={0.55} />
          </linearGradient>
        </defs>
        <circle
          cx="150"
          cy="150"
          r={R}
          fill="none"
          stroke="color-mix(in oklch, var(--muted-foreground) 18%, transparent)"
          strokeWidth={10}
        />
        <motion.circle
          cx="150"
          cy="150"
          r={R}
          fill="none"
          stroke="url(#ringGrad)"
          strokeWidth={10}
          strokeLinecap="round"
          strokeDasharray={C}
          strokeDashoffset={C}
          initial={false}
          animate={{ strokeDashoffset: C * (1 - progress) }}
          transition={{ duration: 0.6, ease: 'easeOut' }}
          style={{ filter: `drop-shadow(0 0 12px ${accent})` }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        {children}
      </div>
    </div>
  )
}

export function ExercisePlayer() {
  const view = useVocalStore((s) => s.view)
  const currentIndex = useVocalStore((s) => s.currentIndex)
  const remainingSec = useVocalStore((s) => s.remainingSec)
  const phase = useVocalStore((s) => s.phase)
  const logs = useVocalStore((s) => s.logs)
  const currentSongNote = useVocalStore((s) => s.currentSongNote)

  const startExercise = useVocalStore((s) => s.startExercise)
  const pause = useVocalStore((s) => s.pause)
  const resume = useVocalStore((s) => s.resume)
  const goNext = useVocalStore((s) => s.goNext)
  const resetExercise = useVocalStore((s) => s.resetExercise)
  const setView = useVocalStore((s) => s.setView)
  const setSongNote = useVocalStore((s) => s.setSongNote)
  const finishExercise = useVocalStore((s) => s.finishExercise)
  const beginSession = useVocalStore((s) => s.beginSession)
  const resetAll = useVocalStore((s) => s.resetAll)
  const goDashboard = React.useCallback(() => setView('dashboard'), [setView])

  const ex = EXERCISES[currentIndex]
  const exerciseDurations = useVocalStore((s) => s.exerciseDurations)
  const breathPacerOn = useVocalStore((s) => s.breathPacerOn)
  const breathMode = useVocalStore((s) => s.breathMode)
  const accent = `var(${ex.accentVar})`
  const isLast = currentIndex === EXERCISES.length - 1
  const sessionComplete = phase === 'done' && logs.every((l) => l.finished)

  const running = phase === 'running'
  const paused = phase === 'paused'
  const done = phase === 'done'

  const curDur = exerciseDurations[ex.id] ?? ex.durationSec
  const progress = curDur > 0 ? 1 - remainingSec / curDur : 0

  return (
    <AnimatePresence mode="wait">
      {view === 'player' && (
        <motion.section
          key="player"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -12 }}
          transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
          className="mx-auto w-full max-w-3xl px-4 pb-28 pt-8 sm:pt-10"
        >
          {/* top bar */}
          <div className="mb-6 flex items-center justify-between">
            <button
              onClick={() => setView('dashboard')}
              className="inline-flex items-center gap-1.5 text-sm text-muted-foreground transition hover:text-foreground"
            >
              <ArrowLeft className="h-4 w-4" />
              Routine
            </button>
            <div className="flex items-center gap-3">
              <span className="text-[11px] font-medium uppercase tracking-[0.18em] text-muted-foreground">
                Exercise {currentIndex + 1} / {EXERCISES.length}
              </span>
              <ShortcutsHelp show={!sessionComplete} />
            </div>
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={ex.id + String(sessionComplete)}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -16 }}
              transition={{ duration: 0.3 }}
            >
              {sessionComplete ? (
                <SessionCompleteCard
                  onRestart={() => {
                    resetAll()
                    beginSession()
                  }}
                  onExit={goDashboard}
                  logs={logs}
                />
              ) : (
                <>
                  {/* header */}
                  <div className="mb-2 flex items-center gap-3">
                    <span
                      className="flex h-12 w-12 items-center justify-center rounded-2xl border border-border/60"
                      style={{ background: `color-mix(in oklch, ${accent} 18%, transparent)` }}
                    >
                      <ex.icon className="h-5 w-5" style={{ color: accent }} />
                    </span>
                    <div>
                      <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-muted-foreground">
                        {ex.focus}
                      </p>
                      <h2 className="font-display text-2xl font-medium">{ex.name}</h2>
                    </div>
                  </div>

                  {/* visual */}
                  <div className="relative mb-4 overflow-hidden rounded-3xl border border-border/50 bg-card/40 p-3">
                    <ExerciseVisual id={ex.id} active={running} />
                    {done && (
                      <div className="absolute inset-0 flex items-center justify-center bg-background/70 backdrop-blur-sm">
                        <motion.div
                          initial={{ scale: 0.8, opacity: 0 }}
                          animate={{ scale: 1, opacity: 1 }}
                          className="flex items-center gap-2 rounded-full border border-border/70 bg-card px-4 py-2 text-sm font-medium"
                          style={{ color: accent }}
                        >
                          <Check className="h-4 w-4" /> Complete
                        </motion.div>
                      </div>
                    )}
                  </div>

                  {/* timer ring */}
                  <TimerRing progress={progress} accent={accent}>
                    <span className="text-[11px] font-medium uppercase tracking-[0.2em] text-muted-foreground">
                      {done ? 'Finished' : running ? 'Remaining' : paused ? 'Paused' : 'Ready'}
                    </span>
                    <span
                      className="mt-1 font-display text-6xl font-light tabular-nums tracking-tight"
                      aria-live="polite"
                      aria-atomic="true"
                      role="timer"
                      aria-label={`Time remaining: ${fmt(remainingSec)} of ${fmt(curDur)}`}
                    >
                      {fmt(remainingSec)}
                    </span>
                    <span className="mt-1 text-xs text-muted-foreground">
                      of {fmt(curDur)}
                    </span>
                  </TimerRing>

                  {/* breathing pacer (optional) */}
                  {breathPacerOn && !done && (
                    <motion.div
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="mt-2 flex justify-center"
                    >
                      <BreathingPacer
                        mode={breathMode}
                        running={running}
                        accent={accent}
                      />
                    </motion.div>
                  )}

                  {/* controls */}
                  <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
                    {!done && (
                      <>
                        {running ? (
                          <Button
                            size="lg"
                            variant="secondary"
                            onClick={pause}
                            className="h-12 rounded-full px-6"
                          >
                            <Pause className="mr-2 h-4 w-4" /> Pause
                          </Button>
                        ) : (
                          <Button
                            size="lg"
                            onClick={startExercise}
                            className="h-12 rounded-full px-8 shadow-lg"
                            style={{ boxShadow: `0 14px 40px -14px ${accent}` }}
                          >
                            <Play className="mr-2 h-4 w-4" />
                            {paused ? 'Resume' : 'Start exercise'}
                          </Button>
                        )}
                        <Button
                          size="lg"
                          variant="ghost"
                          onClick={resetExercise}
                          className="h-12 rounded-full px-5 text-muted-foreground"
                        >
                          <RotateCcw className="mr-2 h-4 w-4" /> Reset
                        </Button>
                      </>
                    )}

                    {done && (
                      <Button
                        size="lg"
                        onClick={goNext}
                        className="h-12 rounded-full px-7 shadow-lg"
                        style={{ boxShadow: `0 14px 40px -14px ${accent}` }}
                      >
                        {isLast ? 'Finish session' : 'Next exercise'}
                        <ArrowRight className="ml-2 h-4 w-4" />
                      </Button>
                    )}
                  </div>

                  {/* keyboard shortcuts hint */}
                  <div className="mt-4 flex flex-wrap items-center justify-center gap-2 text-[10px] text-muted-foreground/70">
                    <Kbd>Space</Kbd>
                    <span>{running ? 'pause' : paused ? 'resume' : 'start'}</span>
                    <span className="mx-1 opacity-40">·</span>
                    <Kbd>N</Kbd>
                    <span>{done ? 'next' : 'complete'}</span>
                    <span className="mx-1 opacity-40">·</span>
                    <Kbd>R</Kbd>
                    <span>reset</span>
                    <span className="mx-1 opacity-40">·</span>
                    <Kbd>Esc</Kbd>
                    <span>exit</span>
                  </div>

                  {/* key tip */}
                  <div
                    className="mt-7 rounded-2xl border p-4"
                    style={{
                      borderColor: `color-mix(in oklch, ${accent} 30%, transparent)`,
                      background: `color-mix(in oklch, ${accent} 8%, var(--card))`,
                    }}
                  >
                    <div className="flex items-start gap-3">
                      <Sparkles className="mt-0.5 h-4 w-4 shrink-0" style={{ color: accent }} />
                      <p className="text-sm leading-relaxed text-foreground/90">{getDailyKeyTip(ex)}</p>
                    </div>
                  </div>

                  {/* creative mode for lip trills */}
                  {ex.id === 'trills' && (
                    <div className="mt-4 rounded-2xl border border-border/60 bg-card/40 p-4">
                      <label className="mb-2 flex items-center gap-2 text-sm font-medium">
                        <Music2 className="h-4 w-4" style={{ color: accent }} />
                        Creative mode — track your song
                      </label>
                      <Input
                        value={currentSongNote}
                        onChange={(e) => setSongNote(e.target.value)}
                        placeholder="e.g. “Somewhere Over the Rainbow”"
                        className="bg-background/60"
                      />
                      <p className="mt-2 text-xs text-muted-foreground">
                        Trills over a familiar melody help anchor placement. We’ll log it with this
                        exercise.
                      </p>
                    </div>
                  )}

                  {/* tips checklist */}
                  <div className="mt-4 rounded-2xl border border-border/60 bg-card/40 p-4">
                    <div className="mb-3 flex items-center justify-between">
                      <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-muted-foreground">
                        Coaching cues
                      </p>
                      <span className="inline-flex items-center gap-1 rounded-full border border-border/50 bg-background/40 px-2 py-0.5 text-[9px] font-medium uppercase tracking-[0.12em] text-muted-foreground">
                        <Calendar className="h-2.5 w-2.5" /> Today
                      </span>
                    </div>
                    <ul className="grid gap-2.5">
                      {getDailyTips(ex).map((tip, i) => (
                        <li key={i} className="flex items-start gap-2.5 text-sm">
                          <span
                            className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full"
                            style={{ background: accent }}
                          />
                          <span className="text-foreground/85">{tip}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* skip to next (manual) */}
                  {!done && (
                    <button
                      onClick={finishExercise}
                      className="mx-auto mt-5 block text-xs text-muted-foreground underline-offset-4 transition hover:text-foreground hover:underline"
                    >
                      Mark complete &amp; continue
                    </button>
                  )}
                </>
              )}
            </motion.div>
          </AnimatePresence>
        </motion.section>
      )}
    </AnimatePresence>
  )
}

function SessionCompleteCard({
  onRestart,
  onExit,
  logs,
}: {
  onRestart: () => void
  onExit: () => void
  logs: ReturnType<typeof useVocalStore.getState>['logs']
}) {
  const exerciseDurations = useVocalStore((s) => s.exerciseDurations)
  const currentNote = useVocalStore((s) => s.currentNote)
  const setCurrentNote = useVocalStore((s) => s.setCurrentNote)
  const total = EXERCISES.reduce(
    (s, e) => s + (exerciseDurations[e.id] ?? e.durationSec),
    0,
  )
  const done = logs.reduce((s, l) => s + l.completedSec, 0)
  const pct = total > 0 ? Math.round((done / total) * 100) : 0
  return (
    <div className="rounded-3xl border border-border/60 bg-card/50 p-8 text-center backdrop-blur">
      <motion.div
        initial={{ scale: 0.6, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: 'spring', stiffness: 200, damping: 16 }}
        className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full"
        style={{
          background: 'linear-gradient(135deg, var(--siren), var(--trill) 55%, var(--yawn))',
        }}
      >
        <Check className="h-8 w-8 text-white" />
      </motion.div>
      <h2 className="font-display text-3xl font-light">Session complete</h2>
      <p className="mx-auto mt-3 max-w-md text-sm text-muted-foreground">
        You trained for {fmt(done)} across all three exercises. Consistency compounds —
        come back tomorrow.
      </p>
      <div className="mx-auto mt-6 max-w-xs">
        <div className="h-2 overflow-hidden rounded-full bg-muted">
          <motion.div
            className="h-full rounded-full"
            style={{ background: 'linear-gradient(90deg, var(--siren), var(--trill) 50%, var(--yawn))' }}
            initial={{ width: 0 }}
            animate={{ width: `${pct}%` }}
            transition={{ duration: 0.8, ease: 'easeOut' }}
          />
        </div>
        <p className="mt-2 text-xs text-muted-foreground">{pct}% of routine</p>
      </div>

      {/* session note */}
      <div className="mx-auto mt-6 max-w-md text-left">
        <label className="mb-1.5 flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-[0.14em] text-muted-foreground">
          <PenLine className="h-3.5 w-3.5" />
          Session note <span className="font-normal lowercase text-muted-foreground/60">(optional)</span>
        </label>
        <textarea
          value={currentNote}
          onChange={(e) => setCurrentNote(e.target.value)}
          placeholder="How did your voice feel today? Any breakthroughs or tension?"
          rows={3}
          maxLength={500}
          className="w-full resize-none rounded-xl border border-border/50 bg-background/50 px-3.5 py-2.5 text-sm text-foreground placeholder:text-muted-foreground/60 focus:border-[var(--siren)]/50 focus:outline-none focus:ring-2 focus:ring-[var(--siren)]/20"
        />
        <p className="mt-1 text-right text-[10px] text-muted-foreground/60">
          {currentNote.length}/500
        </p>
      </div>

      <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
        <Button size="lg" onClick={onRestart} className="h-12 rounded-full px-7">
          <RotateCcw className="mr-2 h-4 w-4" /> Train again
        </Button>
        <Button
          size="lg"
          variant="ghost"
          onClick={onExit}
          className="h-12 rounded-full px-6 text-muted-foreground"
        >
          <X className="mr-2 h-4 w-4" /> Back to dashboard
        </Button>
      </div>
    </div>
  )
}
