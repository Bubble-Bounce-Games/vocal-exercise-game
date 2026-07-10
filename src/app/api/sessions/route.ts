import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

interface ExerciseInput {
  id: string
  name: string
  completedSec: number
  songNote?: string | null
}

interface Body {
  date?: string
  durationSec?: number
  note?: string | null
  goalMet?: boolean
  exercises?: ExerciseInput[]
}

/** Returns the local YYYY-MM-DD for a date (used as the DailyRecord key). */
function dayKey(d: Date): string {
  return `${d.getFullYear()}-${(d.getMonth() + 1).toString().padStart(2, '0')}-${d
    .getDate()
    .toString()
    .padStart(2, '0')}`
}

/**
 * Upserts the DailyRecord for a given day after a session is saved, so every
 * practiced day is recorded and saved as an aggregate row.
 */
async function upsertDailyRecord(date: Date, sessionSec: number, goalMet: boolean) {
  const key = dayKey(date)
  const existing = await db.dailyRecord.findUnique({ where: { date: key } })
  const totalSec = (existing?.totalSec ?? 0) + sessionSec
  const sessions = (existing?.sessions ?? 0) + 1
  const bestSec = Math.max(existing?.bestSec ?? 0, sessionSec)
  // once goal is met for a day, it stays met
  const met = goalMet || existing?.goalMet === true

  await db.dailyRecord.upsert({
    where: { date: key },
    create: { date: key, totalSec, sessions, bestSec, goalMet: met },
    update: { totalSec, sessions, bestSec, goalMet: met },
  })
}

export async function GET() {
  try {
    const sessions = await db.session.findMany({
      orderBy: { date: 'desc' },
      take: 50,
      include: { exercises: true },
    })
    return NextResponse.json({
      sessions: sessions.map((s) => ({
        id: s.id,
        date: s.date.toISOString(),
        durationSec: s.durationSec,
        note: s.note ?? null,
        exercises: s.exercises
          .sort((a, b) => a.id.localeCompare(b.id))
          .map((e) => ({
            id: e.exerciseId,
            name: e.name,
            completedSec: e.completedSec,
            songNote: e.songNote ?? null,
          })),
      })),
    })
  } catch (err) {
    console.error('GET /api/sessions failed', err)
    return NextResponse.json({ sessions: [] }, { status: 200 })
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as Body

    if (
      typeof body.durationSec !== 'number' ||
      !Array.isArray(body.exercises) ||
      body.exercises.length === 0
    ) {
      return NextResponse.json({ error: 'Invalid payload' }, { status: 400 })
    }

    const sessionDate = body.date ? new Date(body.date) : new Date()
    const durationSec = Math.max(0, Math.floor(body.durationSec))

    const created = await db.session.create({
      data: {
        date: sessionDate,
        durationSec,
        note: body.note?.trim() ? body.note.trim() : null,
        exercises: {
          create: body.exercises.map((e) => ({
            exerciseId: e.id,
            name: e.name,
            completedSec: Math.max(0, Math.floor(e.completedSec ?? 0)),
            songNote: e.songNote?.trim() ? e.songNote.trim() : null,
          })),
        },
      },
      include: { exercises: true },
    })

    // Record the day as an aggregate (non-blocking errors won't fail the save).
    try {
      await upsertDailyRecord(sessionDate, durationSec, body.goalMet === true)
    } catch (e) {
      console.error('DailyRecord upsert failed', e)
    }

    return NextResponse.json({
      session: {
        id: created.id,
        date: created.date.toISOString(),
        durationSec: created.durationSec,
        note: created.note ?? null,
        exercises: created.exercises.map((e) => ({
          id: e.exerciseId,
          name: e.name,
          completedSec: e.completedSec,
          songNote: e.songNote ?? null,
        })),
      },
    })
  } catch (err) {
    console.error('POST /api/sessions failed', err)
    return NextResponse.json({ error: 'Failed to save session' }, { status: 500 })
  }
}
