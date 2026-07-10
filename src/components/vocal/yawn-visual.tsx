'use client'

import * as React from 'react'
import { motion } from 'framer-motion'

/**
 * A yawning face — the soft palate lifts and space opens at the back
 * of the mouth. Mouth opens slowly and repeats.
 */
export function YawnVisual({ active }: { active: boolean }) {
  return (
    <div className="relative flex h-40 w-full items-center justify-center">
      <motion.svg
        viewBox="0 0 200 160"
        className="h-full w-auto"
      >
        <defs>
          <radialGradient id="yawnGlow" cx="50%" cy="55%" r="60%">
            <stop offset="0%" stopColor="var(--yawn)" stopOpacity={0.55} />
            <stop offset="100%" stopColor="var(--yawn)" stopOpacity={0} />
          </radialGradient>
        </defs>

        {/* glow halo */}
        <circle cx="100" cy="80" r="70" fill="url(#yawnGlow)" opacity={active ? 0.9 : 0.4} />

        {/* face outline */}
        <ellipse
          cx="100"
          cy="78"
          rx="58"
          ry="62"
          fill="none"
          stroke="var(--yawn)"
          strokeOpacity={0.5}
          strokeWidth={3}
        />

        {/* eyes (closed/sleepy) */}
        <path d="M68 64 Q78 58 88 64" fill="none" stroke="var(--yawn)" strokeWidth={3} strokeLinecap="round" />
        <path d="M112 64 Q122 58 132 64" fill="none" stroke="var(--yawn)" strokeWidth={3} strokeLinecap="round" />

        {/* yawning mouth — opens and closes */}
        <motion.ellipse
          cx="100"
          cy="100"
          ry={8}
          rx={20}
          opacity={0.8}
          fill="var(--yawn)"
          fillOpacity={0.25}
          stroke="var(--yawn)"
          strokeWidth={3}
          initial={{ ry: 8, rx: 20, opacity: 0.8 }}
          animate={
            active
              ? { ry: [6, 24, 6], rx: [20, 16, 20], opacity: [0.7, 1, 0.7] }
              : { ry: 8, rx: 20, opacity: 0.8 }
          }
          transition={{
            duration: 4,
            repeat: active ? Infinity : 0,
            ease: 'easeInOut',
            times: [0, 0.5, 1],
          }}
        />
      </motion.svg>

      {/* rising "ahh" resonance rings */}
      {active &&
        [0, 1, 2].map((i) => (
          <motion.span
            key={i}
            aria-hidden
            className="absolute rounded-full border border-[var(--yawn)]/40"
            style={{ width: 60, height: 60 }}
            animate={{
              y: [10, -50],
              opacity: [0.5, 0],
              scale: [0.6, 1.6],
            }}
            transition={{
              duration: 3,
              repeat: Infinity,
              delay: i * 1,
              ease: 'easeOut',
            }}
          />
        ))}
    </div>
  )
}
