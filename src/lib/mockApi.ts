import type { Agent } from '@/types'
import type { TaskSubmitBody } from '@/types'

const MOCK_DELAY_MS = 400

const MOCK_AGENTS: Agent[] = [
  { id: 'mock-agent-1', name: 'claude' },
  { id: 'mock-agent-2', name: 'codex' },
  { id: 'mock-agent-3', name: 'gpt' },
]

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => {
    setTimeout(resolve, ms)
  })
}

export async function mockFetchAgents(): Promise<Agent[]> {
  await delay(MOCK_DELAY_MS)
  return [...MOCK_AGENTS]
}

export async function mockSubmitTask(
  agentId: string,
  body: TaskSubmitBody,
): Promise<void> {
  void agentId
  void body
  await delay(MOCK_DELAY_MS)
}
