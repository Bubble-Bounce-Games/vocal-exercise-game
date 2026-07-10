'use client'

import * as React from 'react'
import { motion, useReducedMotion } from 'framer-motion'

/**
 * A 3D floating orb built from layered CSS spheres — represents the voice.
 * Responds to pointer movement with a subtle parallax tilt. No WebGL.
 */
export function Orb3D() {
  const reduce = useReducedMotion()
  const ref = React.useRef<HTMLDivElement>(null)
  const [tilt, setTilt] = React.useState({ x: 0, y: 0 })

  const onMove = (e: React.PointerEvent) => {
    if (reduce) return
    const el = ref.current
    if (!el) return
    const r = el.getBoundingClientRect()
    const px = (e.clientX - r.left) / r.width - 0.5
    const py = (e.clientY - r.top) / r.height - 0.5
    setTilt({ x: py * -18, y: px * 22 })
  }
  const onLeave = () => setTilt({ x: 0, y: 0 })

  return (
    <div
      ref={ref}
      onPointerMove={onMove}
      onPointerLeave={onLeave}
      className="perspective relative mx-auto h-64 w-64 sm:h-80 sm:w-80"
      aria-hidden
    >
      <motion.div
        className="preserve-3d relative h-full w-full"
        animate={{ rotateX: tilt.x, rotateY: tilt.y }}
        transition={{ type: 'spring', stiffness: 150, damping: 18 }}
      >
        {/* ambient glow */}
        <div className="absolute inset-0 rounded-full bg-[var(--primary)] opacity-40 blur-[60px]" />

        {/* core sphere */}
        <motion.div
          className="absolute inset-6 rounded-full"
          style={{
            background:
              'radial-gradient(circle at 32% 28%, oklch(0.75 0.2 230), oklch(0.55 0.24 264) 45%, oklch(0.4 0.2 280) 80%)',
            boxShadow:
              'inset -16px -20px 40px oklch(0.3 0.15 280 / 0.6), inset 10px 12px 30px oklch(0.85 0.15 230 / 0.5), 0 30px 80px -20px oklch(0.6 0.23 264 / 0.7)',
          }}
          animate={reduce ? {} : { scale: [1, 1.03, 1] }}
          transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
        />

        {/* orbiting ring 1 */}
        <motion.div
          className="absolute inset-2 rounded-full border border-white/15"
          style={{ transform: 'rotateX(70deg)' }}
          animate={reduce ? {} : { rotateZ: 360 }}
          transition={{ duration: 14, repeat: Infinity, ease: 'linear' }}
        />
        {/* orbiting ring 2 */}
        <motion.div
          className="absolute inset-8 rounded-full border border-white/10"
          style={{ transform: 'rotateX(60deg) rotateY(20deg)' }}
          animate={reduce ? {} : { rotateZ: -360 }}
          transition={{ duration: 18, repeat: Infinity, ease: 'linear' }}
        />

        {/* orbiting dot */}
        <motion.div
          className="absolute left-1/2 top-0 h-3 w-3 -translate-x-1/2 rounded-full bg-white shadow-[0_0_14px_white]"
          style={{ transformOrigin: '50% 128px' }}
          animate={reduce ? {} : { rotate: 360 }}
          transition={{ duration: 8, repeat: Infinity, ease: 'linear' }}
        />

        {/* specular highlight */}
        <div className="pointer-events-none absolute left-[26%] top-[20%] h-16 w-20 rounded-full bg-white/40 blur-xl" />
      </motion.div>
    </div>
  )
}
