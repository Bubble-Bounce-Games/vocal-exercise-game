import { NextResponse } from 'next/server'
import { db } from '@/lib/db'

/**
 * GET /api/daily-records
 * Returns all daily aggregate records (one row per practiced day).
 * Used by the heatmap / streak / "every day recorded" views.
 */
export async function GET() {
  try {
    const records = await db.dailyRecord.findMany({
      orderBy: { date: 'desc' },
    })
    return NextResponse.json({
      records: records.map((r) => ({
        date: r.date,
        totalSec: r.totalSec,
        totalMin: Math.round(r.totalSec / 60),
        sessions: r.sessions,
        bestSec: r.bestSec,
        goalMet: r.goalMet,
      })),
    })
  } catch (err) {
    console.error('GET /api/daily-records failed', err)
    return NextResponse.json({ records: [] }, { status: 200 })
  }
}
