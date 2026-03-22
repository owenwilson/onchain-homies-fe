/** Internal Phaser character state machine */
export type AgentState =
  | 'idle'
  | 'walking'
  | 'working'
  | 'celebrating'
  | 'walking_home'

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

export interface StartWorkEvent {
  agent: string
  event: 'start-work'
  payload: {
    task: string
  }
}

export interface FinishWorkEvent {
  agent: string
  event: 'finish-work'
  data: {
    result: string
    work: string
    profit: number
  }
}

export type WsEvent = StartWorkEvent | FinishWorkEvent

/** Shown in ResultPanel after finish-work */
export interface TaskResult {
  agentName: string
  result: string
  work: string
  profit: number
}
