import { useCallback, useEffect, useState } from 'react'
import type { Agent } from '@/types'
import { API_BASE_URL, USE_MOCK_API } from '@/lib/config'
import { mockFetchAgents } from '@/lib/mockApi'

function parseAgentsPayload(data: unknown): Agent[] {
  if (!Array.isArray(data)) {
    throw new Error('invalid agents response')
  }
  return data.map((row) => {
    if (row === null || typeof row !== 'object') {
      throw new Error('invalid agent entry')
    }
    const o = row as Record<string, unknown>
    if (typeof o.id !== 'string' || typeof o.name !== 'string') {
      throw new Error('agent must have id and name')
    }
    return { id: o.id, name: o.name }
  })
}

export function useAgents() {
  const [agents, setAgents] = useState<Agent[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const refetch = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      if (USE_MOCK_API) {
        setAgents(await mockFetchAgents())
        return
      }
      const res = await fetch(`${API_BASE_URL}/api/agents`)
      if (!res.ok) {
        throw new Error(`${res.status} ${res.statusText}`)
      }
      const raw: unknown = await res.json()
      setAgents(parseAgentsPayload(raw))
    } catch (e) {
      setAgents([])
      setError(e instanceof Error ? e.message : 'failed to load agents')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void refetch()
  }, [refetch])

  return { agents, loading, error, refetch }
}
