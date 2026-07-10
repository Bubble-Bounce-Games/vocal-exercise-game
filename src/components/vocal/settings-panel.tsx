'use client'

import * as React from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import {
  Bell,
  Gauge,
  MonitorSmartphone,
  Play,
  RotateCcw,
  Sliders,
  Volume2,
  VolumeX,
  Waves,
  Wind,
} from 'lucide-react'
import { useVocalStore, type BreathMode, type ChimeTone } from '@/lib/vocal-store'
import { playChime } from '@/lib/chime'
import { EXERCISES } from '@/lib/vocal-data'
import { useWakeLock } from '@/hooks/use-wake-lock'
import { Switch } from '@/components/ui/switch'
import { Slider } from '@/components/ui/slider'
import { cn } from '@/lib/utils'

const CHIME_OPTIONS: { value: ChimeTone; label: string }[] = [
  { value: 'bell', label: 'Bell' },
  { value: 'bowl', label: 'Bowl' },
  { value: 'ping', label: 'Ping' },
]

const BREATH_OPTIONS: { value: BreathMode; label: string }[] = [
  { value: 'calm', label: 'Calm' },
  { value: 'energize', label: 'Energize' },
  { value: 'deep', label: 'Deep' },
]

export function SettingsPanel({ className }: { className?: string }) {
  const [open, setOpen] = React.useState(false)
  return (
    <div className={cn('w-full', className)}>
      <button
        onClick={() => setOpen((v) => !v)}
        className="flex w-full items-center justify-between rounded-2xl border border-border/50 bg-card/40 px-4 py-3 text-sm backdrop-blur transition hover:bg-card/60"
        aria-expanded={open}
      >
        <span className="flex items-center gap-2.5 font-medium">
          <Sliders className="h-4 w-4 text-[var(--siren)]" />
          Practice settings
        </span>
        <motion.span animate={{ rotate: open ? 180 : 0 }} transition={{ duration: 0.25 }}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-muted-foreground">
            <path d="m6 9 6 6 6-6" />
          </svg>
        </motion.span>
      </button>

      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden"
          >
            <div className="mt-3 grid gap-4 rounded-2xl border border-border/50 bg-card/30 p-4 backdrop-blur sm:grid-cols-2">
              <ToggleRow
                icon={<MonitorSmartphone className="h-4 w-4 text-[var(--yawn)]" />}
                title="Keep screen awake"
                hint="Prevents screen dim during practice"
              >
                <KeepAwakeControl />
              </ToggleRow>

              <ToggleRow
                icon={undefined}
                title="Completion chime"
                hint="Plays when an exercise finishes"
              >
                <ChimeControl />
              </ToggleRow>

              <ToggleRow
                icon={<Wind className="h-4 w-4 text-[var(--trill)]" />}
                title="Breathing pacer"
                hint="Visual inhale / exhale guide"
              >
                <BreathControl />
              </ToggleRow>

              <div className="sm:col-span-2">
                <div className="mb-3 flex items-center gap-2.5">
                  <Gauge className="h-4 w-4 text-[var(--siren)]" />
                  <div>
                    <p className="text-sm font-medium">Exercise durations</p>
                    <p className="text-[11px] text-muted-foreground">
                      Adjust each exercise from 30s to 10min
                    </p>
                  </div>
                  <ResetDurationsButton />
                </div>
                <DurationSliders />
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

function ToggleRow({
  icon,
  title,
  hint,
  children,
}: {
  icon?: React.ReactNode
  title: string
  hint: string
  children: React.ReactNode
}) {
  return (
    <div className="flex flex-col gap-2 rounded-xl border border-border/40 bg-background/30 p-3.5">
      <div className="flex items-start gap-2.5">
        {icon && <span className="mt-0.5">{icon}</span>}
        <div className="flex-1">
          <p className="text-sm font-medium leading-tight">{title}</p>
          <p className="mt-0.5 text-[11px] text-muted-foreground">{hint}</p>
        </div>
      </div>
      <div className="mt-1">{children}</div>
    </div>
  )
}

function KeepAwakeControl() {
  const keepAwake = useVocalStore((s) => s.keepAwake)
  const setKeepAwake = useVocalStore((s) => s.setKeepAwake)
  const { supported, active } = useWakeLock()
  return (
    <div className="flex items-center justify-between gap-3">
      <span className="text-[11px] text-muted-foreground">
        {!supported ? 'Not supported here' : active ? 'Active' : 'Off'}
      </span>
      <Switch
        checked={keepAwake}
        onCheckedChange={setKeepAwake}
        disabled={!supported}
        aria-label="Toggle keep screen awake"
      />
    </div>
  )
}

function ChimeControl() {
  const soundOn = useVocalStore((s) => s.soundOn)
  const setSoundOn = useVocalStore((s) => s.setSoundOn)
  const chimeTone = useVocalStore((s) => s.chimeTone)
  const setChimeTone = useVocalStore((s) => s.setChimeTone)
  return (
    <div className="flex flex-col gap-2.5">
      <div className="flex items-center justify-between gap-3">
        <span className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
          {soundOn ? (
            <Volume2 className="h-3.5 w-3.5 text-[var(--siren)]" />
          ) : (
            <VolumeX className="h-3.5 w-3.5 text-muted-foreground" />
          )}
          {soundOn ? 'On' : 'Muted'}
        </span>
        <div className="flex items-center gap-2">
          <button
            onClick={() => playChime(chimeTone, !soundOn)}
            disabled={!soundOn}
            className="inline-flex items-center gap-1 rounded-md border border-border/50 px-2 py-1 text-[10px] font-medium text-muted-foreground transition hover:text-foreground hover:bg-card/60 disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            aria-label={`Preview ${chimeTone} chime`}
          >
            <Play className="h-2.5 w-2.5" />
            Preview
          </button>
          <Switch
            checked={soundOn}
            onCheckedChange={setSoundOn}
            aria-label="Toggle completion chime"
          />
        </div>
      </div>
      <div className="grid grid-cols-3 gap-1.5">
        {CHIME_OPTIONS.map((opt) => (
          <button
            key={opt.value}
            onClick={() => {
              setChimeTone(opt.value)
              // play the tone immediately so the user hears what they picked
              playChime(opt.value, !soundOn)
            }}
            disabled={!soundOn}
            className={cn(
              'flex items-center justify-center gap-1 rounded-lg border px-2 py-1.5 text-[11px] font-medium transition',
              'disabled:cursor-not-allowed disabled:opacity-40',
              'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
              chimeTone === opt.value
                ? 'border-[var(--siren)]/50 bg-[var(--siren)]/10 text-[var(--siren)]'
                : 'border-border/50 bg-background/40 text-muted-foreground hover:text-foreground',
            )}
          >
            <Bell className="h-3 w-3" />
            {opt.label}
          </button>
        ))}
      </div>
    </div>
  )
}

function BreathControl() {
  const breathPacerOn = useVocalStore((s) => s.breathPacerOn)
  const setBreathPacerOn = useVocalStore((s) => s.setBreathPacerOn)
  const breathMode = useVocalStore((s) => s.breathMode)
  const setBreathMode = useVocalStore((s) => s.setBreathMode)
  const breathSoundOn = useVocalStore((s) => s.breathSoundOn)
  const setBreathSoundOn = useVocalStore((s) => s.setBreathSoundOn)
  return (
    <div className="flex flex-col gap-2.5">
      <div className="flex items-center justify-between gap-3">
        <span className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
          <Waves className="h-3.5 w-3.5 text-[var(--trill)]" />
          {breathPacerOn ? 'On' : 'Off'}
        </span>
        <Switch
          checked={breathPacerOn}
          onCheckedChange={setBreathPacerOn}
          aria-label="Toggle breathing pacer"
        />
      </div>
      <div className="grid grid-cols-3 gap-1.5">
        {BREATH_OPTIONS.map((opt) => (
          <button
            key={opt.value}
            onClick={() => setBreathMode(opt.value)}
            disabled={!breathPacerOn}
            className={cn(
              'rounded-lg border px-2 py-1.5 text-[11px] font-medium transition',
              'disabled:cursor-not-allowed disabled:opacity-40',
              'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
              breathMode === opt.value
                ? 'border-[var(--trill)]/50 bg-[var(--trill)]/10 text-[var(--trill)]'
                : 'border-border/50 bg-background/40 text-muted-foreground hover:text-foreground',
            )}
          >
            {opt.label}
          </button>
        ))}
      </div>
      {/* breath sound toggle */}
      <label className="flex items-center justify-between gap-2 pt-1">
        <span className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
          <Volume2 className="h-3 w-3 text-[var(--trill)]/70" />
          Breath sound cues
        </span>
        <Switch
          checked={breathSoundOn}
          onCheckedChange={setBreathSoundOn}
          disabled={!breathPacerOn}
          aria-label="Toggle breath sound cues"
        />
      </label>
    </div>
  )
}

function ResetDurationsButton() {
  const resetExerciseDurations = useVocalStore((s) => s.resetExerciseDurations)
  return (
    <button
      onClick={resetExerciseDurations}
      className="ml-auto inline-flex items-center gap-1 rounded-lg border border-border/50 px-2 py-1 text-[11px] text-muted-foreground transition hover:text-foreground"
    >
      <RotateCcw className="h-3 w-3" /> Reset
    </button>
  )
}

function DurationSliders() {
  const exerciseDurations = useVocalStore((s) => s.exerciseDurations)
  const setExerciseDuration = useVocalStore((s) => s.setExerciseDuration)
  return (
    <div className="grid gap-3 sm:grid-cols-3">
      {EXERCISES.map((ex) => {
        const val = exerciseDurations[ex.id] ?? ex.durationSec
        const accent = `var(${ex.accentVar})`
        return (
          <div
            key={ex.id}
            className="rounded-xl border border-border/40 bg-background/30 p-3"
            style={{ ['--ex' as string]: accent } as React.CSSProperties}
          >
            <div className="mb-2 flex items-center justify-between">
              <span className="flex items-center gap-1.5 text-[11px] font-medium">
                <ex.icon className="h-3.5 w-3.5" style={{ color: accent }} />
                {ex.name.split(' ')[0]}
              </span>
              <span className="tabular-nums text-[11px] font-medium" style={{ color: accent }}>
                {fmtDur(val)}
              </span>
            </div>
            <Slider
              value={[val]}
              min={30}
              max={600}
              step={15}
              onValueChange={(v) => setExerciseDuration(ex.id, v[0])}
              aria-label={`Duration for ${ex.name}`}
              className="[&_[role=slider]]:bg-[var(--ex)] [&_[role=slider]]:border-0 [&_[role=slider]]:shadow-none [&_[data-orientation=horizontal]>span:first-child]:bg-[var(--ex)]"
            />
            <div className="mt-1 flex justify-between text-[9px] text-muted-foreground/70">
              <span>0:30</span>
              <span>10:00</span>
            </div>
          </div>
        )
      })}
    </div>
  )
}

function fmtDur(sec: number) {
  const m = Math.floor(sec / 60)
  const s = Math.floor(sec % 60)
  return `${m}:${s.toString().padStart(2, '0')}`
}
