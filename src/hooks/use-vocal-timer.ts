'use client'

import { useEffect, useRef } from 'react'
import { useVocalStore, type ChimeTone } from '@/lib/vocal-store'
import { playChime } from '@/lib/chime'

/**
 * Drives the 1-second countdown tick and fires the chime when an
 * exercise transitions to `done` from `running`.
 */
export function useVocalTimer() {
  const tick = useVocalStore((s) => s.tick)
  const phase = useVocalStore((s) => s.phase)
  const soundOn = useVocalStore((s) => s.soundOn)
  const chimeTone = useVocalStore((s) => s.chimeTone)
  const prevPhaseRef = useRef(phase)
  const toneRef = useRef<ChimeTone>(chimeTone)
  const soundRef = useRef(soundOn)

  useEffect(() => {
    toneRef.current = chimeTone
    soundRef.current = soundOn
  }, [chimeTone, soundOn])

  // fire chime on running -> done transition
  useEffect(() => {
    if (prevPhaseRef.current === 'running' && phase === 'done') {
      playChime(toneRef.current, !soundRef.current)
    }
    prevPhaseRef.current = phase
  }, [phase])

  // 1s heartbeat — only while running
  useEffect(() => {
    if (phase !== 'running') return
    const id = window.setInterval(() => {
      tick()
    }, 1000)
    return () => window.clearInterval(id)
  }, [phase, tick])
}
