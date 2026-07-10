'use client'

import { AudioWaveform } from 'lucide-react'
import { ThemeToggle } from './theme-toggle'

export function Footer() {
  return (
    <footer className="mt-auto border-t border-border/50 bg-card/30 backdrop-blur">
      <div className="mx-auto flex w-full max-w-5xl flex-col items-center justify-between gap-5 px-5 py-8 sm:flex-row">
        <div className="flex items-center gap-2.5">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[var(--siren)]/15">
            <AudioWaveform className="h-4 w-4 text-[var(--siren)]" />
          </span>
          <div className="leading-tight">
            <p className="text-sm font-medium">Vocalis</p>
            <p className="text-[11px] text-muted-foreground">
              Daily 9-minute vocal training
            </p>
          </div>
        </div>

        <p className="order-3 text-center text-[11px] text-muted-foreground sm:order-2 sm:text-right">
          Practice daily. Listen to your voice — never push through strain.
          <br className="hidden sm:block" />
          Built with care for singers, speakers, and everyone in between.
        </p>

        <div className="order-2 flex items-center gap-2 sm:order-3">
          <span className="text-[11px] text-muted-foreground">Theme</span>
          <ThemeToggle />
        </div>
      </div>
    </footer>
  )
}
