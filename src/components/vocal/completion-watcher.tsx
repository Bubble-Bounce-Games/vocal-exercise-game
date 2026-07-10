'use client'

import { useEffect, useRef } from 'react'
import { toast } from 'sonner'
import { ArrowRight } from 'lucide-react'
import { EXERCISES } from '@/lib/vocal-data'
import { useVocalStore } from '@/lib/vocal-store'

/**
 * Watches for running -> done transitions and fires an auto-suggest
 * toast recommending the next exercise (per the routine requirement).
 *
 * The sr-only live region is derived from current state (phase + logs)
 * so screen readers announce completion without a setState-in-effect.
 */
export function CompletionWatcher() {
  const phase = useVocalStore((s) => s.phase)
  const currentIndex = useVocalStore((s) => s.currentIndex)
  const logs = useVocalStore((s) => s.logs)
  const goNext = useVocalStore((s) => s.goNext)
  const prevPhase = useRef(phase)

  useEffect(() => {
    if (prevPhase.current === 'running' && phase === 'done') {
      const ex = EXERCISES[currentIndex]
      const isLast = currentIndex === EXERCISES.length - 1
      const next = EXERCISES[currentIndex + 1]

      toast.success(`${ex.name} complete`, {
        description: isLast
          ? 'That was the final exercise. Finish your session.'
          : `Up next: ${next?.name} — ${next?.focus}.`,
        duration: 6000,
        action: isLast
          ? undefined
          : {
              label: (
                <span className="inline-flex items-center gap-1">
                  Next <ArrowRight className="h-3.5 w-3.5" />
                </span>
              ),
              onClick: () => goNext(),
            },
      })
    }
    prevPhase.current = phase
  }, [phase, currentIndex, goNext])

  // Derive the screen-reader announcement from current state (no effect setState).
  const announcement =
    phase === 'done' && logs[currentIndex]?.finished
      ? (() => {
          const ex = EXERCISES[currentIndex]
          const isLast = currentIndex === EXERCISES.length - 1
          const next = EXERCISES[currentIndex + 1]
          return isLast
            ? `${ex.name} complete. That was the final exercise.`
            : `${ex.name} complete. Up next: ${next?.name} — ${next?.focus}.`
        })()
      : ''

  return (
    <div aria-live="assertive" aria-atomic="true" className="sr-only">
      {announcement}
    </div>
  )
}
