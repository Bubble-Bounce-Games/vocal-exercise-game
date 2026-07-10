'use client'

import * as React from 'react'
import { motion, useScroll, useTransform, useReducedMotion } from 'framer-motion'
import { ArrowRight, Clock3, Sparkles, Waves, Target } from 'lucide-react'
import { useVocalStore, totalSessionSec } from '@/lib/vocal-store'
import { MagicButton } from './magic-button'
import { Orb3D } from './orb-3d'

function fmtMin(sec: number) {
  return `${Math.round(sec / 60)}`
}

export function Hero() {
  const beginSession = useVocalStore((s) => s.beginSession)
  const exerciseDurations = useVocalStore((s) => s.exerciseDurations)
  const ref = React.useRef<HTMLDivElement>(null)
  const reduce = useReducedMotion()

  const total = totalSessionSec({ exerciseDurations })
  const totalLabel = fmtMin(total)

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start start', 'end start'],
  })

  const yText = useTransform(scrollYProgress, [0, 1], [0, reduce ? 0 : -80])
  const opacity = useTransform(scrollYProgress, [0, 0.8], [1, 0])

  return (
    <section
      ref={ref}
      className="relative isolate overflow-hidden pt-28 pb-20 sm:pt-32"
    >
      {/* ambient gradient blobs — royal blue */}
      <motion.div
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10"
      >
        <div className="absolute -top-32 right-[-10%] h-[36rem] w-[36rem] rounded-full bg-[var(--primary)] opacity-25 blur-[130px]" />
        <div className="absolute bottom-[-14rem] left-[-8%] h-[30rem] w-[30rem] rounded-full bg-[var(--trill)] opacity-18 blur-[130px]" />
      </motion.div>

      {/* faint grid (Carbon structure) */}
      <div
        aria-hidden
        className="grid-faint pointer-events-none absolute inset-0 -z-10 opacity-50 [mask-image:radial-gradient(ellipse_at_center,black,transparent_75%)]"
      />

      <div className="mx-auto grid w-full max-w-6xl items-center gap-12 px-5 lg:grid-cols-2">
        {/* left: copy + CTA */}
        <motion.div style={{ y: yText, opacity }} className="text-center lg:text-left">
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            className="mb-6 inline-flex items-center gap-2 rounded-full border border-border/70 bg-card/50 px-3.5 py-1.5 text-xs font-medium text-muted-foreground backdrop-blur"
          >
            <Sparkles className="h-3.5 w-3.5 text-[var(--primary)]" />
            Daily routine · {totalLabel} minutes · 3 exercises
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.05, ease: [0.22, 1, 0.36, 1] }}
            className="font-display text-balance text-5xl font-bold leading-[0.95] tracking-tight sm:text-6xl lg:text-7xl"
          >
            Train your voice,
            <br />
            <span className="text-gradient-blue">nine minutes</span> a day.
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.16, ease: [0.22, 1, 0.36, 1] }}
            className="mx-auto mt-6 max-w-xl text-pretty text-base text-muted-foreground sm:text-lg lg:mx-0"
          >
            A focused daily routine to build vocal strength, placement, and
            resonance. Siren Technique, Lip Trills, and Soft Palate Yawns —
            three minutes each. Every session recorded and saved.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.26, ease: [0.22, 1, 0.36, 1] }}
            className="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row lg:justify-start"
          >
            <MagicButton
              onClick={beginSession}
              size="lg"
              icon={<ArrowRight className="h-4 w-4" />}
              ariaLabel="Begin session"
            >
              Begin session
            </MagicButton>
            <a
              href="#exercises"
              className="inline-flex h-13 items-center gap-2 rounded-full border border-border/70 px-6 text-sm font-medium text-foreground/90 transition hover:bg-card/60"
            >
              <Clock3 className="h-4 w-4 text-[var(--primary)]" />
              See the routine
            </a>
          </motion.div>

          {/* mini feature row (Carbon tiles) */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.8, delay: 0.5 }}
            className="mt-12 grid grid-cols-3 gap-3 lg:max-w-md"
          >
            <MiniTile icon={<Waves className="h-4 w-4" />} label="Breath pacer" />
            <MiniTile icon={<Target className="h-4 w-4" />} label="Daily goals" />
            <MiniTile icon={<Sparkles className="h-4 w-4" />} label="Streaks" />
          </motion.div>
        </motion.div>

        {/* right: 3D orb */}
        <motion.div
          initial={{ opacity: 0, scale: 0.85 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.9, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
          className="relative flex justify-center lg:justify-end"
        >
          <Orb3D />
        </motion.div>
      </div>
    </section>
  )
}

function MiniTile({ icon, label }: { icon: React.ReactNode; label: string }) {
  return (
    <div className="flex items-center gap-2 rounded-xl border border-border/50 bg-card/40 px-3 py-2.5 backdrop-blur">
      <span className="text-[var(--primary)]">{icon}</span>
      <span className="text-xs font-medium text-foreground/80">{label}</span>
    </div>
  )
}
