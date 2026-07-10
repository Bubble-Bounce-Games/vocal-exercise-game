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
  exercises?: ExerciseInput[]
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
      return NextResponse.json(
        { error: 'Invalid payload' },
        { status: 400 },
      )
    }

    const created = await db.session.create({
      data: {
        date: body.date ? new Date(body.date) : new Date(),
        durationSec: Math.max(0, Math.floor(body.durationSec)),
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
