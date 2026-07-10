'use client'

import * as React from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Download, X } from 'lucide-react'

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>
}

const DISMISS_KEY = 'vocalis-install-dismissed'

/**
 * Shows a dismissible "Install Vocalis" banner when the browser fires the
 * `beforeinstallprompt` event (i.e. the app is installable and hasn't been
 * installed yet). Respects a one-time dismissal stored in localStorage.
 */
export function InstallPrompt() {
  const [deferred, setDeferred] = React.useState<BeforeInstallPromptEvent | null>(null)
  const [visible, setVisible] = React.useState(false)

  React.useEffect(() => {
    // respect prior dismissal
    try {
      if (localStorage.getItem(DISMISS_KEY) === '1') return
    } catch {
      /* ignore */
    }

    const handler = (e: Event) => {
      e.preventDefault()
      setDeferred(e as BeforeInstallPromptEvent)
      setVisible(true)
    }
    window.addEventListener('beforeinstallprompt', handler)
    return () => window.removeEventListener('beforeinstallprompt', handler)
  }, [])

  const install = async () => {
    if (!deferred) return
    await deferred.prompt()
    const choice = await deferred.userChoice
    if (choice.outcome === 'accepted' || choice.outcome === 'dismissed') {
      setVisible(false)
      setDeferred(null)
      try {
        localStorage.setItem(DISMISS_KEY, '1')
      } catch {
        /* ignore */
      }
    }
  }

  const dismiss = () => {
    setVisible(false)
    setDeferred(null)
    try {
      localStorage.setItem(DISMISS_KEY, '1')
    } catch {
      /* ignore */
    }
  }

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 16 }}
          transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
          className="fixed inset-x-4 bottom-4 z-40 mx-auto max-w-md sm:bottom-6"
        >
          <div className="flex items-center gap-3 rounded-2xl border border-border/60 bg-card/90 p-3.5 shadow-float backdrop-blur-lg">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--siren)]/15">
              <Download className="h-5 w-5 text-[var(--siren)]" />
            </span>
            <div className="flex-1">
              <p className="text-sm font-medium">Install Vocalis</p>
              <p className="text-[11px] text-muted-foreground">
                Add to your home screen for a fullscreen, app-like experience.
              </p>
            </div>
            <div className="flex items-center gap-1.5">
              <button
                onClick={install}
                className="rounded-full bg-foreground px-3.5 py-1.5 text-xs font-medium text-background transition hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                Install
              </button>
              <button
                onClick={dismiss}
                aria-label="Dismiss install prompt"
                className="rounded-full p-1.5 text-muted-foreground transition hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
