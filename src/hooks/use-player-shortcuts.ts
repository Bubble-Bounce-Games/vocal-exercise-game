'use client'

import { useEffect } from 'react'
import { useVocalStore } from '@/lib/vocal-store'

/**
 * Player keyboard shortcuts (only active in the player view):
 * - Space  → start / pause / resume
 * - N      → next exercise (when current is done) or mark complete & continue
 * - R      → reset current exercise
 * - Esc    → back to dashboard
 *
 * Shortcuts are ignored while focus is in a text input/textarea so typing
 * song notes / session notes isn't disrupted.
 */
export function usePlayerShortcuts() {
  const view = useVocalStore((s) => s.view)
  const phase = useVocalStore((s) => s.phase)
  const startExercise = useVocalStore((s) => s.startExercise)
  const pause = useVocalStore((s) => s.pause)
  const resume = useVocalStore((s) => s.resume)
  const goNext = useVocalStore((s) => s.goNext)
  const finishExercise = useVocalStore((s) => s.finishExercise)
  const resetExercise = useVocalStore((s) => s.resetExercise)
  const setView = useVocalStore((s) => s.setView)

  useEffect(() => {
    if (view !== 'player') return

    const handler = (e: KeyboardEvent) => {
      // don't interfere with typing
      const tag = (e.target as HTMLElement)?.tagName
      if (tag === 'INPUT' || tag === 'TEXTAREA' || (e.target as HTMLElement)?.isContentEditable) {
        return
      }
      if (e.metaKey || e.ctrlKey || e.altKey) return

      switch (e.key) {
        case ' ':
        case 'Spacebar': {
          e.preventDefault()
          if (phase === 'idle' || phase === 'paused') {
            startExercise()
          } else if (phase === 'running') {
            pause()
          }
          break
        }
        case 'n':
        case 'N': {
          e.preventDefault()
          if (phase === 'done') {
            goNext()
          } else if (phase === 'running' || phase === 'paused' || phase === 'idle') {
            finishExercise()
          }
          break
        }
        case 'r':
        case 'R': {
          e.preventDefault()
          resetExercise()
          break
        }
        case 'Escape': {
          e.preventDefault()
          setView('dashboard')
          break
        }
      }
    }

    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [
    view,
    phase,
    startExercise,
    pause,
    resume,
    goNext,
    finishExercise,
    resetExercise,
    setView,
  ])
}
