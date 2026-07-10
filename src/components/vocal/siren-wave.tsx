'use client'

import * as React from 'react'
import { motion } from 'framer-motion'
import {
  Area,
  AreaChart,
  ResponsiveContainer,
  YAxis,
} from 'recharts'

/**
 * Animated rising/falling wave — the visual cue for the Siren Technique.
 * A smooth sine that drifts to encourage the "up and down" motion.
 * Uses recharts AreaChart for a clean fill.
 */
export function SirenWave({ active }: { active: boolean }) {
  const [data, setData] = React.useState(() => buildWave(0))

  React.useEffect(() => {
    if (!active) return
    let raf = 0
    let start: number | null = null
    const loop = (t: number) => {
      if (start === null) start = t
      const elapsed = (t - start) / 1000
      setData(buildWave(elapsed))
      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(raf)
  }, [active])

  return (
    <div className="relative h-40 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 8, right: 0, left: 0, bottom: 8 }}>
          <defs>
            <linearGradient id="sirenFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="var(--siren)" stopOpacity={0.55} />
              <stop offset="100%" stopColor="var(--siren)" stopOpacity={0} />
            </linearGradient>
          </defs>
          <YAxis domain={[-1.1, 1.1]} hide />
          <Area
            type="monotone"
            dataKey="v"
            stroke="var(--siren)"
            strokeWidth={2.5}
            fill="url(#sirenFill)"
            isAnimationActive={false}
            dot={false}
          />
        </AreaChart>
      </ResponsiveContainer>

      {/* moving puck that traces the pitch */}
      {active && (
        <motion.div
          aria-hidden
          className="absolute top-1/2 h-3 w-3 -translate-y-1/2 rounded-full bg-[var(--siren)] shadow-[0_0_18px_var(--siren)]"
          animate={{
            left: ['6%', '94%', '6%'],
            top: ['68%', '22%', '68%'],
          }}
          transition={{
            duration: 6,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
        />
      )}
    </div>
  )
}

function buildWave(t: number) {
  const N = 60
  return Array.from({ length: N }, (_, i) => {
    const x = i / (N - 1)
    // rising then falling like a siren glide
    const v = Math.sin(x * Math.PI * 3 + t * 0.6) * Math.sin(x * Math.PI)
    return { x, v }
  })
}
