import { useState, useEffect } from 'react'
import type { Agent } from '@/types'

export function useSocketMock() {
  const [agents, setAgents] = useState<Agent[]>([
    {
      id: '1',
      name: 'Agent X',
      specialty: 'frontend',
      status: 'idle',
      skill: 'React v19',
      walletAddress: '0x1A2b3c4d5e6f7a8b9c0d1e2f3a4b5c6d7e8f9a0b'
    },
    {
      id: '2',
      name: 'Agent Y',
      specialty: 'backend',
      status: 'idle',
      skill: 'Node.js',
      walletAddress: '0x2B3c4d5e6f7a8b9c0d1e2f3a4b5c6d7e8f9a0b1c'
    },
    {
      id: '3',
      name: 'Agent Z',
      specialty: 'devops',
      status: 'idle',
      skill: 'Docker',
      walletAddress: '0x3C4d5e6f7a8b9c0d1e2f3a4b5c6d7e8f9a0b1c2d'
    }
  ])

  useEffect(() => {
    // Basic mock behavior setup
    // You can implement random status changes if needed, but 'idle' initially is enough for the mock rendering.
  }, [])

  return { agents }
}
