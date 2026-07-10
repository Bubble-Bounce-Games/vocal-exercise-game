import type { LucideIcon } from 'lucide-react'
import { AudioWaveform, Wind, MoonStar } from 'lucide-react'

export type ExerciseId = 'siren' | 'trills' | 'yawn'

export interface Exercise {
  id: ExerciseId
  index: number
  name: string
  focus: string
  durationSec: number
  /** video timestamp hint from the source routine */
  cue: string
  /** short tagline shown on the card */
  tagline: string
  /** longer description shown in the player */
  description: string
  /** the core coaching tip */
  keyTip: string
  /** secondary tips shown as a checklist */
  tips: string[]
  /** rotated tip variants to keep the routine fresh (index = day-based) */
  tipVariants: string[][]
  /** rotated key-tip variants matching tipVariants */
  keyTipVariants: string[]
  /** accent CSS variable name (without --) */
  accentVar: string
  icon: LucideIcon
}

export const EXERCISES: Exercise[] = [
  {
    id: 'siren',
    index: 0,
    name: 'Siren Technique',
    focus: 'Vocal cord strength',
    durationSec: 180,
    cue: '0:54',
    tagline: 'A bicep curl for your vocal cords.',
    description:
      'Glide smoothly from the bottom of your range to the top and back down on a single hummed “ooo”. Think of it as a smooth siren — no breaks, no strain.',
    keyTip:
      'Keep it smooth and connected. This is the “bicep curl” for your vocal cords — control matters more than range.',
    tips: [
      'Inhale low, support from the ribs',
      'Slide up and down without a break in sound',
      'Stop if you feel a tickle or strain',
      'Aim for a continuous wave, not jumps',
    ],
    tipVariants: [
      [
        'Inhale low, support from the ribs',
        'Slide up and down without a break in sound',
        'Stop if you feel a tickle or strain',
        'Aim for a continuous wave, not jumps',
      ],
      [
        'Start in a comfortable mid-range',
        'Let the glide be slow — speed comes later',
        'Keep the jaw relaxed and loose',
        'Feel the stretch at the top, never force',
      ],
      [
        'Hum gently on “mmm” before opening to “ooo”',
        'Trace the wave with your hand to stay connected',
        'Don’t chase pitch — let it find you',
        'Two slow sirens beat ten fast ones',
      ],
    ],
    keyTipVariants: [
      'Keep it smooth and connected. This is the “bicep curl” for your vocal cords — control matters more than range.',
      'Slow wins today. A lazy, connected glide builds more strength than a rushed one.',
      'Hum first, then open. The buzz keeps the cords engaged through the whole glide.',
    ],
    accentVar: '--siren',
    icon: AudioWaveform,
  },
  {
    id: 'trills',
    index: 1,
    name: 'Lip Trills',
    focus: 'Vocal placement',
    durationSec: 180,
    cue: '2:59',
    tagline: 'Find your placement, free your voice.',
    description:
      'Let your lips flutter loosely while phonating a gentle “brrr”. Trills balance airflow and cord closure, and naturally place the voice in a resonant spot.',
    keyTip:
      'Lips should be loose and fluttering freely. If they lock, you’re pushing too much air — back off and let them vibrate.',
    tips: [
      'Relax the lips and cheeks completely',
      'Sustain a steady “brrr” on pitch',
      'Try it over a familiar song (creative mode)',
      'Keep airflow steady, never forced',
    ],
    tipVariants: [
      [
        'Relax the lips and cheeks completely',
        'Sustain a steady “brrr” on pitch',
        'Try it over a familiar song (creative mode)',
        'Keep airflow steady, never forced',
      ],
      [
        'Fingers on cheeks can help the flutter start',
        'Pitch the trill low before climbing',
        'Notice where the buzz sits — that’s your placement',
        'Less air, more resonance',
      ],
      [
        'Try a descending 5-note scale on the trill',
        'Keep the jaw still — move only the breath',
        'If lips lock, shake the face loose and restart',
        'The sound should feel effortless, not pushed',
      ],
    ],
    keyTipVariants: [
      'Lips should be loose and fluttering freely. If they lock, you’re pushing too much air — back off and let them vibrate.',
      'Placement lives in the buzz. Find where the trill rings brightest and let the voice settle there.',
      'Effortless is the goal. If you’re working hard, you’re pushing — back off and let the air do the work.',
    ],
    accentVar: '--trill',
    icon: Wind,
  },
  {
    id: 'yawn',
    index: 2,
    name: 'Soft Palate Yawns',
    focus: 'Resonance',
    durationSec: 180,
    cue: '5:45',
    tagline: 'Volume for free — no throat strain.',
    description:
      'Begin a gentle yawn feeling the soft palate lift, then sigh out on “haa”. This opens the resonance space and gives you volume without pushing.',
    keyTip:
      'Feel the soft palate lift at the start of the yawn. Never push from the throat — the volume should feel “free”.',
    tips: [
      'Initiate a real yawn sensation',
      'Feel space open at the back of the mouth',
      'Sigh out openly on “haa”',
      'Zero throat tension — if it hurts, stop',
    ],
    tipVariants: [
      [
        'Initiate a real yawn sensation',
        'Feel space open at the back of the mouth',
        'Sigh out openly on “haa”',
        'Zero throat tension — if it hurts, stop',
      ],
      [
        'Start with a silent inhale — feel the cool air',
        'Let the palate float up, don’t force it',
        'Release the sigh on a gentle “ho”',
        'The sound should ring, not squeeze',
      ],
      [
        'Yawn with the nose, not the jaw',
        'Imagine the sound coming from behind your eyes',
        'Let the exhale be long and easy',
        'More space = more volume, for free',
      ],
    ],
    keyTipVariants: [
      'Feel the soft palate lift at the start of the yawn. Never push from the throat — the volume should feel “free”.',
      'Cool air in, warm sound out. The space opens naturally when you stop pushing.',
      'Ring, don’t squeeze. If it feels tight, you’re in the throat — go back to the yawn space.',
    ],
    accentVar: '--yawn',
    icon: MoonStar,
  },
]

export const TOTAL_SESSION_SEC = EXERCISES.reduce(
  (sum, e) => sum + e.durationSec,
  0,
) // 540 = 9 minutes

export function getExercise(id: ExerciseId): Exercise {
  return EXERCISES.find((e) => e.id === id)!
}

export function getExerciseByIndex(i: number): Exercise | undefined {
  return EXERCISES[i]
}

export function nextExercise(current: ExerciseId): Exercise | undefined {
  const i = EXERCISES.findIndex((e) => e.id === current)
  return EXERCISES[i + 1]
}

/**
 * Returns the day-based index into tipVariants (rotates every day so the
 * coaching cues stay fresh). Uses day-of-year modulo the variant count.
 */
export function getDailyVariantIndex(exercise: Exercise): number {
  if (exercise.tipVariants.length <= 1) return 0
  const now = new Date()
  const startOfYear = new Date(now.getFullYear(), 0, 0)
  const dayOfYear = Math.floor((now.getTime() - startOfYear.getTime()) / 86_400_000)
  return dayOfYear % exercise.tipVariants.length
}

/** Returns today's rotated coaching-cue checklist for an exercise. */
export function getDailyTips(exercise: Exercise): string[] {
  const i = getDailyVariantIndex(exercise)
  return exercise.tipVariants[i] ?? exercise.tips
}

/** Returns today's rotated key tip for an exercise. */
export function getDailyKeyTip(exercise: Exercise): string {
  const i = getDailyVariantIndex(exercise)
  return exercise.keyTipVariants[i] ?? exercise.keyTip
}
