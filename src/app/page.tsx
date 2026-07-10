'use client'

import * as React from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { EXERCISES } from '@/lib/vocal-data'
import { useVocalStore } from '@/lib/vocal-store'
import { useVocalTimer } from '@/hooks/use-vocal-timer'
import { usePlayerShortcuts } from '@/hooks/use-player-shortcuts'
import { Hero } from '@/components/vocal/hero'
import { SessionProgress } from '@/components/vocal/session-progress'
import { ExerciseCard } from '@/components/vocal/exercise-card'
import { ExercisePlayer } from '@/components/vocal/exercise-player'
import { SettingsPanel } from '@/components/vocal/settings-panel'
import { TipsSection } from '@/components/vocal/tips-section'
import { StatsPanel } from '@/components/vocal/stats-panel'
import { Footer } from '@/components/vocal/footer'
import { ScrollReveal } from '@/components/vocal/scroll-reveal'
import { CompletionWatcher } from '@/components/vocal/completion-watcher'

export default function Home() {
  // drive the 1s tick + chime
  useVocalTimer()
  // player keyboard shortcuts (Space/N/R/Esc)
  usePlayerShortcuts()

  const view = useVocalStore((s) => s.view)
  const beginSession = useVocalStore((s) => s.beginSession)
  const exerciseDurations = useVocalStore((s) => s.exerciseDurations)
  const totalMin = Math.round(
    EXERCISES.reduce(
      (s, e) => s + (exerciseDurations[e.id] ?? e.durationSec),
      0,
    ) / 60,
  )

  return (
    <div className="relative flex min-h-screen flex-col">
      <CompletionWatcher />
      <SessionProgress />

      <main className="relative flex-1">
        <AnimatePresence mode="wait">
          {view === 'dashboard' ? (
            <motion.div
              key="dashboard"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
            >
              <Hero />

              {/* Exercises */}
              <section id="exercises" className="mx-auto w-full max-w-5xl px-5 py-16">
                <ScrollReveal className="mb-8 flex flex-wrap items-end justify-between gap-4">
                  <div>
                    <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-muted-foreground">
                      The routine
                    </p>
                    <h2 className="mt-2 font-display text-3xl font-light sm:text-4xl">
                      Three exercises. {totalMin} minutes.
                    </h2>
                  </div>
                  <p className="max-w-xs text-sm text-muted-foreground">
                    Tap any card to practice it on its own, or run the full session in order.
                  </p>
                </ScrollReveal>

                <div className="grid gap-4 md:grid-cols-3">
                  {EXERCISES.map((ex) => (
                    <ExerciseCard key={ex.id} exercise={ex} />
                  ))}
                </div>

                <ScrollReveal className="mt-10">
                  <SettingsPanel />
                </ScrollReveal>

                <ScrollReveal className="mt-8 flex justify-center" delay={0.1}>
                  <button
                    onClick={beginSession}
                    className="group inline-flex items-center gap-2 rounded-full bg-foreground px-7 py-3.5 text-sm font-medium text-background transition hover:opacity-90"
                  >
                    Start full {totalMin}-minute session
                    <motion.span
                      aria-hidden
                      className="inline-block"
                      animate={{ x: [0, 4, 0] }}
                      transition={{ duration: 1.6, repeat: Infinity, ease: 'easeInOut' }}
                    >
                      →
                    </motion.span>
                  </button>
                </ScrollReveal>
              </section>

              <TipsSection />
              <StatsPanel />
            </motion.div>
          ) : (
            <motion.div
              key="player-view"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
            >
              <ExercisePlayer />
              <div className="mx-auto w-full max-w-3xl px-4 pb-20">
                <SettingsPanel />
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      <Footer />
    </div>
  )
}
