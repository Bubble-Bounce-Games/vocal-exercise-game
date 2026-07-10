'use client'

import * as React from 'react'
import { motion } from 'framer-motion'

/**
 * Animated lips that flutter (trill) when active.
 * Pure SVG, no external assets.
 */
export function LipTrillVisual({ active }: { active: boolean }) {
  return (
    <div className="relative flex h-40 w-full items-center justify-center">
      <motion.svg
        viewBox="0 0 200 120"
        className="h-full w-auto"
        animate={active ? { scale: [1, 1.04, 1] } : { scale: 1 }}
        transition={{ duration: 0.18, repeat: active ? Infinity : 0, ease: 'easeInOut' }}
      >
        <defs>
          <linearGradient id="lipGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--trill)" stopOpacity={0.95} />
            <stop offset="100%" stopColor="var(--trill)" stopOpacity={0.6} />
          </linearGradient>
        </defs>
        {/* upper lip */}
        <motion.path
          d="M20 60 Q60 30 100 52 Q140 30 180 60"
          fill="none"
          stroke="url(#lipGrad)"
          strokeWidth={6}
          strokeLinecap="round"
          animate={active ? { d: ['M20 60 Q60 30 100 52 Q140 30 180 60', 'M20 58 Q60 40 100 54 Q140 40 180 58', 'M20 60 Q60 30 100 52 Q140 30 180 60'] } : {}}
          transition={{ duration: 0.16, repeat: active ? Infinity : 0, ease: 'easeInOut' }}
        />
        {/* lower lip */}
        <motion.path
          d="M20 64 Q60 92 100 70 Q140 92 180 64"
          fill="none"
          stroke="url(#lipGrad)"
          strokeWidth={6}
          strokeLinecap="round"
          animate={active ? { d: ['M20 64 Q60 92 100 70 Q140 92 180 64', 'M20 66 Q60 82 100 72 Q140 82 180 66', 'M20 64 Q60 92 100 70 Q140 92 180 64'] } : {}}
          transition={{ duration: 0.16, repeat: active ? Infinity : 0, ease: 'easeInOut' }}
        />
        {/* lip line */}
        <line x1="20" y1="62" x2="180" y2="62" stroke="var(--trill)" strokeOpacity={0.35} strokeWidth={2} />
      </motion.svg>

      {/* fluttering airflow puffs */}
      {active &&
        [0, 1, 2].map((i) => (
          <motion.span
            key={i}
          aria-hidden
            className="absolute h-2 w-2 rounded-full bg-[var(--trill)]/50"
            style={{ left: `${30 + i * 18}%` }}
            animate={{
              y: [0, -36],
              opacity: [0, 0.9, 0],
              scale: [0.6, 1.4, 0.4],
            }}
            transition={{
              duration: 1.4,
              repeat: Infinity,
              delay: i * 0.25,
              ease: 'easeOut',
            }}
          />
        ))}
    </div>
  )
}
