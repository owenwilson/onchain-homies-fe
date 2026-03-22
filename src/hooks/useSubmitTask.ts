import { useCallback, useState } from 'react'
import type { TaskSubmitBody } from '@/types'
import { API_BASE_URL, USE_MOCK_API } from '@/lib/config'
import { mockSubmitTask } from '@/lib/mockApi'

export function useSubmitTask() {
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const submit = useCallback(async (agentId: string, body: TaskSubmitBody) => {
    setSubmitting(true)
    setError(null)
    try {
      if (USE_MOCK_API) {
        await mockSubmitTask(agentId, body)
        return
      }
      const res = await fetch(`${API_BASE_URL}/api/tasks/${agentId}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      })
      if (!res.ok) {
        const text = await res.text()
        throw new Error(text || `${res.status} ${res.statusText}`)
      }
    } catch (e) {
      const msg = e instanceof Error ? e.message : 'task submit failed'
      setError(msg)
      throw e
    } finally {
      setSubmitting(false)
    }
  }, [])

  const clearError = useCallback(() => setError(null), [])

  return { submit, submitting, error, clearError }
}
