export type AgentSpecialty = 'frontend' | 'backend' | 'devops'
export type AgentStatus = 'idle' | 'working' | 'done' | 'error'

export interface Agent {
  id: string
  name: string
  specialty: AgentSpecialty
  status: AgentStatus
  skill: string
  walletAddress: string
}
