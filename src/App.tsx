import { useState } from 'react'
import GameCanvas from '@/components/GameCanvas'
import { useSocketMock as useSocket } from '@/hooks/useSocketMock'

export default function App() {
  const { agents } = useSocket()
  const [selectedId, setSelectedId] = useState<string | null>(null)

  // Deseleccionar si se clickea el mismo agente según requerimientos "click de nuevo -> deselecciona (lógica en App)"
  const handleSelectAgent = (agentId: string) => {
    setSelectedId(prev => prev === agentId ? null : agentId)
  }

  return (
    <div className="min-h-screen bg-forge-bg text-forge-text p-6">
      <GameCanvas
        agents={agents}
        selectedAgentId={selectedId}
        onSelectAgent={handleSelectAgent}
      />
    </div>
  )
}
