'use client'

import { useQuery } from '@tanstack/react-query'

export interface SessionRecord {
  id: string
  date: string // ISO
  durationSec: number
  note?: string | null
  exercises: { id: string; name: string; completedSec: number; songNote?: string | null }[]
}

export function useSessionHistory() {
  return useQuery<SessionRecord[]>({
    queryKey: ['sessions'],
    queryFn: async () => {
      const res = await fetch('/api/sessions', { cache: 'no-store' })
      if (!res.ok) return []
      const data = await res.json()
      return data.sessions ?? []
    },
    staleTime: 30_000,
  })
}
