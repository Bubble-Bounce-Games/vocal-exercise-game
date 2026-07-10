'use client'

import * as React from 'react'
import { motion, useScroll, useTransform, useReducedMotion } from 'framer-motion'
import { ArrowDown, Clock3, Sparkles } from 'lucide-react'
import { useVocalStore, totalSessionSec } from '@/lib/vocal-store'
import { Button } from '@/components/ui/button'

function fmtMin(sec: number) {
  const m = Math.round(sec / 60)
  return `${m}`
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
  const scale = useTransform(scrollYProgress, [0, 1], [1, reduce ? 1 : 0.94])
  const yBlob = useTransform(scrollYProgress, [0, 1], [0, reduce ? 0 : 140])

  return (
    <section
      ref={ref}
      className="relative isolate flex min-h-[92vh] items-center overflow-hidden pt-24 pb-16"
    >
      {/* ambient animated blobs */}
      <motion.div
        aria-hidden
        style={{ y: yBlob }}
        className="pointer-events-none absolute inset-0 -z-10"
      >
        <div className="absolute -top-24 right-[-10%] h-[34rem] w-[34rem] rounded-full bg-[var(--siren)] opacity-[0.18] blur-[120px]" />
        <div className="absolute bottom-[-12rem] left-[-8%] h-[30rem] w-[30rem] rounded-full bg-[var(--yawn)] opacity-[0.14] blur-[120px]" />
        <div className="absolute left-1/2 top-1/3 h-[22rem] w-[22rem] -translate-x-1/2 rounded-full bg-[var(--trill)] opacity-[0.10] blur-[110px]" />
      </motion.div>

      {/* faint grid */}
      <div
        aria-hidden
        className="grid-faint pointer-events-none absolute inset-0 -z-10 opacity-60 [mask-image:radial-gradient(ellipse_at_center,black,transparent_75%)]"
      />

      {/* live equalizer decoration */}
      <motion.div
        aria-hidden
        className="pointer-events-none absolute bottom-10 left-1/2 z-0 flex -translate-x-1/2 items-end gap-1.5 opacity-30"
        initial={{ opacity: 0 }}
        animate={{ opacity: 0.3 }}
        transition={{ delay: 0.6, duration: 1 }}
      >
        {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map((i) => (
          <motion.span
            key={i}
            className="w-1 rounded-full"
            style={{
              background:
                i % 3 === 0
                  ? 'var(--siren)'
                  : i % 3 === 1
                    ? 'var(--trill)'
                    : 'var(--yawn)',
            }}
            animate={{
              height: reduce
                ? [8, 8]
                : [8, 10 + ((i * 7) % 36), 14 + ((i * 13) % 22), 8],
            }}
            transition={{
              duration: 1.4 + (i % 5) * 0.18,
              repeat: Infinity,
              repeatType: 'mirror',
              ease: 'easeInOut',
              delay: i * 0.08,
            }}
          />
        ))}
      </motion.div>

      <motion.div
        style={{ y: yText, opacity, scale }}
        className="relative z-10 mx-auto w-full max-w-4xl px-5 text-center"
      >
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          className="mx-auto mb-6 inline-flex items-center gap-2 rounded-full border border-border/70 bg-card/50 px-3.5 py-1.5 text-xs font-medium text-muted-foreground backdrop-blur"
        >
          <Sparkles className="h-3.5 w-3.5 text-[var(--siren)]" />
          Daily routine · {totalLabel} minutes · 3 exercises
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 22 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.05, ease: [0.22, 1, 0.36, 1] }}
          className="font-display text-balance text-5xl font-light leading-[0.95] tracking-tight sm:text-7xl"
        >
          Train your voice
          <br />
          <span className="text-gradient-warm font-normal italic">nine minutes</span> a day.
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.16, ease: [0.22, 1, 0.36, 1] }}
          className="mx-auto mt-6 max-w-xl text-pretty text-base text-muted-foreground sm:text-lg"
        >
          A focused daily routine to build vocal strength, placement, and resonance.
          Siren Technique, Lip Trills, and Soft Palate Yawns — three minutes each.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.26, ease: [0.22, 1, 0.36, 1] }}
          className="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row"
        >
          <Button
            size="lg"
            onClick={beginSession}
            className="h-12 rounded-full px-7 text-base shadow-lg shadow-[var(--siren)]/20"
          >
            Begin session
            <ArrowDown className="ml-2 h-4 w-4" />
          </Button>
          <a
            href="#exercises"
            className="inline-flex h-12 items-center gap-2 rounded-full border border-border/70 px-6 text-sm font-medium text-foreground/90 transition hover:bg-card/60"
          >
            <Clock3 className="h-4 w-4 text-[var(--yawn)]" />
            See the routine
          </a>
        </motion.div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.8, delay: 0.5 }}
          className="mt-14 flex items-center justify-center gap-6 text-[11px] uppercase tracking-[0.18em] text-muted-foreground/70"
        >
          <span>Strength</span>
          <span className="h-1 w-1 rounded-full bg-muted-foreground/40" />
          <span>Placement</span>
          <span className="h-1 w-1 rounded-full bg-muted-foreground/40" />
          <span>Resonance</span>
        </motion.div>
      </motion.div>
    </section>
  )
}
