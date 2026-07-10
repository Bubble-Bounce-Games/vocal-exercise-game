'use client'

import * as React from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Keyboard, X } from 'lucide-react'

interface Shortcut {
  keys: string[]
  label: string
}

const SHORTCUTS: Shortcut[] = [
  { keys: ['Space'], label: 'Start / Pause / Resume' },
  { keys: ['N'], label: 'Complete & next exercise' },
  { keys: ['R'], label: 'Reset current exercise' },
  { keys: ['Esc'], label: 'Back to dashboard / close dialog' },
]

/**
 * A "?" button that opens a modal listing all player keyboard shortcuts.
 * Shown only in the player view.
 */
export function ShortcutsHelp({ show }: { show: boolean }) {
  const [open, setOpen] = React.useState(false)

  if (!show) return null

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label="Keyboard shortcuts help"
        className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-border/60 bg-card/40 text-muted-foreground transition hover:bg-card/70 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <Keyboard className="h-4 w-4" />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-background/70 p-4 backdrop-blur-sm"
            onClick={() => setOpen(false)}
            role="dialog"
            aria-modal="true"
            aria-label="Keyboard shortcuts"
          >
            <motion.div
              initial={{ scale: 0.92, y: 12 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.92, y: 12 }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-sm rounded-3xl border border-border/60 bg-card p-6 shadow-float"
            >
              <button
                onClick={() => setOpen(false)}
                aria-label="Close"
                className="absolute right-4 top-4 rounded-full p-1.5 text-muted-foreground transition hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <X className="h-4 w-4" />
              </button>

              <div className="mb-5 flex items-center gap-2.5">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--siren)]/15">
                  <Keyboard className="h-5 w-5 text-[var(--siren)]" />
                </span>
                <div>
                  <h3 className="font-display text-lg font-medium">Shortcuts</h3>
                  <p className="text-[11px] text-muted-foreground">Player keyboard controls</p>
                </div>
              </div>

              <ul className="space-y-3">
                {SHORTCUTS.map((s) => (
                  <li key={s.keys[0]} className="flex items-center justify-between gap-3">
                    <span className="text-sm text-foreground/85">{s.label}</span>
                    <span className="flex gap-1">
                      {s.keys.map((k) => (
                        <kbd
                          key={k}
                          className="inline-flex h-6 min-w-6 items-center justify-center rounded border border-border/60 bg-background/60 px-2 font-mono text-[10px] font-medium text-foreground/80"
                        >
                          {k}
                        </kbd>
                      ))}
                    </span>
                  </li>
                ))}
              </ul>

              <p className="mt-5 text-[11px] text-muted-foreground/70">
                Shortcuts are disabled while typing in text fields.
              </p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
