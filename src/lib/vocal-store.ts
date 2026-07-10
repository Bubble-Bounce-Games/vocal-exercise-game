'use client'

import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { EXERCISES, getExerciseByIndex, type ExerciseId } from '@/lib/vocal-data'

export type SessionPhase = 'idle' | 'running' | 'paused' | 'done'
export type ChimeTone = 'bell' | 'bowl' | 'ping'
export type BreathMode = 'calm' | 'energize' | 'deep'

export interface ExerciseLog {
  id: ExerciseId
  /** seconds actually completed for this exercise */
  completedSec: number
  /** optional song note for lip trills creative mode */
  songNote?: string
  finished: boolean
}

/** per-exercise duration overrides (seconds). Falls back to the default. */
export type DurationMap = Record<ExerciseId, number>

export interface SessionState {
  /** view the app is showing */
  view: 'dashboard' | 'player'
  /** index into EXERCISES */
  currentIndex: number
  /** seconds remaining in the current exercise */
  remainingSec: number
  phase: SessionPhase
  /** per-exercise logs */
  logs: ExerciseLog[]
  /** song note being typed for the current trills exercise */
  currentSongNote: string
  /** settings (persisted) */
  keepAwake: boolean
  soundOn: boolean
  chimeTone: ChimeTone
  breathPacerOn: boolean
  breathMode: BreathMode
  /** soft tone on each breath phase transition (persisted) */
  breathSoundOn: boolean
  /** per-exercise duration overrides (persisted) */
  exerciseDurations: DurationMap
  /** daily practice goal in minutes (persisted) */
  dailyGoalMin: number
  /** free-text note being typed for the current session */
  currentNote: string
  /** session started/ended timestamps (ms) */
  startedAt: number | null
  endedAt: number | null

  /* actions */
  beginSession: () => void
  startExercise: () => void
  pause: () => void
  resume: () => void
  resetExercise: () => void
  goTo: (index: number) => void
  goNext: () => void
  tick: () => void
  finishExercise: () => void
  endSession: () => void
  resetAll: () => void
  setKeepAwake: (v: boolean) => void
  setSoundOn: (v: boolean) => void
  setChimeTone: (v: ChimeTone) => void
  setBreathPacerOn: (v: boolean) => void
  setBreathMode: (v: BreathMode) => void
  setBreathSoundOn: (v: boolean) => void
  setExerciseDuration: (id: ExerciseId, sec: number) => void
  resetExerciseDurations: () => void
  setDailyGoalMin: (v: number) => void
  setSongNote: (v: string) => void
  setCurrentNote: (v: string) => void
  setView: (v: 'dashboard' | 'player') => void
  openExercise: (index: number) => void
}

/** effective duration for an exercise index, honoring overrides */
export const exerciseSec = (state: SessionState, index: number): number => {
  const ex = EXERCISES[index]
  if (!ex) return 0
  return state.exerciseDurations[ex.id] ?? ex.durationSec
}

export const totalSessionSec = (state: Pick<SessionState, 'exerciseDurations'>): number =>
  EXERCISES.reduce((sum, e) => sum + (state.exerciseDurations[e.id] ?? e.durationSec), 0)

export const DEFAULT_DURATIONS: DurationMap = {
  siren: EXERCISES[0].durationSec,
  trills: EXERCISES[1].durationSec,
  yawn: EXERCISES[2].durationSec,
}

function blankLogs() {
  return EXERCISES.map((e) => ({
    id: e.id,
    completedSec: 0,
    finished: false,
  }))
}

export const useVocalStore = create<SessionState>()(
  persist(
    (set, get) => ({
      view: 'dashboard',
      currentIndex: 0,
      remainingSec: DEFAULT_DURATIONS.siren,
      phase: 'idle',
      logs: blankLogs(),
      currentSongNote: '',
      keepAwake: false,
      soundOn: true,
      chimeTone: 'bell',
      breathPacerOn: false,
      breathMode: 'calm',
      breathSoundOn: false,
      exerciseDurations: { ...DEFAULT_DURATIONS },
      dailyGoalMin: 9,
      currentNote: '',
      startedAt: null,
      endedAt: null,

      beginSession: () =>
        set({
          view: 'player',
          currentIndex: 0,
          remainingSec: get().exerciseDurations.siren,
          phase: 'idle',
          logs: blankLogs(),
          currentSongNote: '',
          currentNote: '',
          startedAt: Date.now(),
          endedAt: null,
        }),

      openExercise: (index) =>
        set((s) => {
          const ex = getExerciseByIndex(index)
          if (!ex) return {}
          const log = s.logs[index]
          const dur = s.exerciseDurations[ex.id] ?? ex.durationSec
          return {
            view: 'player',
            currentIndex: index,
            remainingSec: log?.finished ? 0 : dur - (log?.completedSec ?? 0),
            phase: log?.finished ? 'done' : 'idle',
          }
        }),

      startExercise: () => {
        const { phase } = get()
        if (phase === 'running') return
        set({ phase: 'running', startedAt: get().startedAt ?? Date.now() })
      },

      pause: () => {
        if (get().phase !== 'running') return
        set({ phase: 'paused' })
      },

      resume: () => {
        if (get().phase !== 'paused') return
        set({ phase: 'running' })
      },

      resetExercise: () =>
        set((s) => {
          const ex = EXERCISES[s.currentIndex]
          const dur = s.exerciseDurations[ex.id] ?? ex.durationSec
          return {
            remainingSec: dur,
            phase: 'idle',
            logs: s.logs.map((l, i) =>
              i === s.currentIndex ? { ...l, completedSec: 0, finished: false } : l,
            ),
          }
        }),

      goTo: (index) =>
        set((s) => {
          const ex = getExerciseByIndex(index)
          if (!ex) return {}
          const log = s.logs[index]
          const dur = s.exerciseDurations[ex.id] ?? ex.durationSec
          return {
            currentIndex: index,
            remainingSec: log?.finished ? 0 : dur - (log?.completedSec ?? 0),
            phase: log?.finished ? 'done' : 'idle',
          }
        }),

      goNext: () => {
        const { currentIndex } = get()
        const next = currentIndex + 1
        if (next >= EXERCISES.length) {
          // session complete
          set({ phase: 'done', endedAt: Date.now(), view: 'player' })
          return
        }
        get().goTo(next)
      },

      tick: () => {
        const { phase, remainingSec, currentIndex, logs, soundOn } = get()
        if (phase !== 'running') return
        if (remainingSec <= 0) return

        const next = remainingSec - 1
        const ex = EXERCISES[currentIndex]
        const dur = get().exerciseDurations[ex.id] ?? ex.durationSec

        if (next <= 0) {
          // exercise finished
          const isLast = currentIndex === EXERCISES.length - 1
          set({
            remainingSec: 0,
            phase: 'done',
            endedAt: isLast ? Date.now() : get().endedAt,
            logs: logs.map((l, i) =>
              i === currentIndex
                ? {
                    ...l,
                    completedSec: dur,
                    finished: true,
                    songNote:
                      ex.id === 'trills' ? get().currentSongNote.trim() || undefined : l.songNote,
                  }
                : l,
            ),
          })
          void soundOn
        } else {
          set({
            remainingSec: next,
            logs: logs.map((l, i) =>
              i === currentIndex ? { ...l, completedSec: dur - next } : l,
            ),
          })
        }
      },

      finishExercise: () => {
        const { currentIndex, logs, currentSongNote } = get()
        const ex = EXERCISES[currentIndex]
        const dur = get().exerciseDurations[ex.id] ?? ex.durationSec
        const isLast = currentIndex === EXERCISES.length - 1
        const allFinishedAfter = logs.every(
          (l, i) => i === currentIndex || l.finished,
        )
        set({
          remainingSec: 0,
          phase: 'done',
          endedAt: isLast && allFinishedAfter ? Date.now() : get().endedAt,
          logs: logs.map((l, i) =>
            i === currentIndex
              ? {
                  ...l,
                  completedSec: dur,
                  finished: true,
                  songNote:
                    ex.id === 'trills' ? currentSongNote.trim() || undefined : l.songNote,
                }
              : l,
          ),
        })
      },

      endSession: () =>
        set({
          phase: 'done',
          endedAt: Date.now(),
          logs: get().logs.map((l) => ({ ...l, finished: true })),
        }),

      resetAll: () =>
        set({
          view: 'dashboard',
          currentIndex: 0,
          remainingSec: get().exerciseDurations.siren,
          phase: 'idle',
          logs: blankLogs(),
          currentSongNote: '',
          currentNote: '',
          startedAt: null,
          endedAt: null,
        }),

      setKeepAwake: (v) => set({ keepAwake: v }),
      setSoundOn: (v) => set({ soundOn: v }),
      setChimeTone: (v) => set({ chimeTone: v }),
      setBreathPacerOn: (v) => set({ breathPacerOn: v }),
      setBreathMode: (v) => set({ breathMode: v }),
      setBreathSoundOn: (v) => set({ breathSoundOn: v }),
      setExerciseDuration: (id, sec) =>
        set((s) => ({
          exerciseDurations: {
            ...s.exerciseDurations,
            [id]: Math.min(600, Math.max(30, Math.round(sec))),
          },
          // if we're idle on that exercise, update remaining time too
          remainingSec:
            s.currentIndex === EXERCISES.findIndex((e) => e.id === id) && s.phase === 'idle'
              ? Math.min(600, Math.max(30, Math.round(sec)))
              : s.remainingSec,
        })),
      resetExerciseDurations: () => set({ exerciseDurations: { ...DEFAULT_DURATIONS } }),
      setDailyGoalMin: (v) => set({ dailyGoalMin: Math.min(120, Math.max(1, Math.round(v))) }),
      setSongNote: (v) => set({ currentSongNote: v }),
      setCurrentNote: (v) => set({ currentNote: v }),
      setView: (v) => set({ view: v }),
    }),
    {
      name: 'vocalis-session',
      partialize: (s) => ({
        keepAwake: s.keepAwake,
        soundOn: s.soundOn,
        chimeTone: s.chimeTone,
        breathPacerOn: s.breathPacerOn,
        breathMode: s.breathMode,
        breathSoundOn: s.breathSoundOn,
        exerciseDurations: s.exerciseDurations,
        dailyGoalMin: s.dailyGoalMin,
        // we deliberately do NOT persist mid-run timer/phase to avoid drift
        // across reloads; only settings persist.
      }),
    },
  ),
)
