'use client'

import { useEffect, useState, useSyncExternalStore } from 'react'
import { useVocalStore } from '@/lib/vocal-store'

interface WakeLockSentinelLike {
  released: boolean
  release: () => Promise<void>
  addEventListener: (type: 'release', cb: () => void) => void
}

interface NavigatorWithWakeLock extends Navigator {
  wakeLock?: {
    request: (type: 'screen') => Promise<WakeLockSentinelLike>
  }
}

// Stable, module-level callbacks for useSyncExternalStore (must be
// referentially stable and return a cached primitive to avoid the
// "getSnapshot should be cached" infinite-loop error).
const subscribeWakeLockSupport = () => () => {}
const getWakeLockSupport = (): boolean =>
  typeof navigator !== 'undefined' &&
  !!(navigator as NavigatorWithWakeLock).wakeLock
const getWakeLockSupportServer = (): boolean => false

/**
 * Keeps the screen awake while a session is running, gated by the
 * user-facing `keepAwake` setting. Uses the Screen Wake Lock API.
 */
export function useWakeLock() {
  const keepAwake = useVocalStore((s) => s.keepAwake)
  const phase = useVocalStore((s) => s.phase)
  const [active, setActive] = useState(false)

  // Detect wake-lock support without calling setState in an effect.
  const supported = useSyncExternalStore(
    subscribeWakeLockSupport,
    getWakeLockSupport,
    getWakeLockSupportServer,
  )

  useEffect(() => {
    const nav = navigator as NavigatorWithWakeLock
    if (!nav.wakeLock) return

    let sentinel: WakeLockSentinelLike | null = null
    let cancelled = false

    const wantLock = keepAwake && phase === 'running'

    async function acquire() {
      try {
        sentinel = await nav.wakeLock!.request('screen')
        sentinel.addEventListener('release', () => {
          setActive(false)
        })
        if (!cancelled) setActive(true)
        else void sentinel.release()
      } catch {
        setActive(false)
      }
    }

    function release() {
      if (sentinel && !sentinel.released) {
        void sentinel.release()
      }
      setActive(false)
    }

    if (wantLock) {
      void acquire()
    } else {
      release()
    }

    // re-acquire on visibility return (browsers drop the lock on tab hide)
    const onVisible = () => {
      if (document.visibilityState === 'visible' && keepAwake && phase === 'running') {
        void acquire()
      }
    }
    document.addEventListener('visibilitychange', onVisible)

    return () => {
      cancelled = true
      document.removeEventListener('visibilitychange', onVisible)
      release()
    }
  }, [keepAwake, phase])

  return { supported, active }
}
