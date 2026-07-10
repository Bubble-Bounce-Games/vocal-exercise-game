'use client'

import { useQuery } from '@tanstack/react-query'

export interface DailyRecord {
  date: string // YYYY-MM-DD
  totalSec: number
  totalMin: number
  sessions: number
  bestSec: number
  goalMet: boolean
}

export function useDailyRecords() {
  return useQuery<DailyRecord[]>({
    queryKey: ['daily-records'],
    queryFn: async () => {
      const res = await fetch('/api/daily-records', { cache: 'no-store' })
      if (!res.ok) return []
      const data = await res.json()
      return data.records ?? []
    },
    staleTime: 30_000,
  })
}
