import { useCallback, useRef, useState } from 'react'
import GameContainer, {
  type GameContainerHandle,
} from '@/components/GameContainer'
import TaskForm from '@/components/TaskForm'
import ResultPanel from '@/components/ResultPanel'
import { useAgents } from '@/hooks/useAgents'
import { useSocket } from '@/hooks/useSocket'
import { useSubmitTask } from '@/hooks/useSubmitTask'
import type {
  AgentStateUpdateEvent,
  TaskResult,
  TaskSubmitBody,
} from '@/types'

export default function App() {
  const gameRef = useRef<GameContainerHandle>(null)
  const [taskResult, setTaskResult] = useState<TaskResult | null>(null)

  const { agents, loading, error: agentsError } = useAgents()
  const { submit, submitting, error: submitError, clearError } =
    useSubmitTask()

  const handleWs = useCallback(
    (event: AgentStateUpdateEvent) => {
      gameRef.current?.dispatchToScene(event)

      const st = event.state.trim().toLowerCase().replace(/\s+/g, '-')
      if (st === 'done') {
        const agent = agents.find((a) => a.id === event.agentId)
        setTaskResult({
          agentName: agent?.name ?? event.agentId,
          result: event.details?.task ?? '',
          work: event.details?.task ?? '',
          profit: 0,
        })
      }
    },
    [agents],
  )

  const { connected, socketError } = useSocket(handleWs)

  const handleTaskSubmit = useCallback(
    async (agentId: string, data: TaskSubmitBody['data']) => {
      const body: TaskSubmitBody = { data }
      await submit(agentId, body)
    },
    [submit],
  )

  return (
    <div className="min-h-screen bg-forge-bg text-forge-text">
      <header className="border-b border-forge-border px-4 py-3 md:px-8">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2">
          <h1 className="font-mono text-sm tracking-widest text-forge-text">
            onChain Homies
          </h1>
          <div className="flex items-center gap-2 font-mono text-[11px] text-forge-muted">
            <span
              className={
                connected
                  ? 'h-2 w-2 rounded-full bg-forge-green shadow-[0_0_8px_#00ff88]'
                  : 'h-2 w-2 rounded-full bg-forge-muted'
              }
              aria-hidden
            />
            <span>{connected ? 'connected' : 'disconnected'}</span>
            {socketError && (
              <span className="text-forge-amber truncate max-w-[200px]">
                · {socketError}
              </span>
            )}
          </div>
        </div>
      </header>

      <main className="mx-auto grid max-w-7xl gap-6 p-4 md:grid-cols-3 md:gap-8 md:p-8">
        <section className="md:col-span-2 min-w-0">
          <GameContainer ref={gameRef} agents={agents} />
        </section>
        <aside className="min-w-0 space-y-4">
          <TaskForm
            agents={agents}
            loading={loading}
            loadError={agentsError}
            submitting={submitting}
            submitError={submitError}
            onSubmit={handleTaskSubmit}
            onClearSubmitError={clearError}
          />
        </aside>
      </main>

      <ResultPanel
        result={taskResult}
        onDismiss={() => setTaskResult(null)}
      />
    </div>
  )
}
