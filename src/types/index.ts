/** Internal Phaser agent placement */
export type AgentPose = 'at_sofa' | 'at_desk' | 'moving'

/** Agent from GET /api/agents */
export interface Agent {
  id: string
  name: string
}

/**
 * Contenido de la tarea dentro del body (evolucionará con el backend).
 * Por ahora solo texto plano.
 */
export interface TaskData {
  text: string
}

/** Body POST /api/tasks/:agentId */
export interface TaskSubmitBody {
  data: TaskData
}

/**
 * Evento Socket.io `agent-state-update` (servidor → cliente).
 * El front mueve al agente con id === agentId según `state`.
 */
export interface AgentStateUpdateEvent {
  type: 'agent-state-update'
  agentId: string
  state: string
  details?: {
    task?: string
  }
  timestamp?: number
}

/** Eventos que la escena Phaser sabe despachar */
export type SceneSocketEvent = AgentStateUpdateEvent

/** Shown in ResultPanel cuando el estado indica tarea terminada */
export interface TaskResult {
  agentName: string
  result: string
  work: string
  profit: number
}
